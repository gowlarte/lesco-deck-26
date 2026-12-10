/* ===========================================================================
   A FICHA TÉCNICA DE CADA OBRA

   Vem da prancheta que o design entregou em assets/slide-exemplo.svg, e
   substitui o layout genérico `specs` nas fichas desta live. As medidas são
   as do arquivo, no palco de 1920 × 1080 — cada número solto no CSS saiu de
   um `x`/`y` ou de um `transform` da prancheta.

   O que compõe a prancheta, e de onde vem cada parte:

     nome e número        texto, do deck.js
     ficha (rótulo/valor) texto, do deck.js — "a confirmar" sai marcado
     foto da fachada      foto da obra, em `foto`
     mapa do Brasil       mapa-brasil.js, gerado de assets/MAPA-BRASIL.svg;
                          o estado em `uf` vem preenchido, e uma linha liga
                          a foto a ele
     desenho do sistema   vetor, em `sistema` (ex.: assets/SISTEMA EXEMPLO.svg)
     desenhos do perfil   dois quadros, em `perfis`
     fachada em traço     vetor claro sobre a banda escura, em `fachada`
                          (ex.: assets/FACHADA-EXEMPLO.svg)

   Os desenhos são por obra. Onde um deles ainda não existe, o quadro fica
   no lugar com o nome do que falta, como na prancheta do designer — é o
   lembrete do que pedir antes da live, e a diagramação não muda.
   ======================================================================== */

(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  if (!L) throw new Error('ficha.js precisa vir depois de engine/layouts.js');

  var SVG = 'http://www.w3.org/2000/svg';

  function h(tag, props, filhos) {
    var node = document.createElement(tag);
    props = props || {};

    Object.keys(props).forEach(function (chave) {
      var valor = props[chave];
      if (valor === null || valor === undefined || valor === false) return;
      if (chave === 'class') node.className = valor;
      else if (chave === 'text') node.textContent = valor;
      else if (chave === 'anim') node.setAttribute('data-anim', valor === true ? '' : valor);
      else node.setAttribute(chave, valor);
    });

    (Array.isArray(filhos) ? filhos : [filhos]).forEach(function (filho) {
      if (filho) node.appendChild(filho);
    });

    return node;
  }

  function s(tag, attrs) {
    var node = document.createElementNS(SVG, tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
  }

  function doisDigitos(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /* Um quadro da prancheta: a imagem, se houver, ou o nome do que falta. */
  function quadro(classe, item, falta) {
    var caixa = h('div', { class: 'ficha__quadro ' + classe, anim: true });

    /* Um quadro aceita as duas coisas: um arquivo, em `src`, ou um desenho
       de desenhos.js, em `svg`. O vetor entra inline — herda a tinta da
       ficha pelo currentColor e sai vetorial no PDF, sem <img> para a
       exportação ter de esperar carregar. */
    var lib = global.DRAWINGS || {};
    var desenho = item && item.svg && typeof lib[item.svg] === 'function'
      ? lib[item.svg](item.alt, item.rotulo)
      : '';

    if (desenho) {
      caixa.classList.add('is-vetor');
      caixa.innerHTML = desenho;
    } else if (item && item.src) {
      caixa.appendChild(h('img', { src: item.src, alt: item.alt || '' }));
    } else {
      caixa.classList.add('is-vazio');
      caixa.appendChild(h('span', { class: 'ficha__falta', text: (item && item.falta) || falta }));
    }

    return caixa;
  }

  /* ---------------------------------------------------------------------
     Posições da prancheta
     --------------------------------------------------------------------- */

  /* O quadro do mapa e onde o vetor do Brasil fica dentro dele. O mapa é
     maior que o quadro — o Nordeste sai pela borda — e isso é da prancheta:
     o que importa é o Sul e o Sudeste, onde estão as obras. */
  var MAPA = { x: 1149.5, y: 99.2, w: 633.2, h: 688, vx: 1187.1, vy: 155.4 };

  /* A linha sai da borda direita da foto, nesta altura, e vai até o centro
     do estado. */
  var LINHA_ORIGEM = { x: 1343.9, y: 497.5 };

  function mapa(uf) {
    var dados = global.MAPA_BRASIL;
    var caixa = h('div', { class: 'ficha__mapa', anim: true });
    if (!dados) return caixa;

    var svg = s('svg', {
      viewBox: dados.viewBox,
      class: 'ficha__brasil',
      'aria-hidden': 'true',
      style: 'left:' + (MAPA.vx - MAPA.x) + 'px; top:' + (MAPA.vy - MAPA.y) + 'px'
    });

    Object.keys(dados.estados).forEach(function (sigla) {
      svg.appendChild(s('path', {
        d: dados.estados[sigla].d,
        class: sigla === uf ? 'is-obra' : ''
      }));
    });

    caixa.appendChild(svg);
    return caixa;
  }

  /* A linha fina que liga a foto ao estado. Fica num SVG do tamanho do
     palco, por cima de tudo, para poder atravessar a borda dos quadros. */
  function ligacao(uf) {
    var dados = global.MAPA_BRASIL;
    var estado = dados && dados.estados[uf];
    if (!estado) return null;

    var svg = s('svg', { class: 'ficha__ligacao', viewBox: '0 0 1920 1080', 'aria-hidden': 'true' });
    svg.appendChild(s('line', {
      x1: LINHA_ORIGEM.x,
      y1: LINHA_ORIGEM.y,
      x2: MAPA.vx + estado.c[0],
      y2: MAPA.vy + estado.c[1]
    }));
    return svg;
  }

  /* A banda escura do pé, com a subida em curva — é a do grafismo da marca
     (ver assets/elementos-tela.svg), no desenho exato da prancheta. */
  function banda() {
    var svg = s('svg', { class: 'ficha__banda', viewBox: '0 0 1920 1080', 'aria-hidden': 'true', preserveAspectRatio: 'none' });
    svg.appendChild(s('path', {
      d: 'M1920,854.5h-711.2c-28.5,0-56.5,7.9-80.9,22.7l-250.5,152.4c-28.7,17.4-61.6,26.6-95.1,26.6H-1.2v30.2h1921.2V854.5Z'
    }));
    return svg;
  }

  /* ---------------------------------------------------------------------
     O layout
     --------------------------------------------------------------------- */

  L.ficha = {
    transition: 'fade',
    tone: 'paper',
    render: function (d) {
      var caixa = h('div', { class: 'l-ficha' });

      caixa.appendChild(banda());
      caixa.appendChild(mapa(d.uf));

      /* Foto da fachada, por cima do mapa. */
      var foto = h('div', { class: 'ficha__foto', anim: true });
      if (d.foto) {
        foto.appendChild(h('img', {
          src: d.foto,
          alt: d.fotoAlt || '',
          style: d.focal ? 'object-position:' + d.focal : null
        }));
      } else {
        foto.classList.add('is-vazio');
        foto.appendChild(h('span', { class: 'ficha__falta', text: 'Foto da fachada' }));
      }
      caixa.appendChild(foto);

      /* Cabeça: número e nome. */
      caixa.appendChild(h('div', { class: 'ficha__cabeca', anim: 'slide' }, [
        h('span', { class: 'ficha__num', text: doisDigitos(d.num || 1) }),
        h('h2', { class: 'ficha__nome', text: d.title || '' })
      ]));

      /* As linhas da ficha. Na prancheta são cinco, a 71 px uma da outra;
         com mais linhas o passo encolhe para a última não encostar no
         quadro do sistema. */
      var linhas = d.rows || [];
      var passo = linhas.length > 1 ? Math.min(71.1, 300 / (linhas.length - 1)) : 71.1;
      var grade = h('div', { class: 'ficha__linhas', style: '--passo:' + passo + 'px' });

      linhas.forEach(function (linha) {
        var valor = String(linha[1]);
        var pendente = /^a (confirmar|definir)$/i.test(valor.trim());
        grade.appendChild(h('div', { class: 'ficha__linha', anim: 'slide' }, [
          h('span', { class: 'ficha__rotulo', text: linha[0] }),
          h('span', { class: 'ficha__valor' + (pendente ? ' is-pendente' : ''), text: valor })
        ]));
      });
      caixa.appendChild(grade);

      var perfis = d.perfis || [];

      /* Obra sem desenho do sistema: em vez de um quadro grande vazio ao
         lado dos perfis, os perfis mudam de lugar e ocupam o quadro do
         sistema. A prancheta fica mais curta, e não furada. É o caso de
         Maringá, onde o executivo da obra não chegou. */
      if (d.perfisNoSistema) {
        caixa.appendChild(quadro('ficha__perfil ficha__perfil--amplo--1', perfis[0], 'Desenho técnico\ndo perfil'));
        if (perfis[1]) {
          caixa.appendChild(quadro('ficha__perfil ficha__perfil--amplo--2', perfis[1], 'Desenho técnico\ndo perfil'));
        }
        return caixa;
      }

      /* Os desenhos: o sistema, à esquerda, e os dois perfis.

         Quadro vazio não entra. A prancheta do designer deixava o nome do
         desenho que falta como lembrete do que pedir antes da live, e isso
         valia enquanto faltava muita coisa; agora falta só o sistema da
         Leben, e um retângulo vazio do tamanho de um quarto da página lê
         como erro de montagem, não como pendência. A lista de pendências
         no cabeçalho do deck.js continua cobrando. */
      if (d.sistema) {
        caixa.appendChild(quadro('ficha__sistema', { src: d.sistema, alt: d.sistemaAlt }, 'Desenho do sistema'));
      }

      /* São dois quadros na prancheta, porque a Decathlon tem dois perfis
         na mesma fachada. Obra de um perfil só — a Leben — fica com um
         quadro ocupando a faixa inteira: melhor que um quadro cheio ao
         lado de um vazio, que leria como desenho faltando. */
      if (perfis.length === 1) {
        caixa.appendChild(quadro('ficha__perfil ficha__perfil--unico', perfis[0], 'Desenho técnico\ndo perfil'));
      } else {
        caixa.appendChild(quadro('ficha__perfil ficha__perfil--1', perfis[0], 'Desenho técnico\ndo perfil'));
        caixa.appendChild(quadro('ficha__perfil ficha__perfil--2', perfis[1], 'Desenho técnico\ndo perfil'));
      }

      /* O filete terracota que sai do pé dos perfis e encontra a fachada.
         Onde a elevação é um bloco ele é mais comprido, porque o bloco só
         cabe a partir de 1208,8 — ali a diagonal da banda já terminou. */
      caixa.appendChild(h('div', {
        class: 'ficha__filete' + (d.fachadaBloco ? ' ficha__filete--longo' : ''),
        'aria-hidden': 'true'
      }));

      /* A banda recebe a elevação da obra. A caixa da prancheta é uma
         fita de 5,45 : 1, do tamanho de uma fachada de loja; onde a
         elevação é um bloco — uma porta, um portão — `fachadaBloco`
         troca a caixa por uma mais alta, encostada na mesma margem
         direita. Sem isso o desenho entra contido na fita e encolhe
         até a altura dela. */
      if (d.fachada) {
        caixa.appendChild(h('img', {
          class: 'ficha__fachada' + (d.fachadaBloco ? ' ficha__fachada--bloco' : ''),
          src: d.fachada,
          alt: d.fachadaAlt || '',
          anim: true
        }));
      }

      var linhaMapa = ligacao(d.uf);
      if (linhaMapa) caixa.appendChild(linhaMapa);

      return caixa;
    }
  };

})(window);
