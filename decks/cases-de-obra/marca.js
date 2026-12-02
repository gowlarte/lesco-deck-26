/* ===========================================================================
   A INTRODUÇÃO DA MARCA — os slides que abrem a live, antes das obras

   Vestidos com os elementos das pranchetas da identidade de 2027
   (assets/SVG/Prancheta *.svg e assets/elementos-tela.svg):

     manifesto     a composição da Prancheta 26: chão grafite, as bandas
                   em traço à esquerda, a frase grande e a coluna de texto
     ponte         as quatro bandas cheias de elementos-tela.svg, uma por
                   frente que a Lesco liga — atravessam a tela de lado a lado
     linhas        as cinco linhas do portfólio, foto de borda a borda, cada
                   uma com a cor de uma família da paleta (Prancheta 38)
     inteligencia  o caminho do projeto à obra, com o desenho do sistema
                   em traço, na linguagem da ficha técnica

   O QUE NÃO ENTRA AQUI
   O logo e o símbolo das quatro barras curtas. Eles são a revelação do fim
   da live (ver revelacao.js e o cabeçalho de identidade.css). As bandas
   longas são o GRAFISMO, outro elemento, e esse pode — MOTION.md §4. Pelo
   mesmo motivo a frase "Arquitetura feita para o amanhã", que fecha o
   manifesto da prancheta, não aparece no manifesto daqui: ela é a tagline
   do último slide.

   As medidas são as das pranchetas, no palco de 1920 × 1080.
   ======================================================================== */

(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  if (!L) throw new Error('marca.js precisa vir depois de engine/layouts.js');

  var NS = 'http://www.w3.org/2000/svg';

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

  /* Um SVG do tamanho do palco com os caminhos dados. */
  function palco(classe, caminhos) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', classe);
    svg.setAttribute('viewBox', '0 0 1920 1080');
    svg.setAttribute('aria-hidden', 'true');

    caminhos.forEach(function (c, i) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', c.d);
      if (c.classe) p.setAttribute('class', c.classe);
      p.setAttribute('style', '--i:' + i);
      svg.appendChild(p);
    });

    return svg;
  }

  function doisDigitos(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /* ---------------------------------------------------------------------
     As bandas

     As quatro de elementos-tela.svg, cheias, na posição exata da prancheta.
     De cima para baixo: verde-pálido, terracota, areia e azul. São as mesmas
     quatro barras do símbolo, desenhadas longas — por isso cada uma tem uma
     parte grossa e uma fina, e a passagem é em curva.
     --------------------------------------------------------------------- */

  var BANDAS = [
    { classe: 'banda banda--verde', d: 'M1860.6,178.5h-705c-.4.1-1.2.3-1.7.4l-268.8,163.5c-27.5,16.8-59.1,25.6-91.3,25.6H62c-2,0-3.6,1.6-3.6,3.6v21.1c0,2,1.6,3.7,3.6,3.7h1798.6c2,0,3.6-1.7,3.6-3.7v-210.6C1864.2,180.1,1862.6,178.5,1860.6,178.5Z' },
    { classe: 'banda banda--terra', d: 'M62,656.4h887.5c.5,0,.9,0,1.3-.2l187.7-73.6c81.7-32,168.6-48.4,256.3-48.4h467.6c2,0,3.6-1.6,3.6-3.6v-21.1c0-2-1.6-3.6-3.6-3.6H62c-2,0-3.6,1.6-3.6,3.6v143.3C58.4,654.8,60,656.4,62,656.4Z' },
    { classe: 'banda banda--areia', d: 'M60.2,734.1h1798.6c2,0,3.6,1.6,3.6,3.6v86.6c0,2-1.6,3.6-3.6,3.6h-641.2c-.3,0-.8-.3-1.1-.4h0c-40.8-41-96.2-64-153.9-64H60.2c-2,0-3.6-1.6-3.6-3.6v-22.2C56.6,735.7,58.2,734.1,60.2,734.1Z' },
    { classe: 'banda banda--azul',  d: 'M58.4,871.2h1802.2c2,0,3.6,1.6,3.6,3.6v22.2c0,1.9-1.7,3.6-3.7,3.6H58.4c-2,0-3.6-1.7-3.6-3.7v-22.1C54.8,872.8,56.4,871.2,58.4,871.2Z' }
  ];

  /* As mesmas bandas em traço, como a Prancheta 26 as corta: entram pela
     esquerda e param no meio da tela, onde começa a frase. */
  var TRACOS = [
    { d: 'M-192.57,763.13h1001.65c2.27,0,4.12,1.84,4.12,4.12v98.63c0,2.28-1.85,4.12-4.12,4.12h-235.1c-.38-.16-.89-.37-1.27-.53h0c-46.44-46.63-109.55-72.85-175.36-72.85H-192.57c-2.28,0-4.12-1.84-4.12-4.11v-25.26C-196.69,764.97-194.85,763.13-192.57,763.13Z' },
    { d: 'M-194.67,919.25h1005.84c2.28,0,4.13,1.85,4.12,4.13l-.11,25.24c0,2.270-1.85,4.1-4.12,4.1H-194.59c-2.28,0-4.12-1.84-4.12-4.11l-.08-25.23C-198.79,921.1-196.95,919.25-194.67,919.25Z' },
    { d: 'M-190.54,674.63h459.09c.52,0,1.02-.1,1.5-.29l213.82-83.78c93.02-36.45,192.05-55.16,291.960-55.16h37.37c2.27,0,4.11-1.84,4.11-4.12v-24.06c0-2.28-1.84-4.12-4.11-4.12H-190.54c-2.28,0-4.12,1.84-4.12,4.12v163.29C-194.66,672.78-192.82,674.63-190.54,674.63Z' },
    { d: 'M811.14,130.16h-307.78c-.55.15-1.38.38-1.920.54l-303.43,184.51c-33.19,20.18-71.29,30.86-110.13,30.86H-190.51c-2.28,0-4.12,1.84-4.12,4.12v24.06c0,2.28,1.84,4.12,4.12,4.12h1001.65c2.27,0,4.12-1.84,4.12-4.12v-239.97C815.26,132,813.41,130.16,811.14,130.16Z' }
  ];

  /* ---------------------------------------------------------------------
     manifesto · Prancheta 26
     --------------------------------------------------------------------- */

  L.manifesto = {
    transition: 'fade',
    tone: 'ink',
    render: function (s) {
      var coluna = h('div', { class: 'manifesto__texto', anim: true });

      (s.paragrafos || []).forEach(function (p) {
        coluna.appendChild(h('p', { text: p }));
      });

      return h('div', { class: 'l-manifesto' }, [
        palco('manifesto__tracos', TRACOS),
        h('div', { class: 'manifesto__rotulo', text: s.eyebrow || '', anim: 'slide' }),
        h('h2', { class: 'manifesto__frase', text: s.title || '', anim: 'mask' }),
        coluna
      ]);
    }
  };

  /* ---------------------------------------------------------------------
     ponte · as quatro bandas de elementos-tela.svg

     Cada banda é uma frente que a obra precisa juntar, e o rótulo mora na
     parte grossa dela — é onde a prancheta deixou área chapada para isso.
     A quarta é fina demais para texto: o rótulo dela vai logo abaixo.
     --------------------------------------------------------------------- */

  /* Onde cada rótulo cabe, na parte grossa da sua banda. */
  var LUGARES = [
    { x: 1196, y: 214, classe: 'ponte__rotulo--verde' },
    { x: 104,  y: 540, classe: 'ponte__rotulo--terra' },
    { x: 1256, y: 750, classe: 'ponte__rotulo--areia' },
    { x: 60,   y: 924, classe: 'ponte__rotulo--azul' }
  ];

  L.ponte = {
    transition: 'fade',
    tone: 'ink',
    render: function (s) {
      var caixa = h('div', { class: 'l-ponte' }, [
        palco('ponte__bandas', BANDAS),
        h('div', { class: 'ponte__cabeca' }, [
          h('div', { class: 'ponte__eyebrow', text: s.eyebrow || '', anim: 'slide' }),
          h('h2', { class: 'ponte__titulo', text: s.title || '', anim: 'mask' }),
          s.sub ? h('p', { class: 'ponte__sub', text: s.sub, anim: true }) : null
        ])
      ]);

      (s.frentes || []).slice(0, 4).forEach(function (f, i) {
        var lugar = LUGARES[i];
        caixa.appendChild(h('div', {
          class: 'ponte__rotulo ' + lugar.classe,
          style: 'left:' + lugar.x + 'px; top:' + lugar.y + 'px; --i:' + i
        }, [
          h('span', { class: 'ponte__nome', text: f.nome }),
          f.texto ? h('span', { class: 'ponte__apoio', text: f.texto }) : null
        ]));
      });

      return caixa;
    }
  };

  /* ---------------------------------------------------------------------
     linhas · as cinco linhas do portfólio
     --------------------------------------------------------------------- */

  /* Uma família da paleta por linha, na ordem da Prancheta 38. */
  var CORES = ['#ba7154', '#96a595', '#728ea0', '#ba9e7b', '#4b534b'];

  L.linhas = {
    transition: 'stagger',
    tone: 'paper',
    render: function (s) {
      var grade = h('div', { class: 'linhas__grade' });

      (s.items || []).forEach(function (item, i) {
        grade.appendChild(h('div', {
          class: 'linhas__item',
          anim: 'slide',
          style: '--cor:' + (item.cor || CORES[i % CORES.length])
        }, [
          h('div', { class: 'linhas__foto' }, [
            h('img', {
              src: item.src,
              alt: item.alt || '',
              style: item.focal ? 'object-position:' + item.focal : null
            })
          ]),
          h('div', { class: 'linhas__num', text: doisDigitos(i + 1) }),
          h('div', { class: 'linhas__nome', text: item.nome }),
          item.texto ? h('div', { class: 'linhas__texto', text: item.texto }) : null
        ]));
      });

      return h('div', { class: 'l-linhas' }, [
        h('div', { class: 'linhas__cabeca' }, [
          h('div', { class: 'linhas__eyebrow', text: s.eyebrow || '', anim: 'slide' }),
          h('h2', { class: 'linhas__titulo', text: s.title || '', anim: 'mask' })
        ]),
        s.sub ? h('p', { class: 'linhas__sub', text: s.sub, anim: true }) : null,
        grade
      ]);
    }
  };

  /* ---------------------------------------------------------------------
     inteligencia · do projeto à obra

     A linguagem é a da ficha técnica: chão verde-claro, quadro em filete,
     desenho em traço e o filete terracota ligando as etapas.
     --------------------------------------------------------------------- */

  L.inteligencia = {
    transition: 'fade',
    tone: 'paper',
    render: function (s) {
      var etapas = h('div', { class: 'intel__etapas' });

      (s.etapas || []).forEach(function (e, i) {
        etapas.appendChild(h('div', { class: 'intel__etapa', anim: 'slide' }, [
          h('span', { class: 'intel__ponto', 'aria-hidden': 'true' }),
          h('div', { class: 'intel__num', text: doisDigitos(i + 1) }),
          h('div', { class: 'intel__nome', text: e.nome }),
          h('div', { class: 'intel__texto', text: e.texto || '' })
        ]));
      });

      var desenho = h('figure', { class: 'intel__desenho', anim: true }, [
        s.desenho ? h('img', { src: s.desenho, alt: s.desenhoAlt || '' }) : null,
        s.legenda ? h('figcaption', { text: s.legenda }) : null
      ]);

      return h('div', { class: 'l-intel' }, [
        h('div', { class: 'intel__cabeca' }, [
          h('div', { class: 'intel__eyebrow', text: s.eyebrow || '', anim: 'slide' }),
          h('h2', { class: 'intel__titulo', text: s.title || '', anim: 'mask' }),
          s.sub ? h('p', { class: 'intel__sub', text: s.sub, anim: true }) : null
        ]),
        desenho,
        h('div', { class: 'intel__filete', 'aria-hidden': 'true' }),
        etapas
      ]);
    }
  };

})(window);
