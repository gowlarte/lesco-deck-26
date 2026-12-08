/* ===========================================================================
   TRÍPTICO — três telas em pé dividindo o slide

   Um fundo feito de três painéis verticais, lado a lado, cada um com o seu
   filme. Serve para quando o material veio do drone em formato de celular:
   em vez de cortar uma faixa deitada de cada um e jogar fora dois terços da
   imagem, o slide se divide e cada filme fica em pé, como foi gravado.

   A conta é bonita por acaso: um terço de 1920 × 1080 dá 640 × 1080, e a
   proporção disso (0,593) é quase a do vídeo do drone, 720 × 1280 (0,563).
   O arquivo entra REDUZIDO a 0,889 e perde 58 px de altura no corte — ou
   seja, nada. É o oposto do que acontece quando o mesmo arquivo vira fundo
   deitado, onde ele sobe 2,7 ×.

   No deck.js:

       {
         layout: 'triptico',
         eyebrow: '…',
         title: '…',
         media: [
           { video: 'video/a.mp4', poster: 'img/a.webp', alt: '…' },
           { video: 'video/b.mp4', poster: 'img/b.webp', alt: '…' },
           { video: 'video/c.mp4', poster: 'img/c.webp', alt: '…' }
         ]
       }

   São três painéis, mas o layout não insiste nisso: com dois ou quatro a
   grade se ajusta sozinha. Cada painel aceita filme (`video`) ou foto
   (`src`) — e `poster` não é opcional no filme, porque é ele que aparece na
   exportação em PDF, onde nada toca.

   O véu e a legenda são os do layout `photo`, como em panorama.js: o mesmo
   gradiente e o mesmo canto, para que a tira de texto do pé seja sempre a
   mesma coisa, venha de onde vier o fundo.
   ======================================================================== */

(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  if (!L) throw new Error('triptico.js precisa vir depois de engine/layouts.js');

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

  /* Um painel. Filme é fundo, não peça de vídeo: mudo, em laço, sem
     controles. Quem dá play e pause é a navegação (ver syncVideos, em
     engine/deck.js) — assim os três começam juntos quando o slide entra e
     param quando ele sai. */
  function painel(item) {
    /* O escalonamento vem de graça: engine/deck.js numera os [data-anim]
       na ordem do documento em `--i`, e os três painéis entram um atrás do
       outro, da esquerda para a direita. */
    var caixa = h('div', { class: 'triptico__tela', anim: 'slide' });

    if (item.video) {
      var filme = h('video', {
        src: item.video,
        poster: item.poster || null,
        loop: true,
        playsinline: true,
        preload: 'auto',
        'aria-label': item.alt || '',
        style: item.focal ? '--focal:' + item.focal : null
      });

      /* Num elemento criado por script o atributo `muted` diz só como o
         filme COMEÇA; quem manda depois é a propriedade. Sem estas duas
         linhas o navegador não deixa tocar sozinho. */
      filme.defaultMuted = true;
      filme.muted = true;

      caixa.appendChild(filme);
    } else if (item.src) {
      caixa.appendChild(h('img', {
        src: item.src,
        alt: item.alt || '',
        style: item.focal ? '--focal:' + item.focal : null
      }));
    }

    return caixa;
  }

  L.triptico = {
    transition: 'mask',
    tone: 'ink',
    render: function (s) {
      var caixa = h('div', { class: 'l-triptico' });
      var telas = lista(s.media);

      var grade = h('div', {
        class: 'triptico__grade',
        style: '--telas:' + (telas.length || 1)
      });

      telas.forEach(function (item) {
        grade.appendChild(painel(item));
      });

      caixa.appendChild(grade);

      if (s.title || s.eyebrow) {
        caixa.appendChild(h('div', { class: 'triptico__scrim' }));
        caixa.appendChild(h('div', { class: 'triptico__caption' }, [
          s.eyebrow ? h('div', { class: 'eyebrow', text: s.eyebrow, anim: true }) : null,
          s.title ? h('h2', { class: 'title title--md', html: s.title, anim: 'mask' }) : null
        ]));
      }

      return caixa;
    }
  };

})(window);
