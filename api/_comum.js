/* ---------------------------------------------------------------------------
   O que as duas funções da API têm em comum.

   Este arquivo não vira rota: o `_` no começo do nome é o que faz a Vercel
   ignorá-lo ao montar /api/.
   --------------------------------------------------------------------------- */

const crypto = require('crypto');

/* A Vercel aceita 4,5 MB de corpo numa função. Paro antes, com folga para o
   JSON em volta e para o inchaço de 33% do base64. */
const LIMITE_CORPO = 3.2 * 1024 * 1024;

/* Onde o editor publicado pode escrever, e nada além disso. Quem tem a senha
   edita o portfólio — não o repositório. Sem esta trava, um `caminho` com
   ".." ou apontando para .github/workflows seria um commit em qualquer
   arquivo do projeto. */
const PASTA = 'decks/portfolio-de-obras/';
const PECA_VALIDA = /^(img|video)\/[a-z0-9][a-z0-9-]{0,47}\/\d{2}\.(webp|mp4)$/;

function caminhoDePeca(relativo) {
  if (typeof relativo !== 'string' || !PECA_VALIDA.test(relativo)) return null;
  if (relativo.indexOf('..') > -1) return null;
  return PASTA + relativo;
}

/* Comparação em tempo constante: duas senhas de tamanhos diferentes não podem
   sair mais rápido do que duas do mesmo tamanho. */
function senhaConfere(enviada, esperada) {
  if (!esperada) return false;
  const a = Buffer.from(String(enviada || ''), 'utf8');
  const b = Buffer.from(String(esperada), 'utf8');
  const tamanhoIgual = a.length === b.length;
  /* Compara sempre, mesmo com tamanhos diferentes, para não vazar o tamanho
     pelo tempo de resposta. */
  const base = Buffer.alloc(Math.max(a.length, b.length, 1));
  const outro = Buffer.alloc(base.length);
  a.copy(base); b.copy(outro);
  return crypto.timingSafeEqual(base, outro) && tamanhoIgual;
}

function responder(res, codigo, corpo) {
  res.statusCode = codigo;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(corpo));
}

/* Na Vercel o corpo já vem lido em req.body. Rodando dentro do servidor
   local, não — então lê aqui. */
function lerCorpo(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') {
    try { return Promise.resolve(JSON.parse(req.body)); } catch (e) { return Promise.reject(new Error('JSON inválido')); }
  }

  return new Promise((ok, falha) => {
    let bruto = '';
    let tamanho = 0;
    req.on('data', (pedaco) => {
      tamanho += pedaco.length;
      if (tamanho > LIMITE_CORPO) {
        falha(new Error('Envio grande demais. A Vercel aceita cerca de 4 MB por salvamento — ' +
                        'salve o que já está pronto antes de acrescentar mais peças.'));
        req.destroy();
        return;
      }
      bruto += pedaco;
    });
    req.on('end', () => {
      try { ok(bruto ? JSON.parse(bruto) : {}); } catch (e) { falha(new Error('JSON inválido')); }
    });
    req.on('error', falha);
  });
}

module.exports = { LIMITE_CORPO, PASTA, caminhoDePeca, senhaConfere, responder, lerCorpo };
