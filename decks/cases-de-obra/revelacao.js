/* ===========================================================================
   A REVELAÇÃO DA MARCA

   Dois layouts, só para o fim desta live, ao lado dos treze de
   engine/layouts.js e do `panorama`. Como os outros, entram em
   window.DeckLayouts e o motor não sabe a diferença.

     revelacao   o filme institucional, em tela cheia e COM SOM
     marca       o lockup de 2027, parado, no azul em que o filme termina

   ---------------------------------------------------------------------------
   POR QUE UM LAYOUT PRÓPRIO PARA O VÍDEO

   Todo vídeo do motor entra mudo e em laço, e com razão: ele ilustra o que
   está sendo dito, não interrompe. Este é o contrário — é o número principal
   do fim da live, tem trilha, dura 56 segundos e toca uma vez só. Mudo ele
   não é nada.

   Som tem um preço: navegador nenhum deixa um vídeo com áudio tocar sozinho.
   Então este slide não começa quando chega — começa quando quem apresenta
   clica. O que, para uma revelação, é melhor do que o contrário: o filme
   parte no momento escolhido, não enquanto a sala ainda está rindo da
   piada anterior.

   ---------------------------------------------------------------------------
   A EMENDA COM O SLIDE SEGUINTE

   O filme termina no lockup terracota sobre o azul da página 6 do manual. O
   layout `marca` é esse mesmo quadro, parado: mesmo fundo, mesmo logo, mesmo
   lugar. Passar de um para o outro não corta nada — a imagem continua e o
   apresentador ganha a tela para falar. É o que MOTION.md §4 chama de join:
   a passagem carrega uma forma que já estava lá.

   Se o vídeo for retrabalhado e o fecho mudar de cor, esta é a regra a
   manter: o `--chao` do slide `marca` tem que ser a cor do último frame.
   ======================================================================== */

(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  if (!L) throw new Error('revelacao.js precisa vir depois de engine/layouts.js');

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

  function exportando() {
    return /[?&]export\b/.test(global.location.search);
  }

  /* ---------------------------------------------------------------------
     O filme
     --------------------------------------------------------------------- */

  L.revelacao = {
    transition: 'fade',
    tone: 'ink',
    render: function (s) {
      var caixa = h('div', { class: 'l-revelacao' });

      if (exportando()) {
        /* No papel não há filme: fica o quadro de abertura dele, que são as
           linhas desenhando — e que não entrega o logo. */
        caixa.appendChild(h('img', { class: 'revelacao__poster', src: s.poster, alt: s.alt || '' }));
        caixa.appendChild(h('div', { class: 'revelacao__legenda' }, [
          h('div', { class: 'eyebrow', text: s.eyebrow || '' }),
          h('p', { class: 'revelacao__nota', text: 'Filme de 57 s · toca na apresentação' })
        ]));
        return caixa;
      }

      /* Sem `muted` e sem `loop`, de propósito — ver o cabeçalho. E sem
         `controls`: a barra do navegador fica parada no canto enquanto o
         vídeo está pausado, e numa projeção isso é um retângulo cinza em
         cima da revelação. Quem apresenta tem o convite para começar e o
         clique na tela para pausar; voltar um trecho no meio de uma live
         não é coisa que se faça. */
      /* O quadro de abertura entra como <img> por baixo do filme, e não como
         atributo `poster`. Assim ele é uma imagem de verdade: o motor a
         pré-carrega junto com as outras, ela aparece na grade (tecla G), e
         enquanto o vídeo não decodifica o primeiro quadro é ela que está
         na tela — em vez do retângulo vazio que um <video> mostra até lá. */
      if (s.poster) {
        caixa.appendChild(h('img', {
          class: 'revelacao__poster',
          src: s.poster,
          alt: s.alt || ''
        }));
      }

      var filme = h('video', {
        class: 'revelacao__filme',
        src: s.src,
        playsinline: true,
        preload: 'auto',
        'aria-label': s.alt || 'Filme institucional'
      });
      caixa.appendChild(filme);

      var convite = h('button', { class: 'revelacao__convite', type: 'button' }, [
        h('span', { class: 'revelacao__play', 'aria-hidden': 'true' }),
        h('span', { text: s.convite || 'clique para começar' })
      ]);
      caixa.appendChild(convite);

      /* O motor dá play em todo vídeo do slide que entra (syncVideos, em
         engine/deck.js), e o navegador deixa, porque a essa altura da
         apresentação já houve interação na página — basta ter apertado uma
         seta. Para este filme isso é o contrário do que se quer: ele
         começaria sozinho, com trilha, no segundo em que o slide aparece,
         enquanto a sala ainda está conversando.

         Então o play fica trancado até alguém clicar no convite. Não é
         briga com o motor: é este slide dizendo que o momento é de quem
         apresenta. */
      var liberado = false;

      convite.addEventListener('click', function () { comecar(); });

      /* Com o filme andando, um clique na tela pausa — para comentar um
         quadro — e o seguinte retoma. Antes disso o clique começa, igual ao
         convite: quem apresenta não precisa mirar num botão no escuro. */
      filme.addEventListener('click', function () {
        if (filme.paused) comecar();
        else filme.pause();
      });

      function comecar() {
        liberado = true;
        var tentativa = filme.play();
        if (tentativa && tentativa.catch) tentativa.catch(function () { liberado = false; });
      }

      /* Um `play` só vale se veio de uma das duas portas acima. O do motor
         é recusado na hora, e nem chega a marcar o slide como iniciado —
         senão o quadro de abertura sairia da tela sem nada no lugar.

         `is-tocando` vai e volta com o filme; `is-iniciado` é de mão única,
         porque pausar no meio não pode devolver a tela de abertura. */
      filme.addEventListener('play', function () {
        if (!liberado) {
          filme.pause();
          try { filme.currentTime = 0; } catch (e) { /* ainda sem metadados */ }
          return;
        }
        caixa.classList.add('is-tocando', 'is-iniciado');
      });

      filme.addEventListener('pause', function () { caixa.classList.remove('is-tocando'); });

      /* Terminou, fica o último quadro na tela em vez de voltar ao pôster —
         é ele que emenda com o slide da marca. */
      filme.addEventListener('ended', function () { caixa.classList.add('is-fim'); });

      return caixa;
    }
  };

  /* ---------------------------------------------------------------------
     O lockup
     --------------------------------------------------------------------- */

  L.marca = {
    transition: 'fade',
    tone: 'ink',
    render: function (s) {
      var caixa = h('div', { class: 'l-marca' });
      if (s.chao) caixa.style.setProperty('--chao', s.chao);

      var bloco = h('div', { class: 'marca__bloco' }, [
        h('img', {
          class: 'marca__logo',
          src: s.logo || 'img/marca/logo-2027.svg',
          alt: s.alt || 'Lesco'
        }),
        s.tagline ? h('p', { class: 'marca__tagline', html: s.tagline }) : null
      ]);

      caixa.appendChild(bloco);

      /* Contato nos dois cantos do pé, como no encerramento dos outros decks.
         São dois textos, não uma linha com marcação dentro: o conteúdo do
         deck é texto puro, e quem escreve não deveria precisar de <span>. */
      if (s.esquerda || s.direita) {
        caixa.appendChild(h('div', { class: 'marca__rodape', anim: true }, [
          h('span', { html: s.esquerda || '' }),
          h('span', { html: s.direita || '' })
        ]));
      }

      return caixa;
    }
  };

})(window);
