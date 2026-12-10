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

   ---------------------------------------------------------------------------
   DUAS TROCAS, E POR QUE O CRUZAMENTO PRECISOU SER REFEITO

   `fusao` escolhe a troca, em segundos:

     fusao: 0    CORTE SECO. A foto some e a outra já está lá, como num GIF.
                 É o que serve quando as imagens são a MESMA vista e só o
                 assunto muda de lugar — no muxarabi de Curitiba o que tem
                 que se mexer é o painel, e qualquer borrão come justamente
                 a leitura do movimento.

     fusao > 0   CRUZAMENTO. Uma entra por cima da outra. Serve quando as
                 fotos são cenas diferentes, como o fecho do Biotique: ali
                 o corte seco pularia de sala em sala.

   A PRIMEIRA VERSÃO DO CRUZAMENTO TINHA UM DEFEITO, e vale deixar escrito
   porque não é óbvio: as fotos ficam EMPILHADAS, e opacidade empilhada não
   soma. Fazendo uma ir de 1 a 0 enquanto a outra vai de 0 a 1, no meio do
   caminho as duas estão em 0,5 — e a cobertura total é

       0,5 + 0,5 · (1 − 0,5) = 0,75

   ou seja, um quarto do fundo (`--ink-900`) atravessa. O olho lê isso como
   um piscar escuro entre uma foto e outra. Medido no pior instante: 0,757.

   A CORREÇÃO é nunca baixar a opacidade de quem está embaixo. Cada foto
   entra por cima da anterior, que continua inteira até ficar totalmente
   coberta; só então se apaga, já escondida, sem ninguém ver. A cobertura
   fica em 1 o tempo todo.

   Isso resolve as trocas 1→2, 2→3, 3→4 … mas não a volta, da última para a
   primeira: a primeira está no FUNDO da pilha, e aparecer por baixo de uma
   foto opaca não aparece. Então a pilha ganha uma foto a mais no topo,
   cópia da primeira, que é quem cruza na virada. Quando o ciclo reinicia, a
   cópia se apaga e embaixo está a mesma imagem — a troca existe no DOM e
   não na tela. É por isso que um slideshow de cinco fotos monta seis <img>.
   ---------------------------------------------------------------------------

   AS PARADAS DA ANIMAÇÃO
   Todas as fotos usam a MESMA animação, defasadas por `animation-delay`
   negativo. As porcentagens de keyframe dependem de quantas fotos são e de
   quanto dura o cruzamento, e porcentagem não aceita variável CSS — então a
   regra é escrita aqui, uma vez por combinação, numa folha injetada no
   <head>. Dois slideshows iguais dividem o mesmo @keyframes.
   =========================================================================== */

(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  if (!L) return;

  /* Segundos por foto. 3,6 é o tempo de uma frase falada: dá para olhar a
     imagem e voltar para quem está falando sem perder nenhuma das duas. */
  var TEMPO_PADRAO = 3.6;

  /* Segundos de cruzamento, quando o slide não diz outra coisa. 0,25 é
     passagem que se percebe sem virar efeito. */
  var FUSAO_PADRAO = 0.25;

  /* Um fio de porcentagem, para apagar a foto logo depois de ela ficar
     coberta. Sem ele o keyframe teria duas paradas no mesmo ponto. */
  var FIO = 0.001;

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

  /* A chave identifica a combinação (quantas fotos, que cruzamento) e vira
     tanto o nome do @keyframes quanto o `data-ciclo` do slide. */
  function chaveDe(n, fusaoPct) {
    return n + '-' + Math.round(fusaoPct * 1000);
  }

  function garanteAnimacao(n, fusaoPct) {
    var chave = chaveDe(n, fusaoPct);
    if (n < 2 || feitas[chave]) return chave;
    feitas[chave] = true;

    var janela = 100 / n;               /* fatia de cada foto, em % do ciclo */
    var paradas;

    if (fusaoPct <= 0) {
      /* CORTE SECO. Cada foto fica inteira na sua fatia e some na hora. */
      paradas =
        '  0%, ' + (janela - FIO).toFixed(3) + '% { opacity: 1; }' +
        '  ' + janela.toFixed(3) + '%, 100% { opacity: 0; }';
    } else {
      /* CRUZAMENTO. Entra por cima da anterior (0 → 1), fica inteira pela
         sua fatia toda, e só então se apaga — já coberta pela seguinte. */
      paradas =
        '  0% { opacity: 0; }' +
        '  ' + fusaoPct.toFixed(3) + '%, ' + (fusaoPct + janela).toFixed(3) + '% { opacity: 1; }' +
        '  ' + (fusaoPct + janela + FIO).toFixed(3) + '%, 100% { opacity: 0; }';
    }

    var css =
      '@keyframes slideshow-' + chave + ' {' + paradas + '}' +
      /* O seletor precisa ser mais forte que o do motor, que anima TODA
         foto de slide atual (`.slide.is-current .frame img`, em
         engine/transitions.css) e com o atalho `animation:`, que zera o
         resto. Cinco classes contra três classes e um elemento. */
      '.slide.is-current .l-photo.l-slideshow[data-ciclo="' + chave + '"] .l-slideshow__foto {' +
      '  animation-name: slideshow-' + chave + ', imgSettle;' +
      '}';

    var folha = document.createElement('style');
    folha.setAttribute('data-slideshow', chave);
    folha.appendChild(document.createTextNode(css));
    document.head.appendChild(folha);

    return chave;
  }

  L.slideshow = {
    /* Os mesmos do `photo`: a entrada é a máscara e o chão é escuro, senão
       o slide se anunciaria como outra coisa. */
    transition: 'mask',
    tone: 'ink',

    render: function (s) {
      var fotos = (s.fotos || []).filter(Boolean);

      /* No PDF sai a primeira foto e só ela — as outras ficariam empilhadas
         e invisíveis atrás, mas o `shrinkForExport()` do motor converte
         TODA <img> do slide para JPEG, então elas entrariam no arquivo sem
         nunca aparecer. Quatro fotos de obra a mais são mais de um mega num
         PDF que já é grande. */
      if (exportando()) fotos = fotos.slice(0, 1);

      var n = fotos.length;
      var tempo = Number(s.tempo) || TEMPO_PADRAO;
      var ciclo = tempo * n;

      /* `fusao: 0` é corte seco e precisa sobreviver ao `||`. */
      var fusao = (s.fusao === undefined || s.fusao === null)
        ? FUSAO_PADRAO
        : Math.max(0, Number(s.fusao) || 0);
      /* O cruzamento não pode comer a fatia inteira de uma foto. */
      fusao = Math.min(fusao, tempo * 0.6);
      var fusaoPct = ciclo > 0 ? (fusao / ciclo) * 100 : 0;

      var chave = garanteAnimacao(n, fusaoPct);

      /* A pilha, de baixo para cima: as n fotos e, quando há cruzamento, uma
         cópia da primeira no topo, que é quem cruza na virada do ciclo (ver
         o cabeçalho). Com corte seco ela não serviria para nada. */
      var pilha = fotos.slice();
      if (n > 1 && fusao > 0) pilha.push(fotos[0]);

      var palco = h('div', { class: 'frame frame--bleed l-slideshow__palco' });

      pilha.forEach(function (foto, k) {
        /* Atraso negativo ADIANTA a animação. Para a foto k ficar visível de
           k·tempo a (k+1)·tempo — a ordem em que estão escritas no deck.js —,
           a conta é para trás, a partir do ciclo inteiro. Com cruzamento ela
           começa a entrar `fusao` antes da sua vez; com corte seco, na hora.

           A duração e o atraso vão no `style` porque mudam de foto para
           foto, e inline ganha de qualquer folha, inclusive da do motor. A
           segunda animação é o `imgSettle` dele, que dá às fotos daqui o
           mesmo assentar de escala das outras do deck. */
        var atraso = (k * tempo - fusao) - ciclo;

        var estilo = 'animation-duration:' + ciclo.toFixed(3) + 's, 1400ms;' +
                     'animation-delay:' + atraso.toFixed(3) + 's, 0ms;' +
                     (foto.focal ? '--focal:' + foto.focal + ';' : '');

        palco.appendChild(h('img', {
          class: 'l-slideshow__foto' + (k === 0 ? ' is-primeira' : ''),
          src: foto.src,
          /* A cópia do topo é a mesma imagem que está embaixo: anunciá-la de
             novo faria o leitor de tela ler a foto duas vezes. */
          alt: k < n ? (foto.alt || '') : '',
          'aria-hidden': k < n ? null : 'true',
          style: estilo,
          /* Sem `data-anim`: a cascata de entrada do slide numera o que
             anima, e as fotos empilhadas empurrariam o índice da legenda
             sem nunca aparecerem uma de cada vez. */
          decoding: 'async'
        }));
      });

      var box = h('div', {
        class: 'l-photo l-slideshow',
        'data-ciclo': chave,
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
