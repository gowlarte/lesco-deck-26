/* ===========================================================================
   O SLIDESHOW QUE ANDA SOZINHO

   Mais um layout só desta apresentação, ao lado do `panorama`, do `camadas`
   e da `ficha`. Entra em window.DeckLayouts e o motor não sabe a diferença —
   por isso este arquivo é carregado DEPOIS de engine/layouts.js e ANTES de
   deck.js.

     slideshow   fotos sangradas que se trocam sozinhas, com a mesma
                 legenda e o mesmo véu do layout `photo`

   POR QUE ELE É CASCA DO `photo`, E NÃO UM LAYOUT NOVO DE VERDADE
   Quem olha não deve perceber que trocou de layout: é o mesmo slide de foto
   que fecha os outros capítulos, só que respirando. Então o DOM reaproveita
   as classes do motor — `.l-photo`, `.frame--bleed`, `.l-photo__scrim`,
   `.l-photo__caption`. Tudo o que é aparência já está resolvido lá, e o véu
   do rodapé vem do `--veu-pe` da identidade sem uma linha a mais.

   POR QUE NÃO TEM setInterval
   Um temporizador em JavaScript precisaria saber quando o slide entra e
   quando sai, para não ficar girando atrás de 44 slides nem chegar fora de
   hora. O motor não oferece esse gancho: ele só põe e tira a classe
   `.is-current` no slide.

   Então quem conta o tempo é o CSS. A animação só existe sob `.is-current`,
   o que resolve as três coisas de uma vez:

     · fora do slide atual não roda nada, nem trabalho de composição;
     · ao voltar para o slide a animação recomeça do zero, e a sequência
       abre sempre na mesma foto — numa live isso importa, porque a fala
       ensaiada é a da primeira imagem;
     · na exportação em PDF ninguém tem `.is-current`, então sai a foto 1
       parada e o PDF continua com uma página por slide.

   AS PARADAS DA ANIMAÇÃO
   Todas as fotos usam a MESMA animação, defasadas por `animation-delay`
   negativo — a de índice i começa i/N de volta no tempo. Cada uma fica
   visível 1/N do ciclo e some em `FUSAO`% dele, bem na hora em que a
   seguinte está terminando de aparecer. Por isso a troca é cruzada e nunca
   passa pelo preto.

   As paradas dependem de quantas fotos são, e porcentagem de keyframe não
   aceita variável CSS. Então a regra é escrita aqui, uma vez por N, numa
   folha injetada no <head>. Com cinco fotos é um @keyframes só.
   =========================================================================== */

(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  if (!L) return;

  /* Segundos por foto. 3,6 é o tempo de uma frase falada: dá para olhar a
     imagem e voltar para quem está falando sem perder nenhuma das duas. */
  var TEMPO_PADRAO = 3.6;

  /* Quanto do ciclo inteiro dura o cruzamento, em por cento. Com cinco fotos
     cada uma ocupa 20%, então 4% são pouco menos de um quinto da passagem —
     troca que se percebe, e não um piscar. */
  var FUSAO = 4;

  var feitas = {};

  /* O motor abre a apresentação em ?export para imprimir. */
  function exportando() {
    return /[?&]export\b/.test(global.location.search);
  }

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

  /* Uma folha por quantidade de fotos, criada na primeira vez que ela
     aparece. Dois slideshows de cinco fotos dividem o mesmo @keyframes. */
  function garanteAnimacao(n) {
    if (n < 2 || feitas[n]) return;
    feitas[n] = true;

    var visivel = 100 / n;              /* fatia de cada foto, em % do ciclo */
    var fim = (visivel - FUSAO).toFixed(3);
    var inicioDaVolta = (100 - FUSAO).toFixed(3);

    var css =
      '@keyframes slideshow-' + n + ' {' +
      '  0%, ' + fim + '% { opacity: 1; }' +
      '  ' + visivel.toFixed(3) + '%, ' + inicioDaVolta + '% { opacity: 0; }' +
      '  100% { opacity: 1; }' +
      '}' +
      /* O seletor precisa ser mais forte que o do motor, que anima TODA
         foto de slide atual (`.slide.is-current .frame img`, em
         engine/transitions.css) e com o atalho `animation:`, que zera o
         resto. Cinco classes contra três classes e um elemento. */
      '.slide.is-current .l-photo.l-slideshow[data-fotos="' + n + '"] .l-slideshow__foto {' +
      '  animation-name: slideshow-' + n + ', imgSettle;' +
      '}';

    var folha = document.createElement('style');
    folha.setAttribute('data-slideshow', String(n));
    folha.appendChild(document.createTextNode(css));
    document.head.appendChild(folha);
  }

  L.slideshow = {
    /* Os mesmos do `photo`: a entrada é a máscara e o chão é escuro, senão
       o slide se anunciaria como outra coisa. */
    transition: 'mask',
    tone: 'ink',

    render: function (s) {
      var fotos = (s.fotos || []).filter(Boolean);

      /* No PDF sai a primeira foto e só ela — as outras quatro ficariam
         empilhadas e invisíveis atrás, mas o `shrinkForExport()` do motor
         converte TODA <img> do slide para JPEG, então elas entrariam no
         arquivo sem nunca aparecer. Quatro fotos de obra a mais são mais
         de um mega num PDF que já é grande. */
      if (exportando()) fotos = fotos.slice(0, 1);

      var n = fotos.length;
      var tempo = Number(s.tempo) || TEMPO_PADRAO;

      garanteAnimacao(n);

      var palco = h('div', { class: 'frame frame--bleed l-slideshow__palco' });

      fotos.forEach(function (foto, i) {
        /* O atraso negativo é o que escalona as fotos dentro de um ciclo só.
           A primeira entra com 0 e, como também é a única com opacidade 1 no
           estado parado, é ela que aparece no PDF e antes de a animação
           começar. */
        /* Duas animações por foto, casadas pelo índice: a troca, infinita,
           e o `imgSettle` do motor, que entra uma vez só e dá o assentar
           de escala que as outras fotos do deck têm. Vai no `style` porque
           a duração e o atraso mudam de foto para foto — e inline ganha de
           qualquer folha, inclusive da do motor.

           O atraso é `-(n - i)` passos, e não `-i`. Atraso negativo ADIANTA
           a animação, então `-i` põe a foto i à frente no ciclo e a
           sequência roda de trás para diante: a segunda foto a aparecer
           seria a última da lista. Contando para trás a partir do ciclo
           inteiro, a foto i fica visível de i·tempo a (i+1)·tempo, que é a
           ordem em que elas estão escritas no deck.js. */
        var estilo = 'animation-duration:' + (tempo * n).toFixed(2) + 's, 1400ms;' +
                     'animation-delay:' + (-(tempo * (n - i))).toFixed(2) + 's, 0ms;' +
                     (foto.focal ? '--focal:' + foto.focal + ';' : '');

        palco.appendChild(h('img', {
          class: 'l-slideshow__foto' + (i === 0 ? ' is-primeira' : ''),
          src: foto.src,
          alt: foto.alt || '',
          style: estilo,
          /* Sem `data-anim`: a cascata de entrada do slide numera o que
             anima, e cinco fotos empilhadas empurrariam o índice da legenda
             sem nunca aparecerem uma de cada vez. */
          decoding: 'async'
        }));
      });

      var box = h('div', {
        class: 'l-photo l-slideshow',
        'data-fotos': String(n)
      }, [palco]);

      if (s.title || s.eyebrow) {
        box.appendChild(h('div', { class: 'l-photo__scrim' }));
        box.appendChild(h('div', { class: 'l-photo__caption' }, [
          s.eyebrow ? h('p', { class: 'eyebrow', text: s.eyebrow, anim: true }) : null,
          s.title ? h('h2', { class: 'title title--md', html: s.title, anim: 'mask' }) : null
        ]));
      }

      return box;
    }
  };

})(window);
