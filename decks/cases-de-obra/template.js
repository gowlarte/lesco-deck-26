/* ===========================================================================
   OS TRÊS SLIDES DO TEMPLATE DA LIVE TÉCNICA

   Vêm das pranchetas que o design entregou em
   COMUNICAÇÕES/03 - IDV E LOGOTIPO/ASSETS/SLIDES, e substituem os layouts
   genéricos do motor nos lugares onde a live tem forma própria:

     capa       a abertura — Prancheta 41
     sumario    a lista dos projetos, em terracota — Prancheta 41 cópia
     abertura   a capa de cada projeto, sobre foto — Prancheta 53

   As medidas aqui são as do arquivo do designer, no palco de 1920 × 1080:
   onde há um número solto no CSS, ele saiu de um `transform` ou de um
   `x`/`y` da prancheta, e não de um ajuste a olho. Por isso o CSS fala em
   pixels e não em porcentagem — o palco tem tamanho fixo e é escalado
   inteiro (ver engine/stage.css).

   ---------------------------------------------------------------------------
   O QUE É ARTE E O QUE É CONTEÚDO

   A capa tem um desenho grande: grade pontilhada, quatro wireframes
   isométricos e os campos claros com os rótulos. Isso não muda de uma live
   para outra, e veio rasterizado da prancheta para `img/marca/capa-arte.webp`
   — tentar redesenhá-lo em HTML seria copiar 438 linhas de vetor à mão.

   O que muda fica no deck.js: o título da live, a lista de projetos, o nome
   e a ficha de cada obra.

   ---------------------------------------------------------------------------
   O SÍMBOLO E O LOGOTIPO

   O símbolo — as quatro barras — aparece desde a capa, como o designer
   desenhou: na arte da capa e no canto das aberturas de projeto. O logotipo
   completo (símbolo + LESCO + ®) é outra coisa, e esse só aparece na
   revelação, no fim da apresentação. Ver revelacao.js.
   ======================================================================== */

(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  if (!L) throw new Error('template.js precisa vir depois de engine/layouts.js');

  function h(tag, props, filhos) {
    var node = document.createElement(tag);
    props = props || {};

    Object.keys(props).forEach(function (chave) {
      var valor = props[chave];
      if (valor === null || valor === undefined || valor === false) return;
      if (chave === 'class') node.className = valor;
      else if (chave === 'text') node.textContent = valor;
      else if (chave === 'html') node.innerHTML = quebras(valor);
      else if (chave === 'anim') node.setAttribute('data-anim', valor === true ? '' : valor);
      else node.setAttribute(chave, valor);
    });

    (Array.isArray(filhos) ? filhos : [filhos]).forEach(function (filho) {
      if (filho) node.appendChild(filho);
    });

    return node;
  }

  function quebras(valor) {
    return String(valor)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>');
  }

  function lista(valor) {
    if (!valor) return [];
    return Array.isArray(valor) ? valor : [valor];
  }

  function doisDigitos(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /* O símbolo das quatro barras, em linha, para o canto das aberturas. Vem
     do mesmo vetor da marca; é só a parte esquerda do lockup. */
  function simbolo(cor) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'simbolo');
    svg.setAttribute('viewBox', '1714 123 45 49');
    svg.setAttribute('aria-hidden', 'true');

    var caminhos = [
      'M1714.45,161.01h44.19c.13,0,.24.11.24.24v5.8c0,.13-.11.24-.24.24h-13.83s-.05-.02-.08-.03h0c-2.73-2.74-6.44-4.28-10.31-4.28h-19.98c-.13,0-.24-.11-.24-.24v-1.49c0-.13.11-.24.24-.24Z',
      'M1714.32,170.19h44.44c.13,0,.24.11.24.24v1.48c0,.13-.12.24-.25.24h-44.43c-.13,0-.24-.11-.24-.24v-1.48c0-.13.1-.24.24-.24Z',
      'M1714.56,155.8h12.29s.06,0,.09-.02l12.57-4.93c5.47-2.14,11.29-3.24,17.17-3.24h2.2c.13,0,.24-.11.24-.24v-1.42c0-.13-.11-.24-.24-.24h-44.32c-.13,0-.24.11-.24.24v9.6c0,.13.11.24.24.24Z',
      'M1758.76,123.79h-18.1s-.08.02-.11.03l-16.42,9.99c-2.88,1.75-6.19,2.68-9.56,2.68h0c-.13,0-.24.11-.24.24v1.42c0,.13.11.24.24.24h44.19c.13,0,.24-.11.24-.24v-14.11c0-.13-.11-.24-.24-.24Z'
    ];

    caminhos.forEach(function (d) {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', cor || '#bfc8be');
      svg.appendChild(p);
    });

    return svg;
  }

  /* ---------------------------------------------------------------------
     Capa
     --------------------------------------------------------------------- */

  L.capa = {
    transition: 'fade',
    tone: 'ink',
    render: function (s) {
      return h('div', { class: 'l-capa' }, [
        h('img', {
          class: 'capa__arte',
          src: s.arte || 'img/marca/capa-arte.webp',
          alt: s.alt || ''
        }),

        h('div', { class: 'capa__cabeca' }, [
          /* O olho da live: anel branco, miolo vermelho. É o único vermelho
             da apresentação inteira e quer dizer uma coisa só — está no ar. */
          h('span', { class: 'capa__olho', 'aria-hidden': 'true' }),
          h('h1', { class: 'capa__titulo', html: s.title || 'Live\ntécnica' })
        ]),

        s.footer ? h('div', { class: 'capa__rodape', html: s.footer, anim: true }) : null
      ]);
    }
  };

  /* ---------------------------------------------------------------------
     Sumário
     --------------------------------------------------------------------- */

  L.sumario = {
    transition: 'fade',
    tone: 'ink',
    render: function (s) {
      var caixa = h('div', { class: 'l-sumario' });
      var grade = h('div', { class: 'sumario__grade' });

      lista(s.items).forEach(function (item, i) {
        grade.appendChild(h('div', { class: 'sumario__linha', anim: 'slide' }, [
          h('span', { class: 'sumario__num', text: doisDigitos(i + 1) }),
          h('span', { class: 'sumario__nome', text: item.name }),
          h('span', { class: 'sumario__apoio', text: item.apoio || '' })
        ]));
      });

      caixa.appendChild(grade);
      return caixa;
    }
  };

  /* ---------------------------------------------------------------------
     Abertura de projeto
     --------------------------------------------------------------------- */

  L.abertura = {
    transition: 'mask',
    tone: 'ink',
    render: function (s) {
      var caixa = h('div', { class: 'l-abertura' });

      caixa.appendChild(h('img', {
        class: 'abertura__foto',
        src: s.src,
        alt: s.alt || '',
        style: s.focal ? '--focal:' + s.focal : null
      }));

      /* O véu é o campo sage em multiply da prancheta: ele não escurece a
         foto, ele a puxa para dentro da paleta. Tudo o que vem depois dele
         fica por cima. */
      caixa.appendChild(h('div', { class: 'abertura__veu' }));

      caixa.appendChild(h('div', { class: 'abertura__num', text: doisDigitos(s.num || 1) }));
      caixa.appendChild(simbolo('#bfc8be'));

      caixa.appendChild(h('div', { class: 'abertura__pe' }, [
        h('div', { class: 'abertura__linha' }, [
          h('h2', { class: 'abertura__nome', text: s.title || '' }),
          s.local ? h('span', { class: 'abertura__ponto', 'aria-hidden': 'true' }) : null,
          s.local ? h('span', { class: 'abertura__local', text: s.local }) : null
        ]),
        s.ficha ? h('div', { class: 'abertura__ficha' }, [
          h('span', { text: s.ficha })
        ]) : null
      ]));

      return caixa;
    }
  };

})(window);
