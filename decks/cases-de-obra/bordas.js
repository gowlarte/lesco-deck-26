/* =====================================================================
   bordas.js — o cabeço corrido nas margens do slide

   Vem do Acervo: tanto as páginas de livro e catálogo quanto os quadros
   de motion repetem o mesmo gesto — micro-texto fixo nas bordas, com os
   metadados espalhados na largura. É a "running head" do MOTION.md §5b
   e §8: tamanho de número de página, nunca um título. Ninguém lê palavra
   por palavra; ela existe para dizer, de canto de olho, onde você está.

   Como entra, sem tocar no motor: este arquivo roda depois que os
   layouts se registraram e depois que o `deck.js` definiu o conteúdo,
   mas antes do `engine/deck.js` montar os slides. Ele embrulha o
   `render` de cada layout e, no caminho de volta, pendura o cabeço.

   Quem recebe: só os slides de dentro de um capítulo. A capa, as telas
   da marca, as aberturas e o fecho ficam limpos — na diagramação dos
   catálogos a página de abertura de seção não carrega cabeço, e as
   aberturas daqui já trazem o número e o nome da obra em corpo grande.
   ===================================================================== */

(function (global) {
  'use strict';

  /* O cabeço não é animado de propósito: ele é textura, não um elemento
     que chega. Sem `data-anim` também não entra na conta da cascata e
     não empurra o índice dos elementos que de fato animam. */
  function marca(classe, texto) {
    var el = document.createElement('span');
    el.className = 'bordas__marca bordas__marca--' + classe;
    el.textContent = texto;
    return el;
  }

  function cabeco(dados) {
    var caixa = document.createElement('div');
    caixa.className = 'bordas';
    caixa.setAttribute('aria-hidden', 'true');   /* já está dito no slide */
    if (dados.esquerda) caixa.appendChild(marca('esq', dados.esquerda));
    if (dados.direita) caixa.appendChild(marca('dir', dados.direita));
    return caixa;
  }

  function instalar() {
    var deck = global.DECK;
    var layouts = global.DeckLayouts;
    if (!deck || !deck.slides || !layouts) return;

    /* Percorre a apresentação uma vez e anota, para cada slide de dentro
       de um capítulo, o que vai em cada canto. A chave é o próprio objeto
       do slide: é ele que chega no `render`, então não é preciso índice. */
    var porSlide = new Map();
    var capitulo = null;

    /* Duas das cinco obras se chamam "Residencial" — o deck já sabe disso
       e as separa no sumário pelo produto, deixando a cidade para a
       abertura e a ficha. No cabeço a marca da esquerda vem sozinha, e
       "05 · RESIDENCIAL" não diz em qual das duas você está. Então só
       nesse caso, o das repetidas, a cidade entra junto. */
    var repetidos = {};
    deck.slides.forEach(function (s) {
      if (s.layout !== 'abertura') return;
      var t = String(s.title || '');
      repetidos[t] = (repetidos[t] || 0) + 1;
    });

    function nomeDoCapitulo(s) {
      var t = String(s.title || '');
      var cidade = String(s.local || '').split('/')[0].trim();
      return (repetidos[t] > 1 && cidade) ? (t + ' · ' + cidade) : t;
    }

    deck.slides.forEach(function (s) {
      /* O fecho não pertence a obra nenhuma. Sem esta marca, os slides
         depois da última obra herdariam o capítulo dela e sairiam com
         "05 · MARINGÁ" no alto de uma conclusão que fala das cinco. */
      if (s.fechamento) { capitulo = null; return; }

      if (s.layout === 'abertura') {
        capitulo = {
          esquerda: (s.num != null ? ('0' + s.num).slice(-2) + ' · ' : '') +
                    nomeDoCapitulo(s).toUpperCase(),
          direita: String(s.ficha || s.local || '').toUpperCase()
        };
        return;                       /* a própria abertura fica limpa */
      }
      if (capitulo) porSlide.set(s, capitulo);
    });

    Object.keys(layouts).forEach(function (nome) {
      var layout = layouts[nome];
      if (!layout || typeof layout.render !== 'function' || layout.__comBordas) return;

      var original = layout.render;
      layout.render = function (dados) {
        var conteudo = original.call(this, dados);
        if (!conteudo || !conteudo.appendChild) return conteudo;

        /* O degradê sobe do pé e larga a foto antes do meio, então o que
           mora no alto não tem véu por baixo — o contraste se resolve na
           cor da letra. Qual cor depende da foto, e só da foto: céu claro
           pede tinta escura, obra na sombra pede tinta clara. Medido uma
           vez, slide a slide, e anotado no conteúdo (`tintaDeTopo`). */
        if (dados.tintaDeTopo) conteudo.setAttribute('data-tinta', dados.tintaDeTopo);

        var marcas = porSlide.get(dados);
        if (marcas) conteudo.appendChild(cabeco(marcas));
        return conteudo;
      };
      layout.__comBordas = true;
    });
  }

  instalar();
})(window);
