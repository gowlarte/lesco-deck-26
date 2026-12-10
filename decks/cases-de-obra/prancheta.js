/* ===========================================================================
   prancheta.js — a diagramação do template nos slides de conteúdo

   O design entregou três pranchetas (template slides diagramação.pdf, no
   palco de 1920 × 1080) e elas não são um layout novo: são o jeito de
   diagramar os slides que esta apresentação já tem. Duas delas são, ao pé
   da letra, os dois `duo` da Decathlon; a terceira é o `cards` do Biotique.

   O que o template diz, em quatro regras:

     1. O chão é cinza #EFEFEF, não o bege. Isso mora em identidade.css,
        porque vale para a apresentação inteira.
     2. O nome da obra aparece UMA vez, pequeno, no alto à esquerda. Na
        prancheta não há eyebrow — a obra já está no cabeço, e repetir o
        nome em corpo grande é o que a revisão pediu para tirar.
     3. A foto é um bloco com margem, nunca sangrada, e os blocos ficam em
        alturas diferentes. Nada de fila centrada.
     4. O título é Neue Machina Regular 72 px, caixa alta, sem tracking,
        encostado na margem. O corpo é Object Sans Thin 35 px.

   COMO ENTRA, SEM TOCAR NO MOTOR

   Igual ao bordas.js: este arquivo embrulha o `render` de quatro layouts
   do motor — duo, cards, half e detail — e, na volta, marca o nó com
   `data-prancheta` e com o arranjo que aquele slide pede. Quem desenha é
   prancheta.css. O motor continua servindo os outros decks como sempre.

   Carregado DEPOIS de engine/layouts.js e ANTES de deck.js.

   O QUE FICA DE FORA, E POR QUÊ

   Os layouts de foto sangrada — photo, panorama, triptico, slideshow —
   não entram. Eles são a outra família da apresentação: a obra ocupando a
   tela inteira, com o texto por cima. O template não tem nenhuma página
   assim, e misturar as duas coisas tiraria o contraste que faz a foto
   sangrada valer. A ficha, a capa, o sumário e as aberturas também ficam
   como estão: são pranchetas do próprio designer, entregues antes desta.
   ======================================================================== */

(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  if (!L) throw new Error('prancheta.js precisa vir depois de engine/layouts.js');

  /* O símbolo das quatro barras, no canto de cima à direita — está nas
     três pranchetas, no mesmo lugar. É o símbolo, e não o logotipo: o
     logotipo completo continua guardado para a revelação do fim da live
     (ver identidade.css e revelacao.js). Vem de template.js, que já o
     desenha nas aberturas. */
  function simbolo() {
    var fn = global.SIMBOLO_LESCO;
    if (typeof fn !== 'function') return null;
    var svg = fn('currentColor');
    svg.setAttribute('class', 'prancheta__simbolo');
    return svg;
  }

  function quantas(media) {
    if (!media) return 0;
    return Array.isArray(media) ? media.length : 1;
  }

  /* O arranjo de cada slide. Não é escolha de estilo: é qual das três
     pranchetas aquele conteúdo pede. */
  var ARRANJO = {
    /* Prancheta 1: título no alto à esquerda e duas fotos em degrau.
       Prancheta 2: a mesma coisa espelhada, com o corpo de texto embaixo
       da primeira foto — é o que o `sub` do slide pede. */
    duo: function (s) {
      if (quantas(s.media) >= 3) return 'tres';
      return s.sub ? 'b' : 'a';
    },
    /* Prancheta 3: mosaico de fotos em alturas diferentes, título no pé à
       esquerda e o texto numa coluna estreita. */
    cards: function () { return 'c'; },
    /* Não há prancheta de meia-página, mas o arranjo é o da segunda com
       uma foto só. Filme fica num bloco em pé, no formato em que foi
       gravado, para não sobrar tarja preta dos lados. */
    half: function (s) {
      return (s.media && s.media.video) ? 'filme' : 'foto';
    },
    detail: function () { return 'prancha'; }
  };

  Object.keys(ARRANJO).forEach(function (nome) {
    var layout = L[nome];
    if (!layout || typeof layout.render !== 'function' || layout.__prancheta) return;

    var original = layout.render;
    layout.render = function (dados) {
      var el = original.call(this, dados);
      if (!el || !el.setAttribute) return el;

      el.setAttribute('data-prancheta', nome);
      el.setAttribute('data-arranjo', ARRANJO[nome](dados));

      var marca = simbolo();
      if (marca) el.appendChild(marca);

      /* Uma visita 360 na caixa de mídia. O motor já desenhou o quadro com
         a foto plana dentro; aqui o canvas entra por cima dela. Na
         exportação em PDF `montarEm` não faz nada e fica a foto plana, que
         é o que o papel aguenta. */
      if (dados.media && dados.media.pano && global.Pano360) {
        var quadro = el.querySelector('.frame');
        if (quadro) {
          global.Pano360.montarEm(quadro, {
            pano: dados.media.pano,
            alt: dados.media.alt,
            yaw: dados.media.yaw,
            fov: dados.media.fov,
            dica: dados.media.dica,
            largura: dados.media.panoLargura,
            altura: dados.media.panoAltura
          });
        }
      }

      return el;
    };
    layout.__prancheta = true;
  });

})(window);
