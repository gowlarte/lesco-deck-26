/* ---------------------------------------------------------------------------
   Gravar o portfólio no GitHub.

   É o destino do editor quando ele roda publicado na Vercel. Na sua máquina
   o destino é o disco (ver tools/portfolio-disco.js) — a tela é a mesma, o
   que muda é para onde ela grava.

   POR QUE O GITHUB, E NÃO UM BANCO
   O repositório já é a fonte da verdade deste projeto e todo push redeploya.
   Gravando ali, salvar no editor publica a apresentação sozinho, o histórico
   de quem mudou o quê é o próprio histórico do Git, e o `projetos.js` continua
   sendo um arquivo que o deck lê por <script> — o que mantém a apresentação
   abrindo com duplo clique, sem servidor e sem fetch. Um banco quebraria isso.

   UM COMMIT POR SALVAMENTO
   Não é a API de "contents", que grava um arquivo por vez e faria um commit
   por foto. É a API de dados do Git, em seis passos, que monta uma árvore com
   tudo o que mudou e fecha num commit só:

     1. onde está a branch        GET  /git/ref/heads/<branch>
     2. a árvore desse commit     GET  /git/commits/<sha>
     3. um blob por arquivo       POST /git/blobs
     4. a árvore nova             POST /git/trees      (base_tree = a de cima)
     5. o commit                  POST /git/commits
     6. mover a branch            PATCH /git/refs/heads/<branch>

   O passo 6 vai SEM `force`. Se alguém tiver gravado no meio do caminho, o
   GitHub recusa e o editor avisa em vez de passar por cima — é a trava contra
   duas pessoas salvando ao mesmo tempo.

   O QUE ELE PRECISA
     GITHUB_TOKEN    token fine-grained, com Contents: read and write, e SÓ
                     neste repositório
     GITHUB_REPO     "dono/repositorio"
     GITHUB_BRANCH   opcional; "main" se não vier
   --------------------------------------------------------------------------- */

const dados = require('./portfolio-dados.js');

const API = 'https://api.github.com';
const CAMINHO_PROJETOS = 'decks/portfolio-de-obras/projetos.js';

/* Nome genérico de propósito: o que vai para fora não leva nome de pessoa
   nem endereço de ninguém. */
const CLIENTE = 'lesco-deck-editor';

function configuracao(ambiente) {
  const env = ambiente || process.env;
  const repo = env.GITHUB_REPO || '';
  const partes = repo.split('/');

  return {
    token: env.GITHUB_TOKEN || '',
    dono: partes[0] || '',
    repo: partes[1] || '',
    branch: env.GITHUB_BRANCH || 'main'
  };
}

function configurado(ambiente) {
  const c = configuracao(ambiente);
  return Boolean(c.token && c.dono && c.repo);
}

async function chamar(cfg, caminho, opcoes) {
  const resposta = await fetch(API + caminho, Object.assign({}, opcoes, {
    headers: Object.assign({
      Authorization: 'Bearer ' + cfg.token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': CLIENTE
    }, (opcoes && opcoes.headers) || {})
  }));

  const texto = await resposta.text();
  let corpo = null;
  try { corpo = texto ? JSON.parse(texto) : null; } catch (e) { corpo = { message: texto }; }

  if (!resposta.ok) {
    const motivo = (corpo && corpo.message) || ('HTTP ' + resposta.status);
    const erro = new Error(motivo);
    erro.status = resposta.status;
    throw erro;
  }

  return corpo;
}

/* ---- Leitura ----------------------------------------------------------- */

async function lerProjetos(ambiente) {
  const cfg = configuracao(ambiente);
  const rota = '/repos/' + cfg.dono + '/' + cfg.repo + '/contents/' +
               CAMINHO_PROJETOS + '?ref=' + encodeURIComponent(cfg.branch);

  const arquivo = await chamar(cfg, rota, { method: 'GET' });
  const fonte = Buffer.from(arquivo.content || '', 'base64').toString('utf8');
  return dados.avaliar(fonte);
}

/* ---- Escrita ------------------------------------------------------------ */

/* `arquivos` são os que entram ou mudam: { caminho, base64 }.
   `remover` são os que saem: caminhos relativos à raiz do repositório.
   Tudo num commit só. */
async function gravar(entrada, ambiente) {
  const cfg = configuracao(ambiente);
  const base = '/repos/' + cfg.dono + '/' + cfg.repo;

  const arquivos = entrada.arquivos || [];
  const remover = entrada.remover || [];

  /* 1 e 2 — onde a branch está agora, e qual árvore ela aponta */
  const ref = await chamar(cfg, base + '/git/ref/heads/' + cfg.branch, { method: 'GET' });
  const shaCommitPai = ref.object.sha;

  const commitPai = await chamar(cfg, base + '/git/commits/' + shaCommitPai, { method: 'GET' });
  const shaArvorePai = commitPai.tree.sha;

  /* 3 — um blob por arquivo que entra */
  const entradas = [];

  for (const arquivo of arquivos) {
    const blob = await chamar(cfg, base + '/git/blobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: arquivo.base64, encoding: 'base64' })
    });
    entradas.push({ path: arquivo.caminho, mode: '100644', type: 'blob', sha: blob.sha });
  }

  /* `sha: null` numa árvore com base_tree é como se apaga um arquivo. */
  for (const caminho of remover) {
    entradas.push({ path: caminho, mode: '100644', type: 'blob', sha: null });
  }

  if (!entradas.length) return { semMudanca: true };

  /* 4 e 5 — a árvore nova e o commit */
  const arvore = await chamar(cfg, base + '/git/trees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base_tree: shaArvorePai, tree: entradas })
  });

  const commit = await chamar(cfg, base + '/git/commits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: entrada.mensagem || 'Portfolio editado pelo editor publicado',
      tree: arvore.sha,
      parents: [shaCommitPai]
    })
  });

  /* 6 — move a branch, SEM force */
  try {
    await chamar(cfg, base + '/git/refs/heads/' + cfg.branch, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sha: commit.sha, force: false })
    });
  } catch (e) {
    if (e.status === 422) {
      throw new Error('Alguém salvou enquanto você editava. Recarregue a página ' +
                      'para pegar a versão nova e refaça a sua mudança — nada foi perdido ' +
                      'do que já estava lá.');
    }
    throw e;
  }

  return { commit: commit.sha, arquivos: entradas.length };
}

module.exports = { configurado, configuracao, lerProjetos, gravar, CAMINHO_PROJETOS };
