/* ===========================================================================
   DESENHOS TÉCNICOS EM VETOR

   Pranchas redesenhadas aqui, em SVG, em vez de recortadas do PDF da
   engenharia. Três motivos, nesta ordem:

     · a prancha original tem 895 px de largura e borra numa projeção;
     · o texto de cota era dimensionado para papel A3, e numa tela de live
       ninguém lê "50" com 6 px de altura — aqui o tipo é escolhido para
       ser lido de longe, não para caber na folha;
     · o SVG entra direto no slide, sem <img>, e sai vetorial no PDF.

   No deck.js um desenho é chamado assim:

       media: { svg: 'painel-tipo-02', alt: 'descrição' }

   O motor procura o nome em window.DRAWINGS (ver vectorFrame, em
   engine/layouts.js) e, se não achar, desenha um quadro de "desenho a
   inserir" em vez de quebrar.

   ---------------------------------------------------------------------------
   DE ONDE VIERAM AS MEDIDAS

   Da prancha "QUANTITATIVO PAINEL TIPO 02", do executivo da Decathlon
   Tietê (a mesma que estava em decks/obras-decathlon). O que mudou:

     · a tabela de quantitativo saiu, a pedido da revisão de 8 de dezembro;
     · o resto é a mesma prancha, remontada para caber num slide deitado.

   Todas as medidas abaixo estão em MILÍMETROS, como no original. Quem for
   corrigir uma cota mexe no número e o desenho se refaz: as posições são
   calculadas, não digitadas.
   ======================================================================== */

(function (global) {
  'use strict';

  var D = global.DRAWINGS = global.DRAWINGS || {};

  /* ---------------------------------------------------------------------
     O painel, em milímetros
     --------------------------------------------------------------------- */

  var PAINEL = {
    largura: 525,
    altura: 4180,
    area: '2,19 m²',

    /* As cremalheiras, de cima para baixo, com o vão até a seguinte. A
       soma dos vãos é 4140: sobram 20 mm em cada ponta. */
    vaos: [670, 700, 700, 700, 700, 670],
    marcas: ['A', 'B1', 'B2', 'B3', 'B4', 'B5', 'C'],

    /* Os seis brises do painel, alternando as duas seções. É esta lista
       que desenha tanto as ripas do painel quanto os encaixes da
       cremalheira básica — uma coisa só, em dois lugares. */
    brises: [50, 75, 50, 75, 50, 75]
  };

  var PERFIL = {
    comprimento: 525,
    altura: 40,
    profundidade: 25,
    entreFuros: 350,          /* distância entre os dois furos de fixação */
    rasgo: 11,                /* largura do furo oblongo */

    /* Os furos redondos da vista frontal, em milímetros da ponta
       esquerda. A lista é simétrica: cada furo tem o seu espelho. */
    furos: [25, 45, 110, 155, 205, 230, 295, 320, 370, 415, 480, 500]
  };

  /* ---------------------------------------------------------------------
     Paleta e tipografia

     Monocromático, como todo gráfico desta apresentação: o que separa um
     plano do outro é o valor, não a cor. O terracota aparece só nas
     bolhas de chamada — elas são o que amarra a elevação aos detalhes, e
     é a única informação do desenho que merece cor.
     --------------------------------------------------------------------- */

  var INK    = '#2f2e2b';
  var FIO    = '#a9a398';   /* linha de cota */
  var COTA   = '#6b665e';   /* número de cota */
  var FACE   = '#dcd7cc';   /* face frontal do metal */
  var TOPO   = '#ebe7df';   /* face superior, que pega luz */
  var LADO   = '#c3bdb0';   /* face lateral, na sombra */
  var ACENTO = '#ba7154';

  var FONTE = "'Object Sans', system-ui, sans-serif";

  function n(v) { return Math.round(v * 100) / 100; }

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---------------------------------------------------------------------
     Cotas

     Uma cota é um fio fino com dois tiques e o número por cima. Os tiques
     são as barrinhas inclinadas do desenho técnico, e não setas: é o que
     a prancha original usa.
     --------------------------------------------------------------------- */

  function tique(x, y, vertical) {
    return vertical
      ? '<line x1="' + n(x - 4) + '" y1="' + n(y + 4) + '" x2="' + n(x + 4) + '" y2="' + n(y - 4) + '" stroke="' + FIO + '" stroke-width="1"/>'
      : '<line x1="' + n(x - 4) + '" y1="' + n(y + 4) + '" x2="' + n(x + 4) + '" y2="' + n(y - 4) + '" stroke="' + FIO + '" stroke-width="1"/>';
  }

  function cotaH(x1, x2, y, texto, tamanho) {
    var t = tamanho || 13;
    return '<g>' +
      '<line x1="' + n(x1) + '" y1="' + n(y) + '" x2="' + n(x2) + '" y2="' + n(y) + '" stroke="' + FIO + '" stroke-width="1"/>' +
      tique(x1, y) + tique(x2, y) +
      '<text x="' + n((x1 + x2) / 2) + '" y="' + n(y - 7) + '" text-anchor="middle" font-family="' + FONTE + '" font-size="' + t + '" fill="' + COTA + '">' + esc(texto) + '</text>' +
      '</g>';
  }

  function cotaV(y1, y2, x, texto, tamanho) {
    var t = tamanho || 13;
    var ym = (y1 + y2) / 2;
    return '<g>' +
      '<line x1="' + n(x) + '" y1="' + n(y1) + '" x2="' + n(x) + '" y2="' + n(y2) + '" stroke="' + FIO + '" stroke-width="1"/>' +
      tique(x, y1, true) + tique(x, y2, true) +
      '<text x="' + n(x - 7) + '" y="' + n(ym) + '" text-anchor="middle" font-family="' + FONTE + '" font-size="' + t + '" fill="' + COTA + '"' +
      ' transform="rotate(-90 ' + n(x - 7) + ' ' + n(ym) + ')">' + esc(texto) + '</text>' +
      '</g>';
  }

  /* Fio de chamada: o tracinho que sai da peça e alcança a linha de cota,
     para o número não ficar solto no papel. */
  function chamada(x1, y, x2) {
    return '<line x1="' + n(x1) + '" y1="' + n(y) + '" x2="' + n(x2) + '" y2="' + n(y) + '" stroke="' + FIO + '" stroke-width="0.6" stroke-dasharray="3 3"/>';
  }

  function bolha(cx, cy, letra, r) {
    var raio = r || 14;
    return '<g>' +
      '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + raio + '" fill="none" stroke="' + ACENTO + '" stroke-width="1.2"/>' +
      '<text x="' + n(cx) + '" y="' + n(cy + 5) + '" text-anchor="middle" font-family="' + FONTE + '" font-size="14" font-weight="500" fill="' + ACENTO + '">' + esc(letra) + '</text>' +
      '</g>';
  }

  function rotulo(x, y, texto, tamanho, cor, peso) {
    return '<text x="' + n(x) + '" y="' + n(y) + '" font-family="' + FONTE + '" font-size="' + (tamanho || 13) +
      '" fill="' + (cor || INK) + '"' + (peso ? ' font-weight="' + peso + '"' : '') +
      ' letter-spacing="0.04em">' + esc(texto) + '</text>';
  }

  /* ---------------------------------------------------------------------
     As duas vistas de cada cremalheira

     Escala do desenho: os 525 mm da peça ocupam VW unidades de tela.
     --------------------------------------------------------------------- */

  /* A prancha é desenhada quase quadrada — 1060 × 1020 — porque é quase
     quadrado o espaço que o slide dá a ela: 839 × 824 de palco, uma vez
     descontada a margem da moldura. Uma prancha deitada, como a original,
     caberia pela largura e deixaria um quinto da altura vazio, e tudo
     dentro dela ficaria um quinto menor sem precisar. */
  var VX = 692;                       /* onde começam as vistas */
  var VW = 272;                       /* largura das vistas, em unidades */
  var kv = VW / PERFIL.comprimento;   /* unidades por milímetro */

  function mm(v) { return v * kv; }

  function furosFrontais(x0, y0, h) {
    var saida = [];
    var cy = y0 + h / 2;

    PERFIL.furos.forEach(function (d) {
      saida.push('<circle cx="' + n(x0 + mm(d)) + '" cy="' + n(cy) + '" r="2.1" fill="none" stroke="' + INK + '" stroke-width="0.9"/>');
    });

    /* Os dois oblongos de fixação, a 350 mm um do outro. */
    var folga = (PERFIL.comprimento - PERFIL.entreFuros) / 2;
    [folga, folga + PERFIL.entreFuros].forEach(function (d) {
      var w = mm(PERFIL.rasgo);
      var alt = h * 0.52;
      saida.push('<rect x="' + n(x0 + mm(d) - w / 2) + '" y="' + n(cy - alt / 2) + '" width="' + n(w) +
        '" height="' + n(alt) + '" rx="' + n(w / 2) + '" fill="#fff" stroke="' + INK + '" stroke-width="0.9"/>');
    });

    return saida.join('');
  }

  /* A vista superior: a peça vista de cima, com os dois furos de fixação.
     Na básica, a mesma vista mostra os encaixes dos brises. */
  function vistaSuperior(x0, y0, comEncaixes) {
    var h = mm(PERFIL.profundidade) * 1.9;   /* a profundidade, exagerada para
                                                não virar um fio na tela */
    var saida = ['<rect x="' + n(x0) + '" y="' + n(y0) + '" width="' + n(VW) + '" height="' + n(h) +
      '" fill="' + FACE + '" stroke="' + INK + '" stroke-width="1"/>'];

    if (comEncaixes) {
      var total = PAINEL.brises.reduce(function (a, b) { return a + b; }, 0);
      var rib = (PERFIL.comprimento - total) / (PAINEL.brises.length + 1);
      var d = rib;

      PAINEL.brises.forEach(function (larg) {
        saida.push('<rect x="' + n(x0 + mm(d)) + '" y="' + n(y0 + h * 0.42) + '" width="' + n(mm(larg)) +
          '" height="' + n(h * 0.58 + 1) + '" fill="#fff" stroke="' + INK + '" stroke-width="0.9"/>');
        d += larg + rib;
      });
    }

    var folga = (PERFIL.comprimento - PERFIL.entreFuros) / 2;
    [folga, folga + PERFIL.entreFuros].forEach(function (p) {
      saida.push('<circle cx="' + n(x0 + mm(p)) + '" cy="' + n(y0 + h * 0.26) + '" r="2.1" fill="none" stroke="' + INK + '" stroke-width="0.9"/>');
    });

    return saida.join('');
  }

  function vistaFrontal(x0, y0) {
    var h = mm(PERFIL.altura) * 1.9;
    return '<rect x="' + n(x0) + '" y="' + n(y0) + '" width="' + n(VW) + '" height="' + n(h) +
      '" fill="' + FACE + '" stroke="' + INK + '" stroke-width="1"/>' + furosFrontais(x0, y0, h);
  }

  /* A seção, no canto direito: o L da peça visto de ponta. `pernaEmCima`
     diz de que lado fica a aba de 40 — é o que separa a superior da
     inferior, que no resto são a mesma peça espelhada. */
  function secao(x0, y0, pernaEmCima) {
    var a = mm(PERFIL.altura) * 1.9;
    var p = mm(PERFIL.profundidade) * 1.9;
    var e = 3;
    var corpo = pernaEmCima
      ? 'M' + n(x0) + ',' + n(y0) + ' h' + n(p) + ' v' + n(e) + ' h' + n(-(p - e)) + ' v' + n(a - e) + ' h' + n(-e) + ' Z'
      : 'M' + n(x0) + ',' + n(y0) + ' h' + n(e) + ' v' + n(a - e) + ' h' + n(p - e) + ' v' + n(e) + ' h' + n(-p) + ' Z';

    /* Os dois números ficam onde a prancha original os põe: na superior a
       altura vem em cima e a profundidade embaixo, e na inferior o
       contrário. É por aí que se lê de que lado está a aba. */
    return '<path d="' + corpo + '" fill="' + LADO + '" stroke="' + INK + '" stroke-width="1"/>' +
      '<text x="' + n(x0 + p + 8) + '" y="' + n(y0 + 10) + '" font-family="' + FONTE + '" font-size="12" fill="' + COTA + '">' + (pernaEmCima ? PERFIL.altura : PERFIL.profundidade) + '</text>' +
      '<text x="' + n(x0 + p + 8) + '" y="' + n(y0 + a + 4) + '" font-family="' + FONTE + '" font-size="12" fill="' + COTA + '">' + (pernaEmCima ? PERFIL.profundidade : PERFIL.altura) + '</text>';
  }

  /* ---------------------------------------------------------------------
     A perspectiva

     Isométrica de três eixos, como em qualquer prancha: o comprimento
     corre para a direita e para cima, a profundidade para a esquerda e
     para cima, a altura na vertical.

     A seção é ampliada em relação ao comprimento — 525 mm de peça com
     40 mm de altura viram um fio se desenhados na mesma escala. A prancha
     original faz o mesmo exagero, e pela mesma razão.
     --------------------------------------------------------------------- */

  var KL = 0.29;     /* escala do comprimento */
  var KS = 1.25;     /* escala da seção */

  function perspectiva(ox, oy, tipo) {
    var L = PERFIL.comprimento * KL;
    var ax = 0.866 * L, ay = -0.5 * L;                                  /* comprimento */
    var px = -0.80 * PERFIL.profundidade * KS, py = -0.46 * PERFIL.profundidade * KS;  /* profundidade */
    var H = PERFIL.altura * KS;                                          /* altura */

    var ABA = 7;        /* espessura aparente da aba */
    var ALMA = 0.30;    /* onde a alma fica, em fração da profundidade */
    var baixo = tipo === 'C';   /* na inferior a aba volta embaixo */

    /* Um ponto da seção, na ponta de perto: u corre na profundidade
       (0 = de frente, 1 = no fundo) e v na vertical, em pixels. */
    function p(u, v) {
      return n(ox + px * u) + ',' + n(oy + py * u + v);
    }

    /* A mesma seção, empurrada para a outra ponta da peça. */
    function q(u, v) {
      return n(ox + px * u + ax) + ',' + n(oy + py * u + v + ay);
    }

    function face(u1, v1, u2, v2, cor) {
      return '<path d="M' + p(u1, v1) + ' L' + q(u1, v1) + ' L' + q(u2, v2) + ' L' + p(u2, v2) +
        ' Z" fill="' + cor + '" stroke="' + INK + '" stroke-width="0.8"/>';
    }

    var vAba  = baixo ? H - ABA : 0;        /* topo da aba */
    var saida = [];

    /* A aba: o plano horizontal que recebe os brises, e a sua espessura
       vista de frente. É a face mais clara — é ela que pega luz. */
    saida.push(face(0, vAba, 1, vAba, TOPO));
    saida.push(face(0, vAba, 0, vAba + ABA, FACE));

    /* A alma: recuada na profundidade, que é o que faz a peça ler como
       perfil e não como barra maciça. */
    var v1 = baixo ? 0 : ABA;
    var v2 = baixo ? H - ABA : H;
    saida.push(face(ALMA, v1, ALMA, v2, LADO));

    /* A ponta de perto, com o L da seção desenhado inteiro: a aba atravessa
       a profundidade toda, a perna desce (ou sobe) só do recuo da alma
       para trás. */
    var contorno = baixo
      ? ['M' + p(ALMA, 0), 'L' + p(1, 0), 'L' + p(1, H), 'L' + p(0, H), 'L' + p(0, H - ABA), 'L' + p(ALMA, H - ABA)]
      : ['M' + p(0, 0), 'L' + p(1, 0), 'L' + p(1, H), 'L' + p(ALMA, H), 'L' + p(ALMA, ABA), 'L' + p(0, ABA)];

    saida.push('<path d="' + contorno.join(' ') + ' Z" fill="' + FACE + '" stroke="' + INK + '" stroke-width="0.9"/>');

    /* Os furos da alma, deitados sobre o plano inclinado. */
    var ang = Math.atan2(ay, ax) * 180 / Math.PI;
    var vm = (v1 + v2) / 2;

    function furo(d, oblongo) {
      var t = d / PERFIL.comprimento;
      var fx = ox + px * ALMA + ax * t;
      var fy = oy + py * ALMA + ay * t + vm;
      return oblongo
        ? '<rect x="' + n(fx - 2) + '" y="' + n(fy - 4.5) + '" width="4" height="9" rx="2" fill="#fff" stroke="' + INK + '" stroke-width="0.7" transform="rotate(' + n(ang) + ' ' + n(fx) + ' ' + n(fy) + ')"/>'
        : '<circle cx="' + n(fx) + '" cy="' + n(fy) + '" r="1.6" fill="none" stroke="' + INK + '" stroke-width="0.7"/>';
    }

    PERFIL.furos.forEach(function (d) { saida.push(furo(d, false)); });

    var folga = (PERFIL.comprimento - PERFIL.entreFuros) / 2;
    saida.push(furo(folga, true));
    saida.push(furo(folga + PERFIL.entreFuros, true));

    /* Na básica, os encaixes dos brises mordem a aba. */
    if (tipo === 'B') {
      var total = PAINEL.brises.reduce(function (a, b) { return a + b; }, 0);
      var rib = (PERFIL.comprimento - total) / (PAINEL.brises.length + 1);
      var d0 = rib;

      PAINEL.brises.forEach(function (larg) {
        var t1 = d0 / PERFIL.comprimento;
        var t2 = (d0 + larg) / PERFIL.comprimento;
        var e1x = ox + ax * t1, e1y = oy + ay * t1;
        var e2x = ox + ax * t2, e2y = oy + ay * t2;
        var du = px * ALMA, dv = py * ALMA;

        saida.push('<path d="M' + n(e1x) + ',' + n(e1y) + ' L' + n(e2x) + ',' + n(e2y) +
          ' L' + n(e2x + du) + ',' + n(e2y + dv) + ' L' + n(e1x + du) + ',' + n(e1y + dv) +
          ' Z" fill="#fff" stroke="' + INK + '" stroke-width="0.7"/>');
        d0 += larg + rib;
      });
    }

    return saida.join('');
  }

  /* ---------------------------------------------------------------------
     A prancha inteira
     --------------------------------------------------------------------- */

  function blocoDetalhe(T, letra, titulo, vezes, tipo) {
    var saida = [];
    var hSup = mm(PERFIL.profundidade) * 1.9;
    var hFro = mm(PERFIL.altura) * 1.9;

    saida.push(bolha(518, T + 10, letra, 13));
    saida.push(rotulo(542, T + 15, titulo, 14, INK, '500'));
    saida.push(rotulo(542, T + 33, vezes, 12, ACENTO, '500'));

    /* Vista superior, com a corrente dos encaixes quando é a básica. */
    var ySup = T + 62;
    saida.push(cotaH(VX, VX + VW, ySup - 15, String(PERFIL.comprimento), 12));
    saida.push(vistaSuperior(VX, ySup, tipo === 'B'));

    var yRotSup = ySup + hSup + 16;
    if (tipo === 'B') {
      var total = PAINEL.brises.reduce(function (a, b) { return a + b; }, 0);
      var rib = (PERFIL.comprimento - total) / (PAINEL.brises.length + 1);
      var d = rib;

      PAINEL.brises.forEach(function (larg) {
        saida.push(cotaH(VX + mm(d), VX + mm(d + larg), ySup + hSup + 20, String(larg), 11));
        d += larg + rib;
      });
      yRotSup = ySup + hSup + 38;
    }
    saida.push(rotulo(VX, yRotSup, 'VISTA SUPERIOR · ESC 1/5', 11, COTA));

    /* Vista frontal, embaixo. */
    var yFrente = yRotSup + 42;
    var folga = (PERFIL.comprimento - PERFIL.entreFuros) / 2;
    saida.push(cotaH(VX + mm(folga), VX + mm(folga + PERFIL.entreFuros), yFrente - 15, String(PERFIL.entreFuros), 12));
    saida.push(vistaFrontal(VX, yFrente));
    saida.push(cotaV(yFrente, yFrente + hFro, VX - 14, String(PERFIL.altura), 11));
    saida.push(rotulo(VX, yFrente + hFro + 18, 'VISTA FRONTAL · ESC 1/5', 11, COTA));

    /* Seção, no canto: é ela que separa a superior da inferior. */
    saida.push(secao(VX + VW + 20, yFrente, tipo !== 'C'));

    /* Perspectiva, à esquerda das duas vistas. */
    saida.push(perspectiva(518, T + 168, tipo));
    saida.push(rotulo(518, T + 248, 'PERSPECTIVA', 11, COTA));

    return saida.join('');
  }

  function painelTipo02(alt) {
    var W = 1060, H = 1020;
    var s = [];

    /* ---- Cabeçalho ----
       Vai no alto à esquerda, no lugar que a tabela de quantitativo
       deixou vago quando saiu. */
    s.push('<text x="40" y="46" font-family="' + FONTE + '" font-size="27" font-weight="500" fill="' + INK + '" letter-spacing="0.02em">PAINEL TIPO 02</text>');
    s.push('<text x="40" y="70" font-family="' + FONTE + '" font-size="13" fill="' + COTA + '" letter-spacing="0.08em">MEDIDA ' + PAINEL.largura + ' × 4340</text>');

    /* ---- Elevações, à esquerda ---- */
    var topo = 150, base = 870, alturaDes = base - topo;
    var k = alturaDes / PAINEL.altura;          /* unidades por milímetro */
    var larg = PAINEL.largura * k;

    var xArea = 72, xRipado = 192, xCrem = 322;

    /* Área */
    s.push(cotaH(xArea, xArea + larg, topo - 16, String(PAINEL.largura), 12));
    s.push(cotaV(topo, base, 50, String(PAINEL.altura), 12));
    s.push('<rect x="' + xArea + '" y="' + topo + '" width="' + n(larg) + '" height="' + alturaDes + '" fill="#fff" stroke="' + INK + '" stroke-width="1"/>');
    s.push('<text x="' + n(xArea + larg / 2) + '" y="' + n(topo + alturaDes / 2 - 6) + '" text-anchor="middle" font-family="' + FONTE + '" font-size="13" fill="' + COTA + '">ÁREA</text>');
    s.push('<text x="' + n(xArea + larg / 2) + '" y="' + n(topo + alturaDes / 2 + 12) + '" text-anchor="middle" font-family="' + FONTE + '" font-size="13" fill="' + INK + '">' + PAINEL.area + '</text>');

    /* Painel ripado: os seis brises, nas duas seções. */
    s.push('<rect x="' + xRipado + '" y="' + topo + '" width="' + n(larg) + '" height="' + alturaDes + '" fill="none" stroke="' + INK + '" stroke-width="1"/>');
    var totalBrises = PAINEL.brises.reduce(function (a, b) { return a + b; }, 0);
    var rib = (PAINEL.largura - totalBrises) / (PAINEL.brises.length + 1);
    var dx = rib;
    PAINEL.brises.forEach(function (b) {
      s.push('<rect x="' + n(xRipado + dx * k) + '" y="' + topo + '" width="' + n(b * k) + '" height="' + alturaDes + '" fill="' + FACE + '" stroke="' + INK + '" stroke-width="0.7"/>');
      dx += b + rib;
    });

    /* Cremalheiras: a coluna com as sete peças e os vãos entre elas. */
    s.push('<rect x="' + xCrem + '" y="' + topo + '" width="' + n(larg) + '" height="' + alturaDes + '" fill="none" stroke="' + FIO + '" stroke-width="0.8"/>');

    var folgaPonta = (PAINEL.altura - PAINEL.vaos.reduce(function (a, b) { return a + b; }, 0)) / 2;
    var y = topo + folgaPonta * k;
    var ys = [y];
    PAINEL.vaos.forEach(function (v) { y += v * k; ys.push(y); });

    ys.forEach(function (yy, i) {
      s.push('<rect x="' + xCrem + '" y="' + n(yy - 4) + '" width="' + n(larg) + '" height="8" fill="' + FACE + '" stroke="' + INK + '" stroke-width="0.9"/>');
      for (var f = 0; f < 9; f++) {
        s.push('<circle cx="' + n(xCrem + larg * (f + 1) / 10) + '" cy="' + n(yy) + '" r="1.3" fill="' + INK + '"/>');
      }
      s.push(bolha(xCrem - 22, yy, PAINEL.marcas[i], 12));
      s.push(chamada(xCrem + larg, yy, xCrem + larg + 36));
    });

    /* Os vãos, à direita da coluna. */
    var xVao = xCrem + larg + 36;
    PAINEL.vaos.forEach(function (v, i) {
      s.push(cotaV(ys[i], ys[i + 1], xVao, String(v), 12));
    });

    /* Rodapé das três elevações. */
    s.push('<text x="' + n(xArea + larg / 2) + '" y="906" text-anchor="middle" font-family="' + FONTE + '" font-size="11" fill="' + COTA + '" letter-spacing="0.1em">ÁREA</text>');
    s.push('<text x="' + n(xRipado + larg / 2) + '" y="906" text-anchor="middle" font-family="' + FONTE + '" font-size="11" fill="' + COTA + '" letter-spacing="0.1em">PAINEL RIPADO</text>');
    s.push('<text x="' + n(xCrem + larg / 2) + '" y="906" text-anchor="middle" font-family="' + FONTE + '" font-size="11" fill="' + COTA + '" letter-spacing="0.1em">CREMALHEIRAS</text>');

    /* O fio que separa as elevações dos detalhes. */
    s.push('<line x1="488" y1="100" x2="488" y2="930" stroke="' + FIO + '" stroke-width="0.8" stroke-dasharray="6 6"/>');

    /* ---- Os três detalhes, à direita ---- */
    s.push(blocoDetalhe(106, 'A', 'CREMALHEIRA SUPERIOR (TIPO A)', '1×', 'A'));
    s.push('<line x1="506" y1="378" x2="' + (W - 30) + '" y2="378" stroke="' + FIO + '" stroke-width="0.8" stroke-dasharray="6 6"/>');

    s.push(blocoDetalhe(398, 'B', 'CREMALHEIRA BÁSICA (TIPO B)', '5×', 'B'));
    s.push('<line x1="506" y1="670" x2="' + (W - 30) + '" y2="670" stroke="' + FIO + '" stroke-width="0.8" stroke-dasharray="6 6"/>');

    s.push(blocoDetalhe(690, 'C', 'CREMALHEIRA INFERIOR (TIPO C)', '1×', 'C'));

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      esc(alt || 'Prancha do painel tipo 02') + '">' + s.join('') + '</svg>';
  }

  D['painel-tipo-02'] = painelTipo02;

  /* =====================================================================
     OS PERFIS, EM PERSPECTIVA

     Estes dois não foram redesenhados: são os wireframes da própria
     biblioteca da Lesco, em

       MKT/LESCO/FOTOS E IMAGENS/04 - FOTOS PRODUTOS/.../WIREFRAMES/SVG

     com o traço copiado como está. Mexer neles seria redesenhar o
     produto, e o desenho do produto não é do marketing.

     O que mudou em relação ao arquivo da biblioteca:

       · o traço preto fixo virou `currentColor`, para o desenho pegar a
         tinta da ficha em vez de furar o papel com preto puro;
       · o quadro ganhou um rótulo com a medida — na página 09 os dois
         perfis aparecem lado a lado e, sem ele, ninguém sabe qual é qual;
       · a moldura do viewBox abriu margem, porque o quadro da ficha é
         quase quadrado (188,7 × 193) e o desenho é deitado.

     A medida no rótulo é a do nome do arquivo (75×25, 50×25), em
     milímetros, e é a mesma que aparece na linha "Perfil" da ficha.
     Quando a ficha nomeia a peça na ordem inversa — o Biotique escreve
     25×50 em todo o capítulo, e é a mesma peça — passe `rotulo` no item
     para o desenho falar a língua do slide em vez de contradizê-lo.
     ===================================================================== */

  var PERFIL_MARGEM = 12;   /* folga em volta, em unidades do desenho */
  var PERFIL_TITULO = 40;   /* altura reservada ao rótulo, acima do traço */

  function perfilWireframe(rotulo, larg, alt, traco) {
    var W = larg + PERFIL_MARGEM * 2;
    var H = PERFIL_TITULO + alt + PERFIL_MARGEM * 2;

    return function (descricao, rotuloFicha) {
      var s = [];
      var nome = rotuloFicha || rotulo;

      s.push('<text x="0" y="17" font-family="' + FONTE + '" font-size="17" ' +
             'letter-spacing="0.5" fill="currentColor">' + esc(nome) + '</text>');

      s.push('<g transform="translate(0,' + PERFIL_TITULO + ')" fill="none" ' +
             'stroke="currentColor" stroke-width="1.2" stroke-linecap="round" ' +
             'stroke-linejoin="round">' + traco + '</g>');

      return '<svg viewBox="' + (-PERFIL_MARGEM) + ' ' + (-PERFIL_MARGEM) + ' ' +
        W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
        esc(descricao || ('Perfil ' + nome + ' em perspectiva')) + '">' +
        s.join('') + '</svg>';
    };
  }

  D['perfil-75x25'] = perfilWireframe('75 × 25', 187.75, 121.96,
    '<polyline points="187.25 66.32 68.2 .5 .5 24.49 .5 49.36 115.93 121.46"/>' +
    '<line x1=".5" y1="24.49" x2="117.32" y2="95.21"/>' +
    '<polygon points="187.25 66.19 117.32 95.21 115.93 121.46 185.27 92.32 187.25 66.19"/>' +
    '<polygon points="161.24 81.71 143.63 89.18 143.38 105.63 160.17 98.68 161.24 81.71"/>' +
    '<polygon points="165.4 96.52 181.87 89.7 182.82 72.82 166.44 79.56 165.4 96.52"/>' +
    '<polygon points="138.33 107.73 120.93 114.93 121.49 98.07 138.85 90.92 138.33 107.73"/>');

  D['perfil-150x50'] = perfilWireframe('150 × 50', 160.83, 110.17,
    '<polyline points="72.5 109.67 1.5 63.67 .5 29.5 85.5 .5 160.33 37.67"/>' +
    '<line x1=".5" y1="29.5" x2="72.5" y2="73.83"/>' +
    '<polygon points="160.33 37.83 72.5 73.83 72.5 109.67 158.67 71.5 160.33 37.83"/>' +
    '<polygon points="130.34 53.11 106.26 63 105.73 91.86 129.39 81.53 130.34 53.11"/>' +
    '<polygon points="132.89 80 156 69.92 157.42 42 133.94 51.64 132.89 80"/>' +
    '<polygon points="102.51 93.26 76 104.83 76 75.42 102.97 64.35 102.51 93.26"/>');

  D['perfil-50x25'] = perfilWireframe('50 × 25', 178.11, 121.4,
    '<polyline points="177.61 71.16 48.17 .5 .5 16.7 .5 46.1 126.36 120.9"/>' +
    '<line x1=".5" y1="16.7" x2="127.68" y2="90.56"/>' +
    '<polygon points="177.61 71.16 127.68 90.56 126.36 120.9 176.6 100.36 177.61 71.16"/>' +
    '<path d="M155.88,103.07l15.11-6.19c.32-.13.55-.44.57-.79l1.25-16.09c.05-.69-.63-1.19-1.27-.93l-15.78,6.37c-.34.14-.57.46-.58.83l-.57,15.92c-.02.67.65,1.15,1.28.89Z"/>' +
    '<path d="M149.6,105.64l-16.57,6.8c-.62.26-1.3-.22-1.28-.89l.56-16.05c.01-.37.24-.69.58-.83l16.93-6.84c.63-.25,1.31.23,1.27.91l-.92,16.09c-.02.36-.24.67-.57.8Z"/>');

  /* O forro Shield 169 × 25 da academia do Biotique. Este veio da pasta
     `wireframe/` do próprio deck, que o Matheus montou com 49 peças, e não
     do Drive — por isso o traço entra inteiro, como veio, dentro de um
     translate que leva o desenho para a origem. O deslocamento e o tamanho
     saíram do getBBox() do arquivo, medido no navegador: a arte mora em
     56,64 / 49,12 e ocupa 191,80 × 94,96 do viewBox de 309,33 × 200.

     É a única peça da ficha que não é brise. Ela entra porque a obra tem,
     não porque a live vá falar dela. */
  D['shield-169x25'] = perfilWireframe('169 × 25', 191.80, 94.96,
    '<g transform="translate(-56.64,-49.12)">' +
    '<path d="M152.58,49.15l-15.64,2.79,1.32,5.81-7.86-5.12-16.09,2.52,1.85,6.54-8.13-5.54-17.14,2.68,3.04,8.84-10.96-7.61-16.02,3.07,2.94,7.21-13.25,2.74,99.35,70.88,4.34.12,6.99-2.57,1.49,2.04,5.34-1.66s2.1-.03,3.77-1.01c0,0,4.45-.78,5.85-3.38l7.34-2.25,1.33.41,11.94-4.3,1.55-2.68,5.99-2.08,1.63.87,12.07-4.45s4.91-4.03,6.28-4.12c1.37-.09,5.65.08,6.63.14s5.7-1.65,7.1-2.79,2.73-2.85,2.73-2.85l.08-1.48-3.89-2.22-.02-6.14-91.95-54.44Z"/><line x1="69.89" y1="70.35" x2="167.68" y2="138"/><polyline points="156.54 141.98 167.79 138.54 166.4 131.29 180.86 125.94 182.17 134.96 191.24 131.85 190.17 122.73 203.7 117.89 204.42 127.28 212.57 123.92 212.09 114.64 224.39 110.22 224.54 119.64 232.69 115.77 232.74 107.91 244.53 103.59"/><line x1="59.6" y1="72.48" x2="156.54" y2="141.98"/><line x1="82.97" y1="60.07" x2="180.86" y2="125.94"/><line x1="108.03" y1="56.15" x2="203.7" y2="117.89"/><line x1="130.39" y1="52.62" x2="224.39" y2="110.22"/><line x1="136.94" y1="51.93" x2="232.74" y2="107.91"/><line x1="90.89" y1="58.83" x2="190.17" y2="122.73"/><line x1="114.3" y1="55.15" x2="212.09" y2="114.64"/><line x1="66.95" y1="63.14" x2="166.4" y2="131.29"/><polygon points="235.8 108.27 243.32 105.75 243.87 106.37 243.85 106.78 243.25 107.79 242.67 107.99 239.69 112.96 239.65 114.54 238.48 116.48 235.66 117.42 234.55 116.24 234.63 110.28 235.8 108.27"/><polygon points="215.37 115.63 221.74 113.5 222.83 114.62 222.94 120.05 221.94 121.81 215.73 123.89 214.63 122.83 214.38 117.45 215.37 115.63"/><polygon points="178.5 131.18 179.27 136.17 178.37 137.81 171.72 139.8 170.38 138.84 169.47 133.9 170.36 132.22 177.15 130.17 178.5 131.18"/><polygon points="200.79 121.39 202.06 122.56 202.53 128.26 201.54 130.12 194.89 132.34 193.62 131.24 193 125.6 193.96 123.68 200.79 121.39"/>' +
    '</g>');

  /* Os dois perfis da casa de Maringá, da mesma pasta `wireframe/`. São de
     naturezas diferentes e é isso que a ficha precisa dizer: o 100 × 35 é o
     brise que pivota, o 124 × 15,5 é o Shield que reveste todo o resto —
     fachada, paredes do pátio e forro. Uma casa, dois produtos.

     O arquivo do brise é o `100x35_1.svg`, e não o `100x35.svg`: são dois
     desenhos da mesma medida na biblioteca, e o `_1` é a versão pivotante,
     a que o Matheus apontou. Deslocamento e tamanho saíram do getBBox()
     medido no navegador, como nos outros. */
  D['brise-100x35'] = perfilWireframe('100 × 35', 189.50, 125.00,
    '<g transform="translate(-58.19,-43.25)">' +
    '<polygon points="140.28 43.25 58.19 71.5 58.19 103.75 164.86 168.25 247.69 133.75 247.69 99.59 140.28 43.25"/>' +
    '<line x1="247.69" y1="99.59" x2="165.06" y2="134.28"/>' +
    '<line x1="165.06" y1="134.28" x2="165.06" y2="167.74"/>' +
    '<line x1="58.19" y1="71.5" x2="165.06" y2="134.28"/>' +
    '<polyline points="225.82 112.2 244.44 104.35 244.44 132.26 225.82 140.11"/>' +
    '<line x1="220.84" y1="142.21" x2="198.05" y2="151.82"/>' +
    '<line x1="220.84" y1="114.3" x2="198.05" y2="123.91"/>' +
    '<polyline points="193.1 153.91 169.28 163.96 169.28 136.04 193.1 126"/>' +
    '<line x1="193.1" y1="126" x2="193.1" y2="153.96"/>' +
    '<line x1="198.05" y1="123.91" x2="198.05" y2="151.83"/>' +
    '<line x1="220.84" y1="114.12" x2="220.84" y2="142.21"/>' +
    '<line x1="225.82" y1="112.2" x2="225.82" y2="140.11"/>' +
    '</g>');

  D['shield-124x15'] = perfilWireframe('124 × 15,5', 172.75, 95.75,
    '<g transform="translate(-68.29,-43.71)">' +
    '<polygon points="153.38 43.71 87.54 66.79 87.54 71.21 83.38 72.96 83.38 75.71 79.96 77.04 76.79 74.87 68.29 78.46 68.29 81.46 152.38 138.46 156.21 137.04 159.62 139.46 167.62 136.54 171.54 130.87 175.46 128.79 176.88 123.87 220.29 106.79 220.29 114.87 231.38 110.29 231.38 106.96 224.12 109.71 224.12 105.29 241.04 97.87 241.04 93.44 153.38 43.71"/>' +
    '<path d="M241.04,93.44l-68.75,28.41-.29,4.65-4.33,2-.33,2.71-5.75,2-.38-2.33-7.96,3.29s-2.8,1.67-1.98,3.54"/>' +
    '<line x1="220.29" y1="114.87" x2="212.52" y2="109.85"/>' +
    '<line x1="231.38" y1="106.96" x2="226.38" y2="104.3"/>' +
    '<line x1="68.29" y1="78.46" x2="152.2" y2="134.99"/>' +
    '<line x1="79.96" y1="77.04" x2="161.21" y2="130.87"/>' +
    '<line x1="167.67" y1="128.5" x2="83.38" y2="72.96"/>' +
    '<line x1="87.54" y1="66.79" x2="172.82" y2="121.63"/>' +
    '<line x1="87.54" y1="71.21" x2="172" y2="126.5"/>' +
    '<line x1="83.38" y1="75.71" x2="167.33" y2="131.21"/>' +
    '</g>');

  /* O muxarabi 30 × 60 da casa de Curitiba, da mesma pasta `wireframe/`.
     É um só — a obra não tem segundo perfil —, então a ficha abre o quadro
     na largura inteira em vez de deixar metade vazia.

     getBBox() do arquivo: a arte mora em 59,33 / 42,24 e ocupa
     168,51 × 122,83 do viewBox de 309,33 × 185,33. */
  D['muxarabi-30x60'] = perfilWireframe('30 × 60', 168.51, 122.83,
    '<g transform="translate(-59.33,-42.24)">' +
    '<polygon points="147 145.02 145.5 165.07 122.21 145.66 112.87 137.87 94.82 122.82 86.92 116.24 71.83 103.66 65.63 98.49 65.62 98.49 62.33 95.74 60.42 84.7 59.33 78.41 65.02 82.74 65.03 82.74 78.1 92.67 84.55 97.57 100.03 109.33 108.13 115.49 126.4 129.37 135.96 136.63 147 145.02"/><line x1="152.92" y1="45.25" x2="152.91" y2="45.25"/><line x1="158.78" y1="62.03" x2="158.72" y2="62.06"/><line x1="198.25" y1="65.85" x2="198.24" y2="65.85"/><line x1="189.63" y1="101.96" x2="189.17" y2="101.7"/><line x1="116.26" y1="61.14" x2="116.01" y2="60.99"/><line x1="184.16" y1="119.24" x2="183.97" y2="119.12"/><line x1="183.38" y1="74.15" x2="183.28" y2="74.1"/><line x1="138" y1="51.8" x2="137.8" y2="51.7"/><line x1="174.17" y1="54.91" x2="173.91" y2="54.79"/><line x1="198.25" y1="65.85" x2="198.24" y2="65.85"/><line x1="152.92" y1="45.25" x2="152.91" y2="45.25"/><line x1="225.16" y1="78.08" x2="223.16" y2="86.21"/><polyline points="196.66 74.02 196.7 73.79 198.24 65.85"/><line x1="174.17" y1="54.91" x2="172.74" y2="62.53"/><line x1="152.91" y1="45.26" x2="152.45" y2="53"/><polyline points="92.89 85.86 92.89 85.79 92.27 71.12"/><polyline points="116.26 75.04 116.26 74.9 116.26 61.14"/><line x1="138" y1="51.8" x2="136.94" y2="63.13"/><line x1="112.79" y1="84.15" x2="112.79" y2="102.39"/><line x1="136.95" y1="72.64" x2="136.95" y2="89.86"/><line x1="158.72" y1="62.06" x2="157.89" y2="75.04"/><line x1="183.38" y1="74.15" x2="180.39" y2="87.88"/><line x1="161.27" y1="86.22" x2="159.66" y2="103.66"/><line x1="136.95" y1="99.62" x2="135.69" y2="118.24"/><line x1="132.57" y1="120.13" x2="135.69" y2="118.24"/><line x1="139.39" y1="121.22" x2="135.69" y2="118.24"/><line x1="157.22" y1="138.41" x2="156.84" y2="138.13"/><line x1="180.35" y1="138.63" x2="172.52" y2="144.57"/><line x1="222" y1="107.02" x2="216.27" y2="111.37"/><line x1="203.28" y1="121.22" x2="195.89" y2="126.83"/><line x1="155.06" y1="157.82" x2="145.5" y2="165.07"/><polyline points="157.22 138.41 156.99 140.49 155.06 157.82"/><path d="M223.16,86.21l-6.06-2.84,8.06-5.29h0s-9.86-4.49-9.86-4.49l-8.14,5.11-10.46-4.91-6.94-3.26,8.48-4.68-8.45-3.85-8.56,4.52-8.49-3.99-7.57-3.56,8.74-4.18-7.34-3.33-8.74,4.07-5.38-2.53-8.42-3.96,8.88-3.78h0s-6.63-3.02-6.63-3.02l-8.88,3.69-6.13,2.55-12.52,5.21h0l-9.07,3.78-14.85,6.18-8.62,3.58-26.87,11.18,5.69,4.33h.01l13.07,9.93,6.45,4.9,15.48,11.76,8.1,6.16,18.27,13.88,9.56,7.26,11.04,8.39,9.84-6.89-10.98-8,19.3-12.66,11.1,7.06,7.71-5.41-10.95-6.81,16.15-10.61.61-.4-.15.66,10.51,5.84,7.15-5.01-.74-.41-9.98-5.53,13.66-8.97.44-.29,10.76,5.3,6.4-4.48-4.67-2.2ZM158.72,62.06v-.06l.06.03,16,7.88-13.73,7.24-15.69-8.7,13.36-6.39ZM152.84,81.49l-15.89,8.37h-.01l-15.78-9.82,15.63-7.48.15.08,15.9,8.85ZM137.8,51.7l.22-.09-.02.19,13.54,6.66-13.15,6.13-13.39-7.43,12.8-5.46ZM116,60.99h.01l.25-.1v.25l13.46,7.49-13.46,6.27-1.92.89h-.01l-13.42-8.35,15.09-6.45ZM88.07,88.03l-13.09-9.54,17.29-7.37h0s.03,0,.03,0l13.56,8.63-12.97,6.05-4.82,2.24ZM94.58,92.77l18.12-8.68.09.06,15.86,10.09-18.6,9.8-15.47-11.27ZM139.39,121.22l-3.09,1.95-3.97-2.89-14.16-10.32,18.77-10.34.09-.05,18.31,11.65-15.95,10ZM163.27,106.24l-18.01-11.2,16.01-8.82h0s.04-.02.04-.02l17.97,10-16.01,10.04ZM186.84,91.45l-6.45-3.57-11.03-6.12,13.92-7.66.13-.08-.03.13,17.39,8.56-13.93,8.74Z"/><line x1="172.51" y1="144.57" x2="172.44" y2="144.98"/><polyline points="184.16 119.24 183.63 121.93 180.35 138.63"/><line x1="206.69" y1="106.42" x2="203.28" y2="121.22"/><line x1="216.32" y1="111.21" x2="216.27" y2="111.37"/><line x1="227.83" y1="88.41" x2="222" y2="107.02"/><polygon points="176.33 124.57 172.52 144.57 172.51 144.57 172.2 144.81 161.85 137.46 162.38 134.25 165.16 117.47 176.26 124.53 176.33 124.57"/><line x1="172.44" y1="144.98" x2="172.2" y2="144.81"/><line x1="161.85" y1="137.46" x2="156.99" y2="140.49"/><line x1="185.5" y1="120.41" x2="183.63" y2="121.93"/><polygon points="200.57 108.04 195.89 126.83 185.5 120.41 186.12 117.62 186.13 117.62 189.63 101.96 200.14 107.8 200.57 108.04"/><polygon points="221.43 92.89 216.32 111.21 206.69 106.42 207.5 102.91 207.29 102.79 206.55 102.38 210.23 87.88 210.67 87.59 221.43 92.89"/><line x1="146.28" y1="155.74" x2="156.14" y2="148.12"/><line x1="174.25" y1="135.51" x2="182.38" y2="128.3"/><line x1="198.03" y1="118.24" x2="205.59" y2="111.21"/><line x1="218.69" y1="102.73" x2="225.16" y2="96.94"/>' +
    '</g>');

})(window);
