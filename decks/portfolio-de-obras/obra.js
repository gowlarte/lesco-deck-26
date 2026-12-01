/* ===========================================================================
   O LAYOUT DA FICHA DE OBRA

   Um layout a mais, só para o portfólio. Ele entra em window.DeckLayouts ao
   lado dos treze de engine/layouts.js — o motor não sabe a diferença e nada
   do que já existe muda. Por isso este arquivo é carregado DEPOIS de
   engine/layouts.js e ANTES de deck.js.

     obra                 foto (ou vídeo) sangrando, com a ficha no pé
     obra, ficha: false   a mesma peça, só com o nome da obra no canto

   A FICHA
   São as cinco informações que o portfólio carrega e nenhuma a mais: nome,
   cidade, estado, produto usado e cor. Cidade e estado viram uma linha só
   acima do nome; produto e cor viram dois campos rotulados abaixo dele.

   Ela aparece UMA vez por obra, na primeira peça, e some nas outras duas:
   o portfólio é para olhar, e repetir a mesma ficha três vezes rouba a foto.
   O nome continua nas outras em letra pequena, para quem entra no meio da
   apresentação não perder de qual obra se trata.

   Obra sem cidade mostra só o estado — não existe "a confirmar" aqui, porque
   o caminho da pasta raramente traz a cidade e quarenta fichas marcadas como
   pendentes transformariam o lembrete em ruído. Produto e cor, sim: esses o
   caminho quase sempre traz, e o que vier escrito 'a confirmar' aparece
   marcado, como nas fichas técnicas dos outros decks.

   FOTO EM PÉ
   Metade do acervo de obra é foto de celular, em pé. Cortada para preencher
   uma tela 16:9 ela perde dois terços da altura E é ampliada duas vezes —
   some o que importa e fica borrada. Então a peça em pé aparece INTEIRA, no
   meio, sobre uma cópia dela mesma desfocada e escurecida. Nada é cortado,
   nada é ampliado, e o quadro continua cheio de ponta a ponta.

   Quem decide é o próprio dado: cada peça de projetos.js guarda `w` e `h`,
   escritos na importação. Sem eles a peça entra como deitada, que é o
   comportamento de todas as outras apresentações.

   POR QUE NÃO USAR O LAYOUT `photo`
   O `photo` do motor tem legenda de dois níveis e corta toda foto para
   preencher. A ficha precisa de quatro níveis e a foto em pé precisa caber
   inteira — mexer no `photo` para isso mudaria todas as outras apresentações.
   ======================================================================== */

(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  if (!L) throw new Error('obra.js precisa vir depois de engine/layouts.js');

  /* As mesmas ideias de engine/layouts.js, em miniatura — o motor não
     exporta as utilidades dele, e copiar oito linhas custa menos do que
     abrir o arquivo compartilhado para o layout de um deck só. */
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

  function pendente(valor) {
    return /^a (confirmar|definir)$/i.test(String(valor == null ? '' : valor).trim());
  }

  function emPe(media) {
    return Boolean(media && media.w && media.h && media.h > media.w);
  }

  /* Um campo rotulado da ficha. Sem valor, o campo não existe — é o que
     deixa a ficha de uma obra não categorizada curta em vez de furada. */
  function campo(rotulo, valor) {
    if (!valor) return null;

    return h('div', { class: 'obra__campo', anim: 'slide' }, [
      h('span', { class: 'obra__rotulo', text: rotulo }),
      h('span', { class: 'obra__valor' + (pendente(valor) ? ' is-pending' : ''), text: valor })
    ]);
  }

  /* A peça: foto ou vídeo, sempre ocupando a tela.

     Vídeo entra mudo e em laço — quem dá o play é o motor, ao chegar no
     slide (ver syncVideos em engine/deck.js). O poster é o que aparece antes
     de tocar, e é também o que sai na exportação em PDF, onde nada roda. */
  function peca(media) {
    var pe = emPe(media);
    var moldura = h('div', { class: 'frame frame--bleed' + (pe ? ' frame--pe' : '') });
    if (!media) return moldura;
    if (media.focal && !pe) moldura.style.setProperty('--focal', media.focal);

    /* O fundo da peça em pé: ela mesma, desfocada e escurecida. Entra
       primeiro, por baixo, e é marcada como decorativa — quem lê a tela por
       voz ouve a descrição uma vez só, na peça de cima. */
    if (pe) {
      moldura.appendChild(h('img', {
        class: 'frame__fundo',
        src: media.poster || media.src,
        alt: '',
        'aria-hidden': 'true'
      }));
    }

    if (media.video) {
      var filme = h('video', {
        src: media.video,
        poster: media.poster || null,
        loop: true,
        playsinline: true,
        controls: true,
        preload: 'metadata',
        'aria-label': media.alt || ''
      });

      /* O atributo muted não basta num elemento criado por script: ele diz
         como o vídeo COMEÇA, e quem manda depois é a propriedade. Sem estas
         duas linhas o filme entra com som no meio da apresentação — e o
         navegador, que só deixa tocar sozinho o que está mudo, provavelmente
         nem deixa começar. */
      filme.defaultMuted = true;
      filme.muted = true;
      moldura.appendChild(filme);
    } else if (media.src) {
      moldura.appendChild(h('img', { src: media.src, alt: media.alt || '' }));
    } else {
      moldura.className += ' frame--empty';
      moldura.appendChild(h('div', { class: 'frame__note' }, [
        h('span', { class: 'frame__note-tag', text: 'Foto a inserir' }),
        h('span', { class: 'frame__note-text', text: media.note || media.alt || '' })
      ]));
    }

    return moldura;
  }

  L.obra = {
    transition: 'mask',
    tone: 'ink',

    render: function (s) {
      var lugar = [s.cidade, s.uf].filter(Boolean).join(' · ');
      var comFicha = s.ficha !== false;

      var legenda;

      if (comFicha) {
        var ficha = h('div', { class: 'obra__ficha' }, [
          campo('Produto', s.produto),
          campo('Cor', s.cor)
        ]);

        /* A observação é a única coisa no slide além das cinco informações
           de sempre, e só aparece quando alguém escreveu alguma. Vazia, a
           linha não existe — o slide volta a ser o de antes. */
        var observacao = String(s.observacao || '').trim();

        legenda = h('div', { class: 'l-obra__caption' }, [
          lugar ? h('div', { class: 'eyebrow', text: lugar, anim: true }) : null,
          h('h2', { class: 'title title--md', text: s.nome || '', anim: 'mask' }),
          ficha.childNodes.length ? ficha : null,
          observacao ? h('p', { class: 'obra__observacao', text: observacao, anim: 'slide' }) : null
        ]);
      } else {
        /* Peça 2 e 3: só a marca de qual obra é, em letra pequena e no alto,
           longe do assunto da foto. */
        legenda = h('div', { class: 'l-obra__marca', anim: true },
          h('span', { text: [s.nome, lugar].filter(Boolean).join(' · ') }));
      }

      return h('div', { class: 'l-obra' + (comFicha ? '' : ' l-obra--discreta') }, [
        peca(s.media),
        h('div', { class: 'l-obra__scrim' }),
        legenda
      ]);
    }
  };
})(window);
