/* ---------------------------------------------------------------------------
   O EDITOR DO PORTFÓLIO

       node tools/editor-portfolio.js          → http://localhost:4322
       node tools/editor-portfolio.js 8080     → outra porta

   Ou, com duplo clique: ABRIR EDITOR DO PORTFOLIO.cmd

   POR QUE ISTO PRECISA DE UM SERVIDOR
   A apresentação abre com duplo clique, sem servidor. O editor não: para
   acrescentar uma obra ele precisa LER a pasta do Drive, CONVERTER a foto
   com o ffmpeg e GRAVAR projetos.js. Nada disso uma página por file://
   consegue fazer — ela não enxerga o disco e não escreve em lugar nenhum.

   Então o editor é um servidor local, que roda só enquanto a janela preta
   estiver aberta, e só atende quem chama de 127.0.0.1. Na Vercel ele não
   existe: lá o portfólio é só de apresentar.

   O QUE ELE ESCREVE
   Dois lugares, e mais nenhum:

     decks/portfolio-de-obras/projetos.js    a lista de obras
     decks/portfolio-de-obras/img|video/     as peças convertidas

   Ler, ele lê de onde você apontar — a pasta do Drive com as fotos de obra.

   DEPENDE DO FFMPEG
   É o que converte foto e vídeo. Sem ele no PATH o editor abre, deixa
   mexer no texto e salvar, mas não importa peça nova.
   --------------------------------------------------------------------------- */

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { exec, execFile } = require('child_process');

const midia = require('./portfolio-midia.js');
const dados = require('./portfolio-dados.js');

const RAIZ = path.resolve(__dirname, '..');
const DECK = path.join(RAIZ, 'decks/portfolio-de-obras');
const PROJETOS = path.join(DECK, 'projetos.js');
const PORTA = Number(process.argv.find((a) => /^\d+$/.test(a))) || 4322;

/* Quem abre a aba do navegador é este arquivo quando chamado direto — pelo
   .cmd ou pelo terminal. Chamado pelo botão da página inicial, não: ali quem
   abre a aba é a própria página, e duas abas seria uma a mais. */
const ABRIR_NAVEGADOR = !process.argv.includes('--sem-navegador');

/* Onde o navegador de pastas começa. A primeira que existir vence; nada
   impede digitar outro caminho na barra do editor. */
const COMECOS = [
  'G:/.shortcut-targets-by-id/1Z3CTCcgnq-BgGKvkDHcJxQTBA5uh08fT/MKT/LESCO/FOTOS E IMAGENS/01 - OBRAS/FOTOS OBRAS',
  path.join(os.homedir(), 'Desktop'),
  os.homedir()
];

const CACHE = path.join(os.tmpdir(), 'lesco-portfolio-thumbs');
if (!fs.existsSync(CACHE)) fs.mkdirSync(CACHE, { recursive: true });

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.otf': 'font/otf',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4'
};

/* --------------------------------------------------------------------------
   Guardas
   -------------------------------------------------------------------------- */

function daMaquina(req) {
  const addr = req.socket.remoteAddress || '';
  return addr === '127.0.0.1' || addr === '::1' || addr === '::ffff:127.0.0.1';
}

/* Gravar é só dentro da pasta da apresentação. Ler é onde o usuário apontar,
   mas escrever fora daqui, nunca — nem por caminho com ".." no meio. */
function dentroDoDeck(alvo) {
  const r = path.resolve(alvo);
  return r === DECK || r.startsWith(DECK + path.sep);
}

function json(res, codigo, corpo) {
  const texto = JSON.stringify(corpo);
  res.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(texto);
}

function corpoDe(req) {
  return new Promise((ok, falha) => {
    let bruto = '';
    req.on('data', (p) => {
      bruto += p;
      if (bruto.length > 8 * 1024 * 1024) { falha(new Error('corpo grande demais')); req.destroy(); }
    });
    req.on('end', () => {
      try { ok(bruto ? JSON.parse(bruto) : {}); } catch (e) { falha(new Error('JSON inválido')); }
    });
    req.on('error', falha);
  });
}

/* --------------------------------------------------------------------------
   Leitura do disco
   -------------------------------------------------------------------------- */

function listarPastas(caminho) {
  const alvo = caminho ? path.resolve(caminho) : null;
  if (!alvo) {
    const comeco = COMECOS.find((c) => fs.existsSync(c)) || os.homedir();
    return listarPastas(comeco);
  }
  if (!fs.existsSync(alvo) || !fs.statSync(alvo).isDirectory()) {
    throw new Error('Pasta não encontrada: ' + alvo);
  }

  const itens = fs.readdirSync(alvo, { withFileTypes: true });
  const pastas = itens.filter((e) => e.isDirectory() && !e.name.startsWith('$') && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, 'pt'));

  const arquivos = itens.filter((e) => e.isFile() && midia.tipoDe(e.name)).length;
  const pai = path.dirname(alvo);

  return { caminho: alvo, pai: pai === alvo ? null : pai, pastas, arquivos };
}

/* As peças candidatas de uma pasta: só o que está solto nela, com o tamanho
   do arquivo. Dimensão não vem daqui — ela sai da miniatura, que o ffmpeg
   gera de qualquer jeito. */
function listarMidia(caminho) {
  const alvo = path.resolve(caminho);
  if (!fs.existsSync(alvo) || !fs.statSync(alvo).isDirectory()) throw new Error('Pasta não encontrada');

  const itens = fs.readdirSync(alvo, { withFileTypes: true })
    .filter((e) => e.isFile() && midia.tipoDe(e.name))
    .map((e) => {
      const st = fs.statSync(path.join(alvo, e.name));
      return { nome: e.name, tipo: midia.tipoDe(e.name), mb: +(st.size / 1048576).toFixed(2) };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt', { numeric: true }));

  return { caminho: alvo, itens };
}

function chaveCache(arquivo) {
  const st = fs.statSync(arquivo);
  let soma = 0;
  const texto = arquivo + '|' + st.size + '|' + st.mtimeMs;
  for (let i = 0; i < texto.length; i++) soma = (soma * 31 + texto.charCodeAt(i)) >>> 0;
  return soma.toString(36) + '.jpg';
}

function miniatura(arquivo) {
  return new Promise((ok, falha) => {
    let destino;
    try { destino = path.join(CACHE, chaveCache(arquivo)); } catch (e) { return falha(e); }
    if (fs.existsSync(destino)) return ok(destino);

    const tipo = midia.tipoDe(arquivo);
    if (!tipo) return falha(new Error('não é mídia'));

    const antes = tipo === 'video' ? ['-ss', '2'] : [];
    const args = ['-y', '-v', 'error', ...antes, '-i', arquivo,
      '-vf', 'scale=360:360:force_original_aspect_ratio=decrease',
      '-frames:v', '1', '-pix_fmt', 'yuvj420p', '-q:v', '5', destino];

    execFile('ffmpeg', args, { maxBuffer: 1 << 24 }, (erro) => erro ? falha(erro) : ok(destino));
  });
}

/* --------------------------------------------------------------------------
   Arquivos estáticos — a página do editor e a própria apresentação
   -------------------------------------------------------------------------- */

function servir(res, arquivo) {
  if (!fs.existsSync(arquivo) || fs.statSync(arquivo).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('não encontrado');
  }
  res.writeHead(200, {
    'Content-Type': TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-store'
  });
  fs.createReadStream(arquivo).pipe(res);
}

/* --------------------------------------------------------------------------
   O servidor
   -------------------------------------------------------------------------- */

const servidor = http.createServer(async (req, res) => {
  if (!daMaquina(req)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('O editor só atende esta máquina.');
  }

  const url = new URL(req.url, 'http://localhost');
  let rota = decodeURIComponent(url.pathname);

  /* O navegador pede /favicon.ico por conta própria; sem isto fica um 404 no
     console atrapalhando a leitura de erro de verdade. */
  if (rota === '/favicon.ico') rota = '/shared/brand/symbol.png';

  try {
    /* ---- API ---------------------------------------------------------- */

    /* A mesma rota que api/capacidades.js responde na Vercel. A tela do
       editor pergunta aqui o que este lugar sabe fazer e se ajusta: é o que
       permite uma tela só para os dois modos. */
    if (rota === '/api/capacidades') {
      return json(res, 200, {
        modo: 'maquina',
        titulo: 'Portfólio de obras',
        podeNavegar: true,          // a pasta do Drive está aqui
        podeEnviar: false,          // não precisa de upload: lê do disco
        converteNoNavegador: false, // quem converte é o ffmpeg
        miniaturaPelaApi: true,
        precisaSenha: false,
        gravaEm: 'disco',
        configurado: true,
        aviso: ''
      });
    }

    if (rota === '/api/portfolio' && req.method === 'GET') {
      const d = fs.existsSync(PROJETOS) ? dados.ler(PROJETOS) : null;
      return json(res, 200, d || { produtos: [], obras: [] });
    }

    if (rota === '/api/portfolio' && req.method === 'POST') {
      const corpo = await corpoDe(req);
      /* O editor publicado manda { dados, arquivos, remover } porque lá as
         peças viajam junto. Aqui elas já estão no disco desde a importação,
         então só `dados` importa — mas o formato é o mesmo dos dois lados. */
      const novo = (corpo && corpo.dados) || corpo;

      if (!novo || !Array.isArray(novo.obras) || !Array.isArray(novo.produtos)) {
        return json(res, 400, { erro: 'Faltou produtos ou obras.' });
      }
      /* Cópia de segurança do que estava lá: salvar errado não pode custar
         o arquivo inteiro. Fica uma só, a última. */
      if (fs.existsSync(PROJETOS)) fs.copyFileSync(PROJETOS, PROJETOS + '.anterior');
      dados.gravar(PROJETOS, novo);
      console.log('  projetos.js gravado — ' + novo.obras.length + ' obras');
      return json(res, 200, { ok: true, obras: novo.obras.length });
    }

    if (rota === '/api/pastas') {
      return json(res, 200, listarPastas(url.searchParams.get('caminho')));
    }

    /* Onde o navegador de pastas começa. O editor usa isto para abrir já na
       pasta de origem de uma obra que existe, em vez de na raiz. */
    if (rota === '/api/raiz') {
      return json(res, 200, { raiz: COMECOS.find((c) => fs.existsSync(c)) || os.homedir() });
    }

    if (rota === '/api/midia') {
      return json(res, 200, listarMidia(url.searchParams.get('caminho')));
    }

    if (rota === '/api/thumb') {
      const arquivo = url.searchParams.get('arquivo');
      if (!arquivo || !fs.existsSync(arquivo)) {
        res.writeHead(404); return res.end();
      }
      const mini = await miniatura(arquivo);
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'max-age=600' });
      return fs.createReadStream(mini).pipe(res);
    }

    /* A miniatura de uma peça que já está no deck. Sem isto, a lista do
       editor baixaria as 117 peças em 2560 px para mostrá-las com 100 px de
       largura — uns 40 MB a cada vez que a tela é montada. */
    if (rota === '/api/peca') {
      const rel = url.searchParams.get('rel') || '';
      const alvo = path.join(DECK, rel);
      if (!dentroDoDeck(alvo) || !fs.existsSync(alvo)) { res.writeHead(404); return res.end(); }
      const mini = await miniatura(alvo);
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-cache' });
      return fs.createReadStream(mini).pipe(res);
    }

    if (rota === '/api/importar' && req.method === 'POST') {
      const { arquivo, obraId, indice, alt } = await corpoDe(req);
      if (!arquivo || !fs.existsSync(arquivo)) return json(res, 400, { erro: 'Arquivo não encontrado.' });
      if (!obraId || !/^[a-z0-9-]+$/.test(obraId)) return json(res, 400, { erro: 'Id de obra inválido.' });
      if (!(indice >= 1 && indice <= 3)) return json(res, 400, { erro: 'A peça é 1, 2 ou 3.' });

      const r = await midia.importarPeca(arquivo, DECK, obraId, indice, alt || '');
      const peca = r.peca;
      peca.w = r.info.largura || null;
      peca.h = r.info.altura || null;
      if (r.info.segundos) peca.segundos = r.info.segundos;
      console.log('  peça ' + indice + ' de ' + obraId + ': ' + path.basename(arquivo) +
                  ' → ' + (r.info.bytes / 1048576).toFixed(1) + ' MB');
      return json(res, 200, { peca });
    }

    if (rota === '/api/apagar' && req.method === 'POST') {
      const { peca } = await corpoDe(req);
      if (!peca) return json(res, 400, { erro: 'Faltou a peça.' });
      /* Só apaga o que está dentro da pasta da apresentação. */
      for (const rel of [peca.src, peca.video, peca.poster].filter(Boolean)) {
        if (!dentroDoDeck(path.join(DECK, rel))) return json(res, 400, { erro: 'Caminho fora da apresentação.' });
      }
      midia.apagarPeca(DECK, peca);
      return json(res, 200, { ok: true });
    }

    if (rota === '/api/id-livre') {
      const base = midia.slug(url.searchParams.get('nome') || 'obra');
      const d = fs.existsSync(PROJETOS) ? dados.ler(PROJETOS) : { obras: [] };
      const usados = new Set((d.obras || []).map((o) => o.id));
      let id = base, n = 2;
      while (usados.has(id)) id = base + '-' + n++;
      return json(res, 200, { id });
    }

    /* ---- Estático ------------------------------------------------------ */

    /* A tela do editor mora em editor/, na raiz do projeto, e não aqui
       dentro: é a MESMA tela que a Vercel publica em /editor/. Mantê-la num
       lugar só é o que evita duas telas divergindo. */
    if (rota === '/' || rota === '/index.html') return servir(res, path.join(RAIZ, 'editor/index.html'));

    /* O resto é o próprio projeto, para o botão "ver a apresentação" abrir
       o deck com as peças recém-importadas. */
    const alvo = path.join(RAIZ, rota.replace(/^\/+/, ''));
    if (path.resolve(alvo).startsWith(RAIZ)) return servir(res, alvo);

    res.writeHead(404); res.end();
  } catch (e) {
    console.error('  erro em ' + rota + ': ' + e.message);
    json(res, 500, { erro: e.message });
  }
});

servidor.listen(PORTA, '127.0.0.1', () => {
  const endereco = 'http://localhost:' + PORTA;
  console.log('');
  console.log('  Editor do portfólio');
  console.log('  ' + endereco);
  console.log('');
  console.log('  Grava em decks/portfolio-de-obras/. Feche esta janela para parar.');
  console.log('');
  if (ABRIR_NAVEGADOR) exec('start "" "' + endereco + '"');
});
