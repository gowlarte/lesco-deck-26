/* ===========================================================================
   PORTFÓLIO DE OBRAS

   Este arquivo NÃO tem conteúdo. Ele é o montador: lê as obras de
   projetos.js — que é o arquivo que o editor grava — e devolve os slides na
   ordem, agrupados por produto.

   Quem muda o portfólio mexe em projetos.js, pelo editor:

       ABRIR EDITOR DO PORTFOLIO.cmd

   O RITMO
   Cada obra ocupa uma peça por slide, até três — todas no layout `obra`:

     peça 1   com a ficha no pé
     peça 2   só o nome da obra no alto
     peça 3   idem

   A ficha aparece uma vez por obra, na peça 1, e some nas outras duas: o
   portfólio é para olhar, e repetir a mesma ficha três vezes rouba a foto.
   O nome continua na peça 2 e 3 em letra pequena para quem entra no meio da
   apresentação não perder de qual obra se trata.

   Vídeo entra no lugar de uma foto, em qualquer das três posições, e o motor
   o trata como as outras apresentações: mudo, em laço, começando sozinho ao
   chegar no slide (ver syncVideos em engine/deck.js).

   A ORDEM DOS CAPÍTULOS
   É a ordem de `produtos` em projetos.js, e só entram os produtos que têm
   obra. Obra sem produto cai no último capítulo, "Não categorizado" — é o
   lugar de espera de quem o caminho da pasta não posicionou, e sai de lá
   escolhendo o produto no editor.
   ======================================================================== */

window.DECK = (function () {
  'use strict';

  var P = window.PORTFOLIO || { produtos: [], obras: [], capa: null };
  var produtos = P.produtos || [];
  var obras = P.obras || [];

  /* ---------------------------------------------------------------------
     Leitura dos dados
     --------------------------------------------------------------------- */

  function porId(id) {
    for (var i = 0; i < produtos.length; i++) if (produtos[i].id === id) return produtos[i];
    return null;
  }

  /* As obras de um produto, na ordem em que estão em projetos.js. O produto
     sem id ('' ou ausente) recolhe tudo o que não casou com nenhum outro —
     é o "Não categorizado". */
  function obrasDe(produto) {
    var ids = {};
    produtos.forEach(function (p) { if (p.id) ids[p.id] = true; });

    return obras.filter(function (o) {
      var seu = o.produto || '';
      return produto.id ? seu === produto.id : !seu || !ids[seu];
    });
  }

  /* "Brise 100×50" — o produto e o que foi usado nele, numa linha só. Sem
     produto, fica o perfil sozinho; sem os dois, a ficha marca pendente. */
  function textoProduto(o) {
    var p = porId(o.produto);
    var partes = [p && p.nome, o.perfil].filter(Boolean);
    return partes.length ? partes.join(' ') : 'a confirmar';
  }

  /* As peças de uma obra, no máximo três. Peça sem foto nem vídeo não vira
     slide: melhor a obra com duas peças do que um slide vazio no meio. */
  function pecasDe(o) {
    return (o.pecas || []).filter(function (p) { return p && (p.src || p.video); }).slice(0, 3);
  }

  function lugar(o) {
    return [o.cidade, o.uf].filter(Boolean).join(' · ');
  }

  /* ---------------------------------------------------------------------
     Os slides
     --------------------------------------------------------------------- */

  var slides = [];

  /* A primeira peça da primeira obra de um capítulo serve de fundo para a
     abertura dele. A abertura é um fundo parado atrás do número gigante,
     então de um vídeo entra o poster, e não o filme.

     Peça em pé não serve: o fundo de abertura é cortado para preencher a
     tela, e uma foto em pé perderia dois terços da altura justamente onde
     está o assunto. */
  function fundoDe(lista) {
    for (var i = 0; i < lista.length; i++) {
      var pecas = pecasDe(lista[i]);
      for (var j = 0; j < pecas.length; j++) {
        var p = pecas[j];
        var imagem = p.src || p.poster;
        if (imagem && !(p.w && p.h && p.h > p.w)) {
          return { src: imagem, focal: p.focal, overlay: 'left' };
        }
      }
    }
    return null;
  }

  var capitulos = produtos
    .map(function (p) { return { produto: p, lista: obrasDe(p) }; })
    .filter(function (c) { return c.lista.length > 0; });

  var totalObras = capitulos.reduce(function (n, c) { return n + c.lista.length; }, 0);

  /* 01 · Capa ---------------------------------------------------------- */
  slides.push({
    layout: 'cover',
    label: 'Capa',
    eyebrow: 'Portfólio',
    title: 'Obras\nentregues',
    footer: P.rodape || 'Lesco',
    background: P.capa || fundoDe(obras) || null,
    notes: 'Portfólio de obras, organizado por produto. ' + totalObras +
           ' obras em ' + capitulos.length + ' capítulos. ' +
           'O conteúdo vem de projetos.js — editado pelo "ABRIR EDITOR DO PORTFOLIO.cmd".'
  });

  /* 02 · Sumário -------------------------------------------------------- */
  slides.push({
    layout: 'index',
    label: 'Produtos',
    title: 'Por produto',
    items: capitulos.map(function (c) {
      return {
        name: c.produto.nome,
        tag: c.lista.length + (c.lista.length === 1 ? ' obra' : ' obras')
      };
    })
  });

  /* 03+ · Um capítulo por produto --------------------------------------- */
  capitulos.forEach(function (c, i) {
    slides.push({
      layout: 'chapter',
      label: String(i + 1).padStart(2, '0') + ' · ' + c.produto.nome,
      num: String(i + 1).padStart(2, '0'),
      eyebrow: 'Produto',
      title: c.produto.nome,
      footer: c.lista.length + (c.lista.length === 1 ? ' obra' : ' obras'),
      background: fundoDe(c.lista),
      notes: c.produto.nota || ''
    });

    c.lista.forEach(function (o) {
      var pecas = pecasDe(o);
      var origem = o.origem ? 'Pasta de origem: ' + o.origem : '';

      pecas.forEach(function (peca, k) {
        slides.push({
          layout: 'obra',
          label: o.nome + (k ? ' · ' + (k + 1) : ''),
          ficha: k === 0,
          nome: o.nome,
          cidade: o.cidade || '',
          uf: o.uf || '',
          produto: textoProduto(o),
          cor: o.cor || 'a confirmar',
          /* A observação, quando existe, só na peça 1 — é onde a ficha está.
             Repetida nas três ela viraria legenda, e o portfólio é para
             olhar. */
          observacao: k === 0 ? (o.observacao || '') : '',
          media: peca,
          notes: k === 0 ? origem : ''
        });
      });
    });
  });

  /* Encerramento --------------------------------------------------------
     O lado direito, quando ninguém escreveu nada no editor, é contado aqui:
     tantas obras em tantos estados. Escrito à mão em projetos.js, ele
     envelheceria calado a cada obra que entra ou sai. */
  function alcance() {
    var ufs = {};
    obras.forEach(function (o) { if (o.uf) ufs[o.uf] = true; });
    var n = Object.keys(ufs).length;
    if (!totalObras || !n) return '';
    return totalObras + ' obras em ' + n + (n === 1 ? ' estado' : ' estados');
  }

  slides.push({
    layout: 'outro',
    label: 'Encerramento',
    title: 'Lesco',
    left: P.encerramento && P.encerramento.left || null,
    right: (P.encerramento && P.encerramento.right) || alcance() || null,
    background: P.encerramentoFundo || null
  });

  return {
    id: 'portfolio-de-obras',
    title: 'Portfólio de obras',
    subtitle: totalObras + ' obras, por produto',
    slides: slides
  };
})();
