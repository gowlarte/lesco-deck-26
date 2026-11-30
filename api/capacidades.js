/* ---------------------------------------------------------------------------
   GET /api/capacidades

   O editor é uma tela só, que roda em dois lugares: na máquina de quem tem o
   Drive montado e publicada na Vercel. Em vez de existirem duas telas, ela
   pergunta aqui o que este lugar sabe fazer e se ajusta.

   Na máquina, quem responde a esta rota é tools/editor-portfolio.js.
   --------------------------------------------------------------------------- */

const { responder } = require('./_comum.js');
const github = require('../tools/portfolio-github.js');

module.exports = (req, res) => {
  const pronto = github.configurado();

  responder(res, 200, {
    modo: 'web',
    titulo: 'Portfólio de obras',

    /* Navegar na pasta do Drive só existe na máquina onde o Drive está. */
    podeNavegar: false,

    /* Aqui as peças chegam por upload, e a conversão da foto acontece no
       navegador: não há ffmpeg do outro lado. */
    podeEnviar: true,
    converteNoNavegador: true,

    /* Vídeo passa pela mesma função, e a função tem teto de corpo. Acima
       disso o editor explica em vez de deixar tentar e falhar no meio. */
    limiteEnvioMB: 3,

    precisaSenha: true,
    gravaEm: 'github',
    configurado: pronto,

    aviso: pronto ? '' :
      'Este deploy ainda não tem GITHUB_TOKEN e GITHUB_REPO configurados nas ' +
      'variáveis de ambiente da Vercel. Dá para olhar, não dá para salvar.'
  });
};
