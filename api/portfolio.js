/* ---------------------------------------------------------------------------
   /api/portfolio — ler e gravar o portfólio, publicado na Vercel

     GET   devolve as obras. Sem senha: este conteúdo já é público, é o mesmo
           projetos.js que a apresentação carrega por <script>.
     POST  grava. Com senha, e só o que estiver dentro da pasta da
           apresentação.

   Salvar aqui é um commit no GitHub, e todo push redeploya — então salvar
   publica. Leva cerca de um minuto até a página nova estar no ar.
   --------------------------------------------------------------------------- */

const { responder, lerCorpo, caminhoDePeca, senhaConfere, LIMITE_CORPO } = require('./_comum.js');
const github = require('../tools/portfolio-github.js');
const dados = require('../tools/portfolio-dados.js');

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      if (!github.configurado()) {
        return responder(res, 503, { erro: 'Faltam GITHUB_TOKEN e GITHUB_REPO neste deploy.' });
      }
      const portfolio = await github.lerProjetos();
      return responder(res, 200, portfolio || { produtos: [], obras: [] });
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return responder(res, 405, { erro: 'Método não aceito.' });
    }

    const esperada = process.env.PORTFOLIO_SENHA || '';
    if (!esperada) {
      return responder(res, 503, {
        erro: 'Este deploy não tem PORTFOLIO_SENHA configurada, então ninguém pode salvar.'
      });
    }

    if (!senhaConfere(req.headers['x-portfolio-senha'], esperada)) {
      return responder(res, 401, { erro: 'Senha incorreta.' });
    }

    if (!github.configurado()) {
      return responder(res, 503, { erro: 'Faltam GITHUB_TOKEN e GITHUB_REPO neste deploy.' });
    }

    const corpo = await lerCorpo(req);

    /* O editor confere a senha assim que a pessoa entra, para ela não
       descobrir que errou depois de meia hora de edição. Essa conferência
       para aqui: sem isto, entrar gravaria um commit vazio no repositório e
       dispararia um redeploy a cada login. */
    if (corpo && corpo.conferir) {
      return responder(res, 200, { ok: true, conferido: true });
    }
    const portfolio = corpo && corpo.dados;

    if (!portfolio || !Array.isArray(portfolio.obras) || !Array.isArray(portfolio.produtos)) {
      return responder(res, 400, { erro: 'Faltou a lista de obras ou a de produtos.' });
    }

    /* As peças que entram. Cada caminho é conferido contra o formato das
       peças do portfólio — quem tem a senha edita o portfólio, não o
       repositório. */
    const arquivos = [];
    for (const peca of (corpo.arquivos || [])) {
      const caminho = caminhoDePeca(peca && peca.caminho);
      if (!caminho) {
        return responder(res, 400, { erro: 'Caminho de peça fora do portfólio: ' + (peca && peca.caminho) });
      }
      if (typeof peca.base64 !== 'string' || !peca.base64) {
        return responder(res, 400, { erro: 'Peça sem conteúdo: ' + peca.caminho });
      }
      arquivos.push({ caminho, base64: peca.base64 });
    }

    const remover = [];
    for (const relativo of (corpo.remover || [])) {
      const caminho = caminhoDePeca(relativo);
      if (!caminho) {
        return responder(res, 400, { erro: 'Caminho de peça fora do portfólio: ' + relativo });
      }
      remover.push(caminho);
    }

    const peso = arquivos.reduce((n, a) => n + a.base64.length, 0);
    if (peso > LIMITE_CORPO) {
      return responder(res, 413, {
        erro: 'São ' + (peso / 1048576).toFixed(1) + ' MB de peças num envio só, e o limite ' +
              'da Vercel é menor. Salve o que já está pronto e acrescente o resto depois.'
      });
    }

    /* O projetos.js sai do mesmo serializador que o editor da máquina usa:
       o arquivo gravado daqui é igual ao gravado de lá, linha por linha. */
    arquivos.push({
      caminho: github.CAMINHO_PROJETOS,
      base64: Buffer.from(dados.serializar(portfolio), 'utf8').toString('base64')
    });

    const quem = String(corpo.autor || '').trim().slice(0, 60);
    const resumo = portfolio.obras.length + ' obras';
    const mensagem = 'Portfolio editado na web (' + resumo + ')' +
                     (quem ? '\n\nPor: ' + quem : '');

    const r = await github.gravar({ arquivos, remover, mensagem });

    return responder(res, 200, {
      ok: true,
      commit: r.commit || null,
      obras: portfolio.obras.length,
      aviso: 'Salvo. A Vercel republica em cerca de um minuto — recarregue a apresentação depois disso.'
    });
  } catch (e) {
    const codigo = e.status === 401 || e.status === 403 ? 502 : 500;
    return responder(res, codigo, { erro: e.message || 'Falhou ao salvar.' });
  }
};
