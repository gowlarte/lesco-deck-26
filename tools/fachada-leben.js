'use strict';
/* Gera a elevação da fachada da Leben 225 para a ficha técnica do deck
   cases-de-obra:

     node tools/fachada-leben.js decks/cases-de-obra/img/leben/ficha/fachada.svg

   A prancheta do designer reserva 756,5 × 138,73 para a fachada em traço,
   sobre a banda escura do pé da ficha. O arquivo da Decathlon que ocupa
   esse lugar é exportação de CAD; este aqui é desenhado, a partir da foto
   da fachada — as proporções são as que a foto mostra, e a planta da
   engenharia corrige se for o caso.

   O QUE O DESENHO AFIRMA, e isso é verdade do produto: numa ELEVAÇÃO
   ortogonal a curva não aparece no contorno — a parede é vista de frente e
   o perfil dela é reto. Quem denuncia a curva é o ripado. Onde a parede
   gira, cada brise mostra a sua PROFUNDIDADE (150) no lugar da face (50),
   e as peças se aproximam umas das outras na projeção. Dá faixas densas,
   quase maciças, nos pontos em que a curva vira, e faixas abertas onde ela
   encara quem olha. É o que a foto mostra, e é o argumento do capítulo: a
   curva não pede peça especial, ela é feita de espaçamento e angulação. */

const fs = require('fs');
const out = process.argv[2];
if (!out) {
  console.error('uso: node tools/fachada-leben.js <arquivo.svg>');
  process.exit(1);
}

const W = 756.5, H = 138.73;
const COR = '#edf2ed';

/* A caixa do prédio, em unidades do desenho. */
const X0 = 8, X1 = 748;
const Y_LAJE_TOPO = 10;      /* topo da laje de cobertura */
const Y_LAJE_BASE = 16;      /* face inferior: o ripado começa aqui */
const Y_RIPADO_FIM = 103;    /* pé do ripado */
const Y_PISO_BASE = 109;     /* laje do pavimento, sobre os pilares */
const Y_CHAO = 134;

/* A curva da fachada, em planta. Estes são os números que mudam o desenho
   inteiro. A onda não é senoide pura: a fachada real tem raios diferentes
   de um trecho para o outro, e sem a segunda harmônica o desenho vira
   padrão de papel de parede. */
const AMP = 46, ONDA = 212;
const HARM = 0.38, HARM_ONDA = 0.57, HARM_FASE = 1.1;

/* O brise 150 × 50: a face tem 50, a profundidade 150 — três vezes mais.
   É essa razão que faz a parede fechar quando gira. */
const FACE = 2.4;
const FUNDO = FACE * 3;
const PASSO = 8.6;           /* entre eixos, medido SOBRE a curva */

const VAO_PILAR = 46, LARG_PILAR = 3.2;

function n(v) {
  return String(Number(v.toFixed(2)));
}

function inclinacao(x) {
  const k1 = 2 * Math.PI / ONDA;
  const k2 = 2 * Math.PI / (ONDA * HARM_ONDA);
  return Math.atan(AMP * k1 * Math.cos(k1 * x) +
                   AMP * HARM * k2 * Math.cos(k2 * x + HARM_FASE));
}

/* Os eixos dos brises: anda-se a passo constante SOBRE a curva, por isso
   eles se juntam na projeção onde ela é mais inclinada. */
function eixos() {
  const saida = [];
  let x = X0;
  while (x <= X1) {
    saida.push(x);
    x += PASSO * Math.cos(inclinacao(x));
  }
  return saida;
}

const linhas = [];
const hline = (x1, x2, y, c) => linhas.push(`<path class="${c || 'a'}" d="M${n(x1)},${n(y)} H${n(x2)}"/>`);
const vline = (x, y1, y2, c) => linhas.push(`<path class="${c || 'a'}" d="M${n(x)},${n(y1)} V${n(y2)}"/>`);

/* Bandas de janela, atrás do ripado. Ficam em meio-tom: o ripado passa por
   cima delas e, onde ele fecha, somem — como na foto. */
for (const [topo, base] of [[26, 54], [64, 92]]) {
  hline(X0, X1, topo, 'c');
  hline(X0, X1, base, 'c');
}

/* O ripado. Cada brise é desenhado pelas duas arestas que se veem de
   frente; a distância entre elas é a largura PROJETADA da peça. */
for (const x of eixos()) {
  const t = inclinacao(x);
  const largura = FACE * Math.abs(Math.cos(t)) + FUNDO * Math.abs(Math.sin(t));
  const e = x - largura / 2, d = x + largura / 2;
  if (d < X0 || e > X1) continue;
  vline(Math.max(e, X0), Y_LAJE_BASE, Y_RIPADO_FIM);
  vline(Math.min(d, X1), Y_LAJE_BASE, Y_RIPADO_FIM);
}

/* Laje de cobertura. */
hline(X0, X1, Y_LAJE_TOPO);
hline(X0, X1, Y_LAJE_BASE);
vline(X0, Y_LAJE_TOPO, Y_LAJE_BASE);
vline(X1, Y_LAJE_TOPO, Y_LAJE_BASE);

/* Laje do piso, entre o ripado e os pilares. */
hline(X0, X1, Y_RIPADO_FIM);
hline(X0, X1, Y_PISO_BASE);
vline(X0, Y_RIPADO_FIM, Y_PISO_BASE);
vline(X1, Y_RIPADO_FIM, Y_PISO_BASE);

/* Pilares. */
for (let x = X0 + VAO_PILAR / 2; x < X1; x += VAO_PILAR) {
  vline(x - LARG_PILAR / 2, Y_PISO_BASE, Y_CHAO, 'b');
  vline(x + LARG_PILAR / 2, Y_PISO_BASE, Y_CHAO, 'b');
  hline(x - LARG_PILAR / 2, x + LARG_PILAR / 2, Y_CHAO, 'b');
}

hline(0, W, Y_CHAO);

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<!--
  Elevação da fachada da Leben 225, para a ficha técnica.

  NÃO editar à mão: gerado por tools/fachada-leben.js. Para mexer na onda,
  os números são AMP e ONDA, lá. Ver o cabeçalho do script para o que o
  desenho afirma e de onde vieram as proporções.

  O width/height em dobro do tamanho de tela não é decoração: na exportação
  em PDF toda <img> passa por um canvas, e o canvas rasteriza no tamanho
  INTRÍNSECO do arquivo. SVG sem width/height vale 300 px para o navegador,
  e o desenho sairia borrado no papel.
-->
<svg xmlns="http://www.w3.org/2000/svg" width="${n(W * 2)}" height="${n(H * 2)}" viewBox="0 0 ${n(W)} ${n(H)}">
  <defs>
    <style>
      .a, .b, .c {
        fill: none;
        stroke: ${COR};
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: .5px;
      }
      .b { opacity: .81; }
      .c { opacity: .38; }
    </style>
  </defs>
  <g>
      ${linhas.join('\n      ')}
  </g>
</svg>
`;

fs.writeFileSync(out, svg, 'utf8');
console.log(`${out} — ${linhas.length} linhas, ${svg.length} bytes`);
