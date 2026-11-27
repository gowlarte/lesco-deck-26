/* ===========================================================================
   O EDITOR DO PORTFÓLIO — o lado do navegador

   Monta a tela a partir de /api/portfolio, deixa mexer, e devolve tudo de
   uma vez em /api/portfolio no POST. Entre uma coisa e outra ele não grava
   nada sozinho: enquanto o botão Salvar estiver aceso, projetos.js continua
   como estava.

   A EXCEÇÃO são as peças. Importar uma foto converte um arquivo no disco na
   hora (é o ffmpeg rodando), e remover uma peça apaga o arquivo convertido.
   Essas duas coisas acontecem na hora porque não dá para desfazer meio
   caminho de uma conversão — mas a obra só entra no portfólio de verdade
   quando você salva.

   Script clássico, sem módulo e sem dependência, como o resto do projeto.
   ======================================================================== */

(function () {
  'use strict';

  var estado = {
    dados: null,
    raiz: null,     /* onde o navegador de pastas começa */
    sujo: false,
    escolha: null   /* o que o diálogo de mídia está resolvendo */
  };

  var el = {
    lista: document.querySelector('[data-lista]'),
    resumo: document.querySelector('[data-resumo]'),
    salvar: document.querySelector('[data-salvar]'),
    nova: document.querySelector('[data-nova]'),
    busca: document.querySelector('[data-busca]'),
    aviso: document.querySelector('[data-aviso]'),
    escolher: document.querySelector('[data-escolher]'),
    escolherTitulo: document.querySelector('[data-escolher-titulo]'),
    caminho: document.querySelector('[data-caminho]'),
    ir: document.querySelector('[data-ir]'),
    pastas: document.querySelector('[data-pastas]'),
    grade: document.querySelector('[data-grade]'),
    conta: document.querySelector('[data-conta]'),
    confirmar: document.querySelector('[data-confirmar]'),
    cancelar: document.querySelector('[data-cancelar]'),
    trabalhando: document.querySelector('[data-trabalhando]'),
    trabalhandoTexto: document.querySelector('[data-trabalhando-texto]'),
    trabalhandoBarra: document.querySelector('[data-trabalhando-barra]')
  };

  /* ---------------------------------------------------------------------
     Conversa com o servidor
     --------------------------------------------------------------------- */

  function api(rota, opcoes) {
    return fetch(rota, opcoes).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (corpo) {
        if (!r.ok || corpo.erro) throw new Error(corpo.erro || ('falhou: ' + r.status));
        return corpo;
      });
    });
  }

  function aviso(texto, erro) {
    if (!texto) { el.aviso.hidden = true; return; }
    el.aviso.hidden = false;
    el.aviso.textContent = texto;
    if (erro) el.aviso.setAttribute('data-erro', ''); else el.aviso.removeAttribute('data-erro');
  }

  function trabalhando(texto, feito, total) {
    if (!texto) { el.trabalhando.hidden = true; return; }
    el.trabalhando.hidden = false;
    el.trabalhandoTexto.textContent = texto;
    el.trabalhandoBarra.style.width = total ? Math.round((feito / total) * 100) + '%' : '0%';
  }

  /* ---------------------------------------------------------------------
     Estado
     --------------------------------------------------------------------- */

  function sujar() {
    estado.sujo = true;
    el.salvar.disabled = false;
    el.salvar.textContent = 'Salvar';
    resumo();
  }

  function limpar() {
    estado.sujo = false;
    el.salvar.disabled = true;
    el.salvar.textContent = 'Salvo';
  }

  function resumo() {
    var obras = estado.dados.obras;
    var pecas = obras.reduce(function (n, o) { return n + (o.pecas || []).length; }, 0);
    var soltas = obras.filter(function (o) { return !o.produto; }).length;
    el.resumo.textContent = obras.length + ' obras · ' + pecas + ' peças' +
      (soltas ? ' · ' + soltas + ' sem produto' : '') + (estado.sujo ? ' · não salvo' : '');
  }

  window.addEventListener('beforeunload', function (e) {
    if (!estado.sujo) return;
    e.preventDefault();
    e.returnValue = '';
  });

  /* ---------------------------------------------------------------------
     Leitura do nome da pasta

     O caminho da pasta de obra traz quase tudo: nome, estado, perfil e cor.
     O produto NÃO é adivinhado da foto — só entra quando o caminho diz
     "brise", "forro", "deck", "revestimento" ou "muxarabi" com todas as
     letras. O que não disser cai em Não categorizado, para você escolher.
     --------------------------------------------------------------------- */

  var UFS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

  var CORES = ['RED CEDAR','TASMANIA OAK','PREMIUM OAK','GOLDEN OAK','LILLY WHITE','CLASSIC CAFÉ','CLASSIC CAFE',
    'WEATHERWOOD','WALNUT','BUBINGA','MERBAU','TEAK','TEKA','OAK','IPÊ','IPE','AREIA','CAFÉ','CAFE','BRANCO'];

  var APLIC = [
    { palavra: 'REVESTIMENTO', id: 'revestimento' },
    { palavra: 'MUXARABI', id: 'muxarabi' },
    { palavra: 'BRISE', id: 'brise' },
    { palavra: 'FORRO', id: 'forro' },
    { palavra: 'DECK', id: 'deck' }
  ];

  function temPalavra(texto, palavra) {
    var escapada = palavra.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(^|[^A-Za-zÀ-ÿ])' + escapada + '([^A-Za-zÀ-ÿ]|$)', 'i').test(texto);
  }

  function titulo(texto) {
    return texto.toLowerCase().replace(/(^|[\s·\-\/])([a-zà-ÿ])/g, function (t, antes, letra) {
      return antes + letra.toUpperCase();
    });
  }

  function lerPasta(caminho) {
    var nomePasta = caminho.split(/[\\/]/).filter(Boolean).pop() || '';
    var partes = nomePasta.split(' - ').map(function (s) { return s.trim(); }).filter(Boolean);

    var uf = '';
    var iUF = -1;
    partes.forEach(function (p, i) {
      if (!uf && UFS.indexOf(p.toUpperCase()) > -1) { uf = p.toUpperCase(); iUF = i; }
    });

    /* Cidade: o pedaço logo depois do estado, se não tiver número nem cor. */
    var cidade = '';
    if (iUF > -1 && partes[iUF + 1]) {
      var cand = partes[iUF + 1];
      var temCor = CORES.some(function (c) { return temPalavra(cand, c); });
      var temAplic = APLIC.some(function (a) { return temPalavra(cand, a.palavra); });
      if (!/\d/.test(cand) && !temCor && !temAplic) cidade = titulo(cand);
    }

    var cores = CORES.filter(function (c) { return temPalavra(nomePasta, c); })
      .filter(function (c, i, todas) {
        return !todas.some(function (outra) { return outra !== c && outra.toUpperCase().indexOf(c.toUpperCase()) > -1; });
      });

    var aplic = APLIC.filter(function (a) { return temPalavra(nomePasta, a.palavra); });

    var perfis = (nomePasta.match(/\b\d{2,3}\s?[Xx]\s?\d{1,3}(,\d)?\b/g) || [])
      .map(function (s) { return s.replace(/\s/g, '').toUpperCase().replace('X', '×'); });

    /* Remove duplicata de perfil mantendo a ordem. */
    perfis = perfis.filter(function (p, i) { return perfis.indexOf(p) === i; });

    return {
      nome: titulo(partes[0] || nomePasta),
      cidade: cidade,
      uf: uf,
      produto: aplic.length ? aplic[0].id : '',
      perfil: perfis.join(' e '),
      cor: cores.map(titulo).join(' e ') || 'a confirmar',
      origem: nomePasta
    };
  }

  /* ---------------------------------------------------------------------
     Peças
     --------------------------------------------------------------------- */

  function indiceDaPeca(peca) {
    var caminho = peca.video || peca.src || '';
    var achado = caminho.match(/(\d{2})\.[a-z0-9]+$/i);
    return achado ? Number(achado[1]) : 0;
  }

  function indiceLivre(obra) {
    var usados = (obra.pecas || []).map(indiceDaPeca);
    for (var i = 1; i <= 3; i++) if (usados.indexOf(i) === -1) return i;
    return 0;
  }

  function alt(obra, indice) {
    var onde = [obra.cidade, obra.uf].filter(Boolean).join(' · ');
    var produto = produtoDe(obra.produto);
    var oque = [produto && produto.id ? produto.nome.toLowerCase() : '', obra.perfil].filter(Boolean).join(' ');
    var cor = /^a confirmar$/i.test(obra.cor || '') ? '' : ' na cor ' + obra.cor;
    return 'Obra ' + obra.nome + (onde ? ', ' + onde : '') + ' — ' + oque + cor + ' (' + indice + ')';
  }

  function produtoDe(id) {
    var lista = estado.dados.produtos;
    for (var i = 0; i < lista.length; i++) if (lista[i].id === (id || '')) return lista[i];
    return lista[lista.length - 1];
  }

  /* ---------------------------------------------------------------------
     Montagem da tela
     --------------------------------------------------------------------- */

  function h(tag, props, filhos) {
    var node = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (chave) {
      var valor = props[chave];
      if (valor === null || valor === undefined || valor === false) return;
      if (chave === 'class') node.className = valor;
      else if (chave === 'text') node.textContent = valor;
      else if (chave.slice(0, 2) === 'on') node.addEventListener(chave.slice(2), valor);
      else node.setAttribute(chave, valor === true ? '' : valor);
    });
    (Array.isArray(filhos) ? filhos : [filhos]).forEach(function (f) { if (f) node.appendChild(f); });
    return node;
  }

  function campo(rotulo, valor, aoMudar, opcoes) {
    var entrada;
    if (opcoes) {
      entrada = h('select', { onchange: function () { aoMudar(entrada.value); } },
        opcoes.map(function (o) {
          return h('option', { value: o.id, text: o.nome, selected: o.id === (valor || '') });
        }));
    } else {
      entrada = h('input', {
        type: 'text',
        value: valor == null ? '' : valor,
        'data-pendente': /^a confirmar$/i.test(valor || '') ? true : null,
        oninput: function () {
          aoMudar(entrada.value);
          if (/^a confirmar$/i.test(entrada.value)) entrada.setAttribute('data-pendente', '');
          else entrada.removeAttribute('data-pendente');
        }
      });
    }
    return h('label', { class: 'campo' }, [h('span', { class: 'campo__rotulo', text: rotulo }), entrada]);
  }

  function cartaoPeca(obra, peca, i) {
    /* A miniatura vem do servidor, e não a peça inteira: a lista mostra 117
       quadros de 100 px, e baixar 2560 px em cada um deixaria o editor
       pesado à toa. O `_v` só existe depois de importar — é o que faz o
       quadro trocado aparecer na hora, com o caminho sendo o mesmo. */
    var fonte = peca.poster || peca.src;
    return h('div', { class: 'peca' }, [
      h('img', {
        loading: 'lazy',
        src: '/api/peca?rel=' + encodeURIComponent(fonte) + (peca._v ? '&v=' + peca._v : ''),
        alt: peca.alt || ''
      }),
      peca.video ? h('span', { class: 'peca__marca', text: 'vídeo' }) : null,
      h('div', { class: 'peca__acoes' }, [
        h('button', { type: 'button', text: 'trocar', onclick: function () { trocarPeca(obra, i); } }),
        h('button', { type: 'button', text: 'tirar', onclick: function () { removerPeca(obra, i); } })
      ])
    ]);
  }

  function cartaoObra(obra) {
    var pecas = obra.pecas || [];

    var slots = pecas.map(function (p, i) { return cartaoPeca(obra, p, i); });
    while (slots.length < 3) {
      slots.push(h('div', {
        class: 'peca peca--vazia',
        text: 'acrescentar peça',
        onclick: function () { acrescentarPeca(obra); }
      }));
    }

    var busca = [obra.nome, obra.cidade, obra.uf, obra.perfil, obra.cor].join(' ').toLowerCase();

    return h('article', { class: 'obra', 'data-id': obra.id, 'data-busca': busca }, [
      h('div', { class: 'obra__pecas' }, slots),
      h('div', { class: 'obra__campos' }, [
        h('div', { class: 'campos__linha campos__linha--nome' }, [
          campo('Nome', obra.nome, function (v) { obra.nome = v; sujar(); }),
          campo('Cidade', obra.cidade, function (v) { obra.cidade = v; sujar(); }),
          campo('UF', obra.uf, function (v) { obra.uf = v.toUpperCase().slice(0, 2); sujar(); })
        ]),
        h('div', { class: 'campos__linha campos__linha--produto' }, [
          campo('Produto', obra.produto, function (v) {
            obra.produto = v;
            moverParaFimDoGrupo(obra);
            sujar();
            desenhar();
          }, estado.dados.produtos),
          campo('Perfil usado', obra.perfil, function (v) { obra.perfil = v; sujar(); }),
          campo('Cor', obra.cor, function (v) { obra.cor = v; sujar(); })
        ]),
        h('div', { class: 'obra__pe' }, [
          h('span', { class: 'obra__origem', text: obra.origem || '', title: obra.origem || '' }),
          !obra.produto && obra.sugestao
            ? h('button', {
                type: 'button',
                class: 'sugestao',
                text: 'parece ' + produtoDe(obra.sugestao).nome.toLowerCase() + ' — usar',
                onclick: function () {
                  obra.produto = obra.sugestao;
                  moverParaFimDoGrupo(obra);
                  sujar();
                  desenhar();
                }
              })
            : null,
          h('button', { type: 'button', class: 'btn btn--mini', text: '↑', title: 'Subir', onclick: function () { mover(obra, -1); } }),
          h('button', { type: 'button', class: 'btn btn--mini', text: '↓', title: 'Descer', onclick: function () { mover(obra, 1); } }),
          h('button', { type: 'button', class: 'btn btn--mini btn--perigo', text: 'remover obra', onclick: function () { removerObra(obra); } })
        ])
      ])
    ]);
  }

  function desenhar() {
    el.lista.textContent = '';

    estado.dados.produtos.forEach(function (produto) {
      var doProduto = estado.dados.obras.filter(function (o) { return (o.produto || '') === produto.id; });
      if (!doProduto.length) return;

      el.lista.appendChild(h('section', { class: 'capitulo' + (produto.id ? '' : ' capitulo--solto') }, [
        h('div', { class: 'capitulo__cabeca' }, [
          h('h2', { class: 'capitulo__nome', text: produto.nome }),
          h('span', { class: 'capitulo__conta', text: doProduto.length + (doProduto.length === 1 ? ' obra' : ' obras') }),
          produto.id ? null : h('span', {
            class: 'capitulo__dica',
            text: 'O caminho da pasta não dizia o produto. Escolha no campo Produto e a obra muda de capítulo.'
          })
        ]),
        h('div', {}, doProduto.map(cartaoObra))
      ]));
    });

    filtrar();
    resumo();
  }

  function filtrar() {
    var termo = (el.busca.value || '').trim().toLowerCase();
    Array.prototype.forEach.call(document.querySelectorAll('.obra'), function (cartao) {
      var casa = !termo || cartao.getAttribute('data-busca').indexOf(termo) > -1;
      if (casa) cartao.removeAttribute('data-oculta'); else cartao.setAttribute('data-oculta', '');
    });
  }

  /* ---------------------------------------------------------------------
     Ordem
     --------------------------------------------------------------------- */

  function mover(obra, passo) {
    var obras = estado.dados.obras;
    var atual = obras.indexOf(obra);
    var alvo = -1;

    for (var i = atual + passo; i >= 0 && i < obras.length; i += passo) {
      if ((obras[i].produto || '') === (obra.produto || '')) { alvo = i; break; }
    }
    if (alvo === -1) return;

    obras[atual] = obras[alvo];
    obras[alvo] = obra;
    sujar();
    desenhar();
  }

  /* Ao trocar o produto, a obra vai para o fim do novo capítulo — senão ela
     reapareceria no meio dele, numa posição que ninguém escolheu. */
  function moverParaFimDoGrupo(obra) {
    var obras = estado.dados.obras;
    obras.splice(obras.indexOf(obra), 1);

    var ultimo = -1;
    obras.forEach(function (o, i) { if ((o.produto || '') === (obra.produto || '')) ultimo = i; });

    if (ultimo === -1) obras.push(obra);
    else obras.splice(ultimo + 1, 0, obra);
  }

  /* ---------------------------------------------------------------------
     Peças: trocar, tirar, acrescentar
     --------------------------------------------------------------------- */

  function apagarArquivos(peca) {
    return api('/api/apagar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ peca: peca })
    });
  }

  function removerPeca(obra, i) {
    var peca = obra.pecas[i];
    if (!confirm('Tirar esta peça da obra ' + obra.nome + '?\n\nO arquivo convertido é apagado agora. O original no Drive não é tocado.')) return;

    apagarArquivos(peca).then(function () {
      obra.pecas.splice(i, 1);
      sujar();
      desenhar();
    }).catch(function (e) { aviso('Não deu para apagar: ' + e.message, true); });
  }

  function trocarPeca(obra, i) {
    var indice = indiceDaPeca(obra.pecas[i]) || (i + 1);
    abrirEscolher({
      titulo: 'Trocar a peça ' + indice + ' de ' + obra.nome,
      maximo: 1,
      pasta: pastaDaObra(obra)
    }).then(function (escolhidos) {
      if (!escolhidos || !escolhidos.length) return;
      return importar(obra, [{ arquivo: escolhidos[0], indice: indice }], true);
    }).catch(erroVisivel);
  }

  function acrescentarPeca(obra) {
    var indice = indiceLivre(obra);
    if (!indice) { aviso('Esta obra já tem as três peças. Troque uma delas.', true); return; }

    abrirEscolher({
      titulo: 'Acrescentar peça a ' + obra.nome,
      maximo: 1,
      pasta: pastaDaObra(obra)
    }).then(function (escolhidos) {
      if (!escolhidos || !escolhidos.length) return;
      return importar(obra, [{ arquivo: escolhidos[0], indice: indice }], false);
    }).catch(erroVisivel);
  }

  /* Converte uma lista de { arquivo, indice } para dentro da obra. Uma de
     cada vez: cada conversão é um ffmpeg, e três ao mesmo tempo só deixam a
     máquina mais lenta. */
  function importar(obra, pedidos, substituindo) {
    var feitos = 0;
    trabalhando('Convertendo ' + pedidos.length + (pedidos.length === 1 ? ' peça…' : ' peças…'), 0, pedidos.length);

    return pedidos.reduce(function (cadeia, pedido) {
      return cadeia.then(function () {
        return api('/api/importar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            arquivo: pedido.arquivo,
            obraId: obra.id,
            indice: pedido.indice,
            alt: alt(obra, pedido.indice)
          })
        }).then(function (r) {
          r.peca._v = Date.now();   /* conforto do editor; não vai para projetos.js */
          obra.pecas = obra.pecas || [];
          var jaTem = -1;
          obra.pecas.forEach(function (p, i) { if (indiceDaPeca(p) === pedido.indice) jaTem = i; });
          if (jaTem > -1) obra.pecas[jaTem] = r.peca; else obra.pecas.push(r.peca);
          obra.pecas.sort(function (a, b) { return indiceDaPeca(a) - indiceDaPeca(b); });
          trabalhando('Convertendo…', ++feitos, pedidos.length);
        });
      });
    }, Promise.resolve()).then(function () {
      trabalhando(null);
      sujar();
      desenhar();
      aviso(substituindo ? 'Peça trocada. Salve para valer no portfólio.' : 'Peça convertida. Salve para valer no portfólio.');
    }).catch(function (e) {
      trabalhando(null);
      throw e;
    });
  }

  function erroVisivel(e) {
    aviso(e && e.message ? e.message : String(e), true);
  }

  /* ---------------------------------------------------------------------
     Obra nova e obra removida
     --------------------------------------------------------------------- */

  function novaObra() {
    var pastaEscolhida = null;

    abrirEscolher({
      titulo: 'Nova obra — escolha a pasta e até três peças',
      maximo: 3,
      aoMudarPasta: function (caminho) { pastaEscolhida = caminho; }
    }).then(function (escolhidos) {
      if (!escolhidos || !escolhidos.length) return;

      var lido = lerPasta(pastaEscolhida || escolhidos[0]);

      return api('/api/id-livre?nome=' + encodeURIComponent(lido.nome)).then(function (r) {
        var obra = {
          id: r.id,
          nome: lido.nome,
          cidade: lido.cidade,
          uf: lido.uf,
          produto: lido.produto,
          perfil: lido.perfil,
          cor: lido.cor,
          origem: lido.origem,
          origemCompleta: pastaEscolhida,
          pecas: []
        };

        estado.dados.obras.push(obra);
        moverParaFimDoGrupo(obra);

        return importar(obra, escolhidos.map(function (arquivo, i) {
          return { arquivo: arquivo, indice: i + 1 };
        }), false).then(function () {
          aviso('“' + obra.nome + '” entrou em ' + produtoDe(obra.produto).nome +
                '. Confira os campos e salve.');
          /* Leva a tela até a obra nova — ela foi para o fim do capítulo
             dela, que quase nunca é o fim da página. */
          var cartao = document.querySelector('.obra[data-id="' + obra.id + '"]');
          if (cartao) cartao.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      });
    }).catch(erroVisivel);
  }

  function removerObra(obra) {
    if (!confirm('Remover a obra ' + obra.nome + ' do portfólio?\n\nAs ' + (obra.pecas || []).length +
                 ' peças convertidas são apagadas agora. O original no Drive não é tocado.')) return;

    Promise.all((obra.pecas || []).map(apagarArquivos)).then(function () {
      estado.dados.obras.splice(estado.dados.obras.indexOf(obra), 1);
      sujar();
      desenhar();
    }).catch(erroVisivel);
  }

  /* ---------------------------------------------------------------------
     Diálogo de escolher mídia
     --------------------------------------------------------------------- */

  function abrirEscolher(opcoes) {
    return new Promise(function (resolve) {
      estado.escolha = {
        maximo: opcoes.maximo || 1,
        escolhidos: [],
        pasta: null,
        resolve: resolve,
        aoMudarPasta: opcoes.aoMudarPasta || function () {}
      };

      el.escolherTitulo.textContent = opcoes.titulo || 'Escolher as peças';
      el.grade.textContent = '';
      el.grade.appendChild(h('p', { class: 'vazio', text: 'Escolha uma pasta à esquerda.' }));
      contaEscolhidos();
      el.escolher.showModal();
      irPara(opcoes.pasta || null);
    });
  }

  function fecharEscolher(valor) {
    var escolha = estado.escolha;
    estado.escolha = null;
    el.escolher.close();
    if (escolha) escolha.resolve(valor);
  }

  function contaEscolhidos() {
    var e = estado.escolha;
    if (!e) return;
    el.conta.textContent = e.escolhidos.length + ' de ' + e.maximo + ' escolhida' + (e.maximo > 1 ? 's' : '');
    el.confirmar.disabled = e.escolhidos.length === 0;
  }

  /* A pasta de origem de uma obra que já existe, em caminho inteiro. Serve
     para o diálogo abrir onde as fotos daquela obra estão, em vez de na
     raiz. Pasta que não existe mais não é erro: o diálogo abre na raiz. */
  function pastaDaObra(obra) {
    if (obra.origemCompleta) return obra.origemCompleta;
    if (!obra.origem || !estado.raiz) return null;
    return estado.raiz + '/' + obra.origem.split('\\').join('/');
  }

  function irPara(caminho, jaTentou) {
    api('/api/pastas' + (caminho ? '?caminho=' + encodeURIComponent(caminho) : ''))
      .then(function (r) {
        if (estado.escolha) {
          estado.escolha.pasta = r.caminho;
          estado.escolha.aoMudarPasta(r.caminho);
        }
        el.caminho.value = r.caminho;

        el.pastas.textContent = '';
        if (r.pai) {
          el.pastas.appendChild(h('button', {
            type: 'button', 'data-subir': true, text: '↑  pasta de cima',
            onclick: function () { irPara(r.pai); }
          }));
        }
        r.pastas.forEach(function (nome) {
          el.pastas.appendChild(h('button', {
            type: 'button', text: nome,
            onclick: function () { irPara(r.caminho + '/' + nome); }
          }));
        });
        if (!r.pastas.length && !r.pai) {
          el.pastas.appendChild(h('p', { class: 'vazio', text: 'Sem subpastas.' }));
        }

        return api('/api/midia?caminho=' + encodeURIComponent(r.caminho));
      })
      .then(mostrarMidia)
      .catch(function (e) {
        /* A pasta guardada numa obra antiga pode ter sido movida ou
           renomeada no Drive. Nesse caso o diálogo abre na raiz em vez de
           mostrar um erro que não ajuda a escolher nada. */
        if (caminho && !jaTentou) return irPara(null, true);
        erroVisivel(e);
      });
  }

  function mostrarMidia(r) {
    el.grade.textContent = '';
    if (!r.itens.length) {
      el.grade.appendChild(h('p', { class: 'vazio', text: 'Nenhuma foto ou vídeo solto nesta pasta. Veja as subpastas ao lado.' }));
      return;
    }

    r.itens.forEach(function (item) {
      var absoluto = r.caminho + '/' + item.nome;
      var quadro = h('div', { class: 'quadro', title: item.nome + ' · ' + item.mb + ' MB' }, [
        h('img', { loading: 'lazy', src: '/api/thumb?arquivo=' + encodeURIComponent(absoluto), alt: item.nome }),
        item.tipo === 'video' ? h('span', { class: 'quadro__video', text: 'vídeo' }) : null,
        h('span', { class: 'quadro__nome', text: item.nome })
      ]);

      quadro.addEventListener('click', function () { alternar(quadro, absoluto); });
      el.grade.appendChild(quadro);
    });
  }

  function alternar(quadro, absoluto) {
    var e = estado.escolha;
    if (!e) return;

    var pos = e.escolhidos.indexOf(absoluto);
    if (pos > -1) {
      e.escolhidos.splice(pos, 1);
    } else {
      if (e.escolhidos.length >= e.maximo) {
        /* Com limite de uma, clicar em outra troca a escolha em vez de
           travar — é o que a mão espera quando está só substituindo. */
        if (e.maximo === 1) e.escolhidos = [];
        else { aviso('São no máximo ' + e.maximo + ' peças por obra.', true); return; }
      }
      e.escolhidos.push(absoluto);
    }

    Array.prototype.forEach.call(el.grade.querySelectorAll('.quadro'), function (q) {
      var nome = q.querySelector('img').alt;
      var caminho = e.pasta + '/' + nome;
      var ordem = e.escolhidos.indexOf(caminho);
      var marca = q.querySelector('.quadro__ordem');
      if (ordem > -1) {
        q.setAttribute('data-escolhido', '');
        if (!marca) q.appendChild(h('span', { class: 'quadro__ordem', text: String(ordem + 1) }));
        else marca.textContent = String(ordem + 1);
      } else {
        q.removeAttribute('data-escolhido');
        if (marca) marca.remove();
      }
    });

    contaEscolhidos();
  }

  /* ---------------------------------------------------------------------
     Salvar
     --------------------------------------------------------------------- */

  function salvar() {
    var copia = JSON.parse(JSON.stringify(estado.dados));
    /* origemCompleta é conforto do editor, não vai para projetos.js. */
    copia.obras.forEach(function (o) { delete o.origemCompleta; });

    el.salvar.disabled = true;
    el.salvar.textContent = 'Salvando…';

    api('/api/portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(copia)
    }).then(function (r) {
      limpar();
      resumo();
      aviso('Salvo: ' + r.obras + ' obras em projetos.js. Recarregue a apresentação para ver.');
    }).catch(function (e) {
      el.salvar.disabled = false;
      el.salvar.textContent = 'Salvar';
      erroVisivel(e);
    });
  }

  /* ---------------------------------------------------------------------
     Ligações
     --------------------------------------------------------------------- */

  el.salvar.addEventListener('click', salvar);
  el.nova.addEventListener('click', novaObra);
  el.busca.addEventListener('input', filtrar);
  el.cancelar.addEventListener('click', function () { fecharEscolher(null); });
  el.confirmar.addEventListener('click', function () {
    fecharEscolher(estado.escolha ? estado.escolha.escolhidos.slice() : null);
  });
  el.ir.addEventListener('click', function () { irPara(el.caminho.value.trim()); });
  el.caminho.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); irPara(el.caminho.value.trim()); }
  });
  el.escolher.addEventListener('cancel', function (e) { e.preventDefault(); fecharEscolher(null); });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); if (estado.sujo) salvar(); }
  });

  /* ---------------------------------------------------------------------
     Começo
     --------------------------------------------------------------------- */

  api('/api/raiz')
    .then(function (r) { estado.raiz = r.raiz; })
    .catch(function () { /* sem raiz o diálogo abre onde o servidor mandar */ });

  api('/api/portfolio').then(function (d) {
    estado.dados = d;
    if (!estado.dados.produtos.length) {
      estado.dados.produtos = [
        { id: 'brise', nome: 'Brise' },
        { id: 'forro', nome: 'Forro' },
        { id: 'revestimento', nome: 'Revestimento' },
        { id: 'deck', nome: 'Deck' },
        { id: 'muxarabi', nome: 'Muxarabi' },
        { id: '', nome: 'Não categorizado' }
      ];
    }
    limpar();
    desenhar();
  }).catch(function (e) {
    el.lista.textContent = '';
    el.lista.appendChild(h('p', { class: 'vazio', text: 'Não deu para ler o portfólio: ' + e.message }));
  });
})();
