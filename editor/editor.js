/* ===========================================================================
   O EDITOR DO PORTFÓLIO — o lado do navegador

   Monta a tela a partir de /api/portfolio, deixa mexer, e devolve tudo de
   uma vez em /api/portfolio no POST. Entre uma coisa e outra ele não grava
   nada sozinho: enquanto o botão Salvar estiver aceso, projetos.js continua
   como estava.

   DOIS LUGARES, UMA TELA
   Esta mesma página roda na máquina de quem tem o Drive montado e publicada
   na Vercel. Ela não sabe em qual dos dois está: pergunta em
   /api/capacidades e se ajusta. O que muda entre um e outro:

                        na máquina              publicada
     de onde vem a peça  pasta do Drive          upload do computador
     quem converte       ffmpeg, no servidor     o próprio navegador
     quando converte     na hora, no disco       ao salvar, junto
     onde grava          projetos.js no disco    um commit no GitHub
     senha               não                     sim, para salvar

   NA MÁQUINA, importar uma foto converte um arquivo no disco na hora (é o
   ffmpeg rodando) e remover uma peça apaga o arquivo convertido. Essas duas
   coisas acontecem na hora porque não dá para desfazer meio caminho de uma
   conversão.

   PUBLICADO, nada toca em nada até o Salvar: a foto convertida fica na
   memória da página e sobe junto com o resto, num commit só. É o que evita
   um redeploy por foto — e o que torna o Salvar a única coisa que publica.

   Script clássico, sem módulo e sem dependência, como o resto do projeto.
   ======================================================================== */

(function () {
  'use strict';

  var estado = {
    cap: null,       /* o que este lugar sabe fazer */
    dados: null,
    raiz: null,      /* onde o navegador de pastas começa */
    senha: '',       /* só existe no modo publicado */
    autor: '',
    sujo: false,
    escolha: null,   /* o que o diálogo de mídia está resolvendo */

    /* Só no modo publicado: o que ainda não subiu. */
    pendentes: {},   /* caminho da peça -> { base64, dataUrl, bytes } */
    removidos: []    /* caminhos de peça a apagar no commit */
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
    trabalhandoBarra: document.querySelector('[data-trabalhando-barra]'),

    barraCaminho: document.querySelector('[data-barra-caminho]'),
    corpoNavegar: document.querySelector('[data-corpo-navegar]'),
    corpoEnviar: document.querySelector('[data-corpo-enviar]'),
    solta: document.querySelector('[data-solta]'),
    soltaAviso: document.querySelector('[data-solta-aviso]'),
    arquivos: document.querySelector('[data-arquivos]'),
    enviadas: document.querySelector('[data-enviadas]'),

    portao: document.querySelector('[data-portao]'),
    portaoForm: document.querySelector('[data-portao-form]'),
    portaoNome: document.querySelector('[data-portao-nome]'),
    portaoSenha: document.querySelector('[data-portao-senha]'),
    portaoErro: document.querySelector('[data-portao-erro]'),
    portaoPular: document.querySelector('[data-portao-pular]')
  };

  var MAIOR_LADO = 2560;       /* o mesmo que o ffmpeg usa na máquina */
  var QUALIDADE = 0.82;

  /* ---------------------------------------------------------------------
     Conversa com o servidor
     --------------------------------------------------------------------- */

  /* O vercel.json deste projeto tem `trailingSlash: true`, e isso faz a
     Vercel redirecionar caminho sem barra para caminho com barra. Se isso
     valer também para /api/, a rota certa é /api/portfolio/ — se não valer,
     é /api/portfolio. Em vez de apostar, o editor descobre na primeira
     chamada e usa a forma que respondeu dali em diante.

     Ver "A barra no fim da URL" no README: é um problema que só nasce no
     deploy, e já mordeu este projeto uma vez. */
  var sufixo = '';

  function descobrirSufixo() {
    return fetch('/api/capacidades').then(function (r) {
      /* Na Vercel deste projeto a chamada SEM barra funciona, mas por um
         desvio: o `trailingSlash` manda um 308 para a forma com barra. O
         fetch segue sozinho e o POST sobrevive (308 preserva método e
         corpo) — mas então toda chamada daqui para a frente pagaria uma ida
         e volta a mais. Vendo que houve desvio, o editor passa a usar
         direto a forma que o servidor quer. */
      if (r.ok) {
        if (r.redirected && /\/$/.test(new URL(r.url).pathname)) sufixo = '/';
        return r.json();
      }
      return fetch('/api/capacidades/').then(function (r2) {
        if (!r2.ok) throw new Error('a API não respondeu nem com barra nem sem (' + r.status + ')');
        sufixo = '/';
        return r2.json();
      });
    });
  }

  function api(rota, opcoes) {
    opcoes = opcoes || {};
    if (sufixo && rota.indexOf('?') === -1 && rota.slice(-1) !== '/') rota += sufixo;
    /* A senha viaja num cabeçalho, e não na URL: URL fica no histórico do
       navegador e no log de quem serve. */
    if (estado.senha) {
      opcoes.headers = Object.assign({ 'X-Portfolio-Senha': estado.senha }, opcoes.headers || {});
    }
    return fetch(rota, opcoes).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (corpo) {
        if (!r.ok || corpo.erro) throw new Error(corpo.erro || ('falhou: ' + r.status));
        return corpo;
      });
    });
  }

  function podeSalvar() {
    return !estado.cap.precisaSenha || Boolean(estado.senha);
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
    el.salvar.disabled = !podeSalvar();
    el.salvar.textContent = podeSalvar() ? 'Salvar' : 'Precisa da senha';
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

  /* Campo de frase, e não de dado: cresce com o que for escrito. É o único
     texto livre da ficha, então vale dar espaço em vez de uma linha só. */
  function campoLongo(rotulo, valor, dica, aoMudar) {
    var area = h('textarea', {
      rows: '2',
      placeholder: dica || '',
      oninput: function () {
        aoMudar(area.value);
        area.style.height = 'auto';
        area.style.height = area.scrollHeight + 'px';
      }
    });
    area.value = valor == null ? '' : valor;

    return h('label', { class: 'campo campo--longo' }, [
      h('span', { class: 'campo__rotulo', text: rotulo }),
      area
    ]);
  }

  /* De onde sai a imagem de um quadro da lista.

     Na máquina, de uma miniatura que o servidor gera: a lista mostra 117
     quadros de 100 px, e baixar 2560 px em cada um deixaria o editor pesado
     à toa. Publicado não há quem gere miniatura, então vem o arquivo
     publicado mesmo — que a Vercel serve com cache de um ano.

     Peça que ainda não subiu aparece da memória, pela própria data URL. */
  function urlDaPeca(fonte, peca) {
    var pendente = estado.pendentes[fonte];
    if (pendente) return pendente.dataUrl;

    if (estado.cap.miniaturaPelaApi) {
      return '/api/peca?rel=' + encodeURIComponent(fonte) + (peca && peca._v ? '&v=' + peca._v : '');
    }
    return '/decks/portfolio-de-obras/' + fonte;
  }

  function cartaoPeca(obra, peca, i) {
    var fonte = peca.poster || peca.src;
    return h('div', { class: 'peca' }, [
      h('img', {
        loading: 'lazy',
        src: urlDaPeca(fonte, peca),
        alt: peca.alt || ''
      }),
      estado.pendentes[fonte] ? h('span', { class: 'peca__marca peca__marca--nova', text: 'a subir' }) : null,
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

    var busca = [obra.nome, obra.cidade, obra.uf, obra.perfil, obra.cor, obra.observacao]
      .join(' ').toLowerCase();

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
        campoLongo(
          'Observação (opcional)',
          obra.observacao,
          'Como a solução foi aplicada nesta obra. Em branco, nada aparece no slide.',
          function (v) { obra.observacao = v; sujar(); }
        ),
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
    /* Publicado, nada é apagado agora: quem tira os arquivos é o commit do
       Salvar. Até lá, recarregar a página desfaz tudo.

       Peça que ainda não subiu some da fila e pronto — pedir ao GitHub para
       apagar um arquivo que nunca existiu daria erro. */
    if (estado.cap.gravaEm === 'github') {
      [peca.src, peca.video, peca.poster].filter(Boolean).forEach(function (rel) {
        if (estado.pendentes[rel]) { delete estado.pendentes[rel]; return; }
        if (estado.removidos.indexOf(rel) === -1) estado.removidos.push(rel);
      });
      return Promise.resolve({ ok: true });
    }

    return api('/api/apagar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ peca: peca })
    });
  }

  function quandoApaga() {
    return estado.cap.gravaEm === 'github'
      ? 'Os arquivos saem no próximo Salvar. Até lá, recarregar a página desfaz.'
      : 'O arquivo convertido é apagado agora. O original no Drive não é tocado.';
  }

  function removerPeca(obra, i) {
    var peca = obra.pecas[i];
    if (!confirm('Tirar esta peça da obra ' + obra.nome + '?\n\n' + quandoApaga())) return;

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
  /* ---------------------------------------------------------------------
     Converter no navegador — só no modo publicado

     Lá não há ffmpeg: quem encolhe a foto e a transforma em WebP é o próprio
     navegador, por canvas. O resultado é equivalente ao que o ffmpeg faz na
     máquina (2560 px no maior lado, qualidade 0,82), e é o que faz uma foto
     de 8 MB caber nos poucos megabytes que a função aceita por envio.

     Vídeo o navegador não converte. Ele sobe como veio — e é por isso que
     quase sempre não cabe. Ver o aviso em `peloComputador`.
     --------------------------------------------------------------------- */

  function blobParaBase64(blob) {
    return new Promise(function (ok, falha) {
      var leitor = new FileReader();
      leitor.onload = function () {
        var dataUrl = String(leitor.result);
        ok({ dataUrl: dataUrl, base64: dataUrl.slice(dataUrl.indexOf(',') + 1), bytes: blob.size });
      };
      leitor.onerror = function () { falha(new Error('não deu para codificar o arquivo')); };
      leitor.readAsDataURL(blob);
    });
  }

  function desenhaEmTela(fonte, larguraNatural, alturaNatural) {
    var escala = Math.min(1, MAIOR_LADO / Math.max(larguraNatural, alturaNatural));
    var w = Math.max(1, Math.round(larguraNatural * escala));
    var h = Math.max(1, Math.round(alturaNatural * escala));
    var tela = document.createElement('canvas');
    tela.width = w;
    tela.height = h;
    tela.getContext('2d').drawImage(fonte, 0, 0, w, h);

    return new Promise(function (ok, falha) {
      tela.toBlob(function (blob) {
        if (!blob) return falha(new Error('o navegador não conseguiu converter esta imagem'));
        blobParaBase64(blob).then(function (r) {
          ok({ base64: r.base64, dataUrl: r.dataUrl, bytes: r.bytes, w: w, h: h });
        }, falha);
      }, 'image/webp', QUALIDADE);
    });
  }

  function converterFoto(arquivo) {
    return blobParaBase64(arquivo).then(function (lido) {
      return new Promise(function (ok, falha) {
        var img = new Image();
        img.onload = function () { desenhaEmTela(img, img.naturalWidth, img.naturalHeight).then(ok, falha); };
        img.onerror = function () { falha(new Error('não deu para abrir ' + arquivo.name)); };
        img.src = lido.dataUrl;
      });
    });
  }

  /* O poster do vídeo sai de um quadro um segundo adiante — o primeiro
     quadro de vídeo de obra costuma ser a câmera ainda ajustando a luz. */
  function posterDoVideo(arquivo) {
    return new Promise(function (ok, falha) {
      var endereco = URL.createObjectURL(arquivo);
      var filme = document.createElement('video');
      filme.preload = 'metadata';
      filme.muted = true;
      filme.playsInline = true;

      function desiste(motivo) { URL.revokeObjectURL(endereco); falha(new Error(motivo)); }

      filme.onloadeddata = function () {
        try { filme.currentTime = Math.min(1, (filme.duration || 2) / 2); }
        catch (e) { desiste('não deu para posicionar o vídeo'); }
      };
      filme.onseeked = function () {
        desenhaEmTela(filme, filme.videoWidth, filme.videoHeight).then(function (r) {
          URL.revokeObjectURL(endereco);
          ok(r);
        }, function (e) { desiste(e.message); });
      };
      filme.onerror = function () { desiste('não deu para ler ' + arquivo.name); };
      filme.src = endereco;
    });
  }

  function megabytes(n) { return (n / 1048576).toFixed(1) + ' MB'; }

  /* Uma peça vinda do computador de quem edita, já convertida e guardada na
     fila do próximo Salvar. */
  function peloComputador(obra, arquivo, indice) {
    var n = (indice < 10 ? '0' : '') + indice;
    var relFoto = 'img/' + obra.id + '/' + n + '.webp';
    var ehVideo = /^video\//.test(arquivo.type) || /\.(mp4|mov|m4v)$/i.test(arquivo.name);

    if (!ehVideo) {
      return converterFoto(arquivo).then(function (r) {
        guardaPendente(relFoto, r);
        return { src: relFoto, alt: alt(obra, indice), w: r.w, h: r.h, _v: Date.now() };
      });
    }

    if (!/\.mp4$/i.test(arquivo.name)) {
      return Promise.reject(new Error(
        'Por aqui só entra vídeo .mp4 — um .mov precisa ser convertido antes, e quem ' +
        'converte é o editor que roda na máquina com o Drive.'));
    }

    var teto = (estado.cap.limiteEnvioMB || 3) * 1048576;
    if (arquivo.size > teto) {
      return Promise.reject(new Error(
        'Este vídeo tem ' + megabytes(arquivo.size) + ', e por aqui cabe no máximo ' +
        estado.cap.limiteEnvioMB + ' MB por envio — é um limite da Vercel, não do editor. ' +
        'Vídeo de obra quase sempre passa disso: acrescente-o pelo editor da máquina, ' +
        'que converte antes de guardar.'));
    }

    var relVideo = 'video/' + obra.id + '/' + n + '.mp4';
    return posterDoVideo(arquivo).then(function (poster) {
      guardaPendente(relFoto, poster);
      return blobParaBase64(arquivo).then(function (filme) {
        guardaPendente(relVideo, filme);
        return { video: relVideo, poster: relFoto, alt: alt(obra, indice), w: poster.w, h: poster.h, _v: Date.now() };
      });
    });
  }

  function guardaPendente(caminho, conteudo) {
    estado.pendentes[caminho] = {
      base64: conteudo.base64,
      dataUrl: conteudo.dataUrl,
      bytes: conteudo.bytes
    };
    /* Se esta peça estava marcada para sair, ela volta: o arquivo novo toma
       o lugar do antigo no mesmo caminho. */
    var saiu = estado.removidos.indexOf(caminho);
    if (saiu > -1) estado.removidos.splice(saiu, 1);
  }

  function pesoPendente() {
    return Object.keys(estado.pendentes)
      .reduce(function (n, k) { return n + (estado.pendentes[k].bytes || 0); }, 0);
  }

  /* ---------------------------------------------------------------------
     Importar — o mesmo gesto nos dois modos, caminhos diferentes por baixo
     --------------------------------------------------------------------- */

  function importar(obra, pedidos, substituindo) {
    var feitos = 0;
    trabalhando('Convertendo ' + pedidos.length + (pedidos.length === 1 ? ' peça…' : ' peças…'), 0, pedidos.length);

    return pedidos.reduce(function (cadeia, pedido) {
      return cadeia.then(function () {
        var pronta = estado.cap.podeEnviar
          ? peloComputador(obra, pedido.arquivo, pedido.indice).then(function (peca) { return { peca: peca }; })
          : api('/api/importar', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                arquivo: pedido.arquivo,
                obraId: obra.id,
                indice: pedido.indice,
                alt: alt(obra, pedido.indice)
              })
            });

        return pronta.then(function (r) {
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

  /* Id livre para a obra nova. Na máquina quem decide é o servidor, que vê o
     projetos.js do disco; publicado, decide-se aqui mesmo, olhando a lista
     que já está carregada — é a mesma conta. */
  function idLivre(nome) {
    if (estado.cap.podeNavegar) {
      return api('/api/id-livre?nome=' + encodeURIComponent(nome)).then(function (r) { return r.id; });
    }

    var base = String(nome || 'obra')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'obra';

    var usados = {};
    estado.dados.obras.forEach(function (o) { usados[o.id] = true; });

    var id = base, n = 2;
    while (usados[id]) id = base + '-' + n++;
    return Promise.resolve(id);
  }

  function novaObra() {
    var pastaEscolhida = null;

    abrirEscolher({
      titulo: estado.cap.podeEnviar
        ? 'Nova obra — escolha até três peças do seu computador'
        : 'Nova obra — escolha a pasta e até três peças',
      maximo: 3,
      aoMudarPasta: function (caminho) { pastaEscolhida = caminho; }
    }).then(function (escolhidos) {
      if (!escolhidos || !escolhidos.length) return;

      /* Na máquina, o nome da pasta do Drive preenche quase a ficha inteira.
         Publicado não há pasta: a obra nasce com o nome que a pessoa digita e
         o resto em branco, em Não categorizado — que é a mesma regra de
         sempre, já que nenhum caminho afirmou o produto. */
      var lido;
      if (estado.cap.podeNavegar) {
        lido = lerPasta(pastaEscolhida || escolhidos[0]);
      } else {
        var digitado = (prompt('Nome da obra, como vai aparecer no slide:') || '').trim();
        if (!digitado) return;
        lido = { nome: digitado, cidade: '', uf: '', produto: '', perfil: '', cor: 'a confirmar', origem: '' };
      }

      return idLivre(lido.nome).then(function (idNovo) {
        var r = { id: idNovo };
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
    if (!confirm('Remover a obra ' + obra.nome + ' do portfólio?\n\nSão ' + (obra.pecas || []).length +
                 ' peças. ' + quandoApaga())) return;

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
      contaEscolhidos();
      el.escolher.showModal();

      /* Publicado, a pasta do Drive não existe: a peça vem do computador de
         quem edita. Na máquina é o contrário. Nunca os dois. */
      if (estado.cap.podeEnviar) {
        el.barraCaminho.hidden = true;
        el.corpoNavegar.hidden = true;
        el.corpoEnviar.hidden = false;
        el.arquivos.value = '';
        el.enviadas.textContent = '';
        el.enviadas.appendChild(h('p', { class: 'vazio', text: 'Nenhuma peça escolhida ainda.' }));
        el.soltaAviso.textContent = 'Foto vira WebP de ' + MAIOR_LADO + ' px aqui mesmo, no navegador. ' +
          'Vídeo sobe como está, e por isso só cabe até ' + (estado.cap.limiteEnvioMB || 3) + ' MB.';
        return;
      }

      el.barraCaminho.hidden = false;
      el.corpoNavegar.hidden = false;
      el.corpoEnviar.hidden = true;
      el.grade.textContent = '';
      el.grade.appendChild(h('p', { class: 'vazio', text: 'Escolha uma pasta à esquerda.' }));
      irPara(opcoes.pasta || null);
    });
  }

  /* ---- O lado do upload ------------------------------------------------- */

  function recebeArquivos(lista) {
    var escolha = estado.escolha;
    if (!escolha) return;

    var entram = Array.prototype.slice.call(lista).filter(function (a) {
      return /^(image|video)\//.test(a.type) || /\.(jpe?g|png|webp|heic|mp4|mov)$/i.test(a.name);
    });

    if (!entram.length) {
      aviso('Esses arquivos não são foto nem vídeo.', true);
      return;
    }

    entram.forEach(function (arquivo) {
      if (escolha.escolhidos.length >= escolha.maximo) {
        if (escolha.maximo === 1) escolha.escolhidos = [];
        else return;
      }
      escolha.escolhidos.push(arquivo);
    });

    mostrarEscolhidosDoComputador();
    contaEscolhidos();
  }

  function mostrarEscolhidosDoComputador() {
    var escolha = estado.escolha;
    el.enviadas.textContent = '';

    if (!escolha.escolhidos.length) {
      el.enviadas.appendChild(h('p', { class: 'vazio', text: 'Nenhuma peça escolhida ainda.' }));
      return;
    }

    escolha.escolhidos.forEach(function (arquivo, i) {
      var quadro = h('div', { class: 'quadro', 'data-escolhido': true, title: arquivo.name }, [
        h('img', { alt: arquivo.name }),
        h('span', { class: 'quadro__ordem', text: String(i + 1) }),
        h('span', { class: 'quadro__nome', text: arquivo.name + ' · ' + megabytes(arquivo.size) })
      ]);

      /* Prévia local, sem subir nada: é o próprio arquivo na memória. */
      var endereco = URL.createObjectURL(arquivo);
      quadro.querySelector('img').src = endereco;
      quadro.querySelector('img').addEventListener('load', function () { URL.revokeObjectURL(endereco); });

      quadro.addEventListener('click', function () {
        escolha.escolhidos.splice(i, 1);
        mostrarEscolhidosDoComputador();
        contaEscolhidos();
      });

      el.enviadas.appendChild(quadro);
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
    if (!podeSalvar()) { abrirPortao('Para salvar, a senha.'); return; }

    var copia = JSON.parse(JSON.stringify(estado.dados));
    /* Conforto do editor, não vai para projetos.js. */
    copia.obras.forEach(function (o) {
      delete o.origemCompleta;
      (o.pecas || []).forEach(function (p) { delete p._v; });
    });

    /* As peças que ainda não subiram viajam junto, no mesmo envio: um
       commit por salvamento, e não um por foto. Na máquina esta lista é
       sempre vazia — lá a conversão já gravou no disco. */
    var arquivos = Object.keys(estado.pendentes).map(function (caminho) {
      return { caminho: caminho, base64: estado.pendentes[caminho].base64 };
    });

    el.salvar.disabled = true;
    el.salvar.textContent = arquivos.length ? 'Enviando…' : 'Salvando…';
    trabalhando(arquivos.length
      ? 'Enviando ' + arquivos.length + ' arquivo(s) e salvando…'
      : 'Salvando…', 0, 0);

    api('/api/portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dados: copia,
        arquivos: arquivos,
        remover: estado.removidos.slice(),
        autor: estado.autor
      })
    }).then(function (r) {
      trabalhando(null);
      estado.pendentes = {};
      estado.removidos = [];
      limpar();
      resumo();
      desenhar();
      aviso(r.aviso || ('Salvo: ' + r.obras + ' obras em projetos.js. Recarregue a apresentação para ver.'));
    }).catch(function (e) {
      trabalhando(null);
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

  /* Upload: pelo botão e arrastando. */
  el.arquivos.addEventListener('change', function () { recebeArquivos(el.arquivos.files); });
  el.solta.addEventListener('dragover', function (e) {
    e.preventDefault();
    el.solta.setAttribute('data-sobre', '');
  });
  el.solta.addEventListener('dragleave', function () { el.solta.removeAttribute('data-sobre'); });
  el.solta.addEventListener('drop', function (e) {
    e.preventDefault();
    el.solta.removeAttribute('data-sobre');
    recebeArquivos(e.dataTransfer.files);
  });

  /* ---------------------------------------------------------------------
     O portão — só no modo publicado
     --------------------------------------------------------------------- */

  var CHAVE = 'lesco-portfolio-editor';

  function lembrado() {
    try { return JSON.parse(sessionStorage.getItem(CHAVE) || 'null'); } catch (e) { return null; }
  }

  function lembrar(nome, senha) {
    /* sessionStorage, e não localStorage: fechou a aba, a senha some. Num
       computador compartilhado isso importa. */
    try { sessionStorage.setItem(CHAVE, JSON.stringify({ nome: nome, senha: senha })); } catch (e) { /* tudo bem */ }
  }

  function abrirPortao(motivo) {
    el.portao.hidden = false;
    el.portaoErro.hidden = !motivo;
    el.portaoErro.textContent = motivo || '';
    el.portaoSenha.focus();
  }

  function fecharPortao() {
    el.portao.hidden = true;
  }

  el.portaoPular.addEventListener('click', function () {
    fecharPortao();
    aviso('Entrou só para olhar. Para salvar, recarregue a página e informe a senha.');
  });

  el.portaoForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var senha = el.portaoSenha.value;
    if (!senha) return;

    estado.senha = senha;
    estado.autor = el.portaoNome.value.trim();

    /* Confere agora, e não na hora de salvar: descobrir que a senha estava
       errada depois de meia hora de edição seria cruel. `conferir` faz a
       função parar depois de olhar a senha — sem isto, entrar gravaria um
       commit vazio e dispararia um redeploy a cada login. */
    el.portaoErro.hidden = true;
    api('/api/portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conferir: true })
    }).then(function () {
      lembrar(estado.autor, senha);
      fecharPortao();
      limpar();
      aviso('');
    }).catch(function (erro) {
      estado.senha = '';
      abrirPortao(/senha/i.test(erro.message) ? 'Senha incorreta.' : erro.message);
    });
  });

  /* ---------------------------------------------------------------------
     Começo

     A ordem importa: primeiro o editor descobre ONDE está, porque é isso
     que decide se ele pede senha, se navega numa pasta ou se recebe upload.
     --------------------------------------------------------------------- */

  var PRODUTOS_PADRAO = [
    { id: 'brise', nome: 'Brise' },
    { id: 'forro', nome: 'Forro' },
    { id: 'revestimento', nome: 'Revestimento' },
    { id: 'deck', nome: 'Deck' },
    { id: 'muxarabi', nome: 'Muxarabi' },
    { id: '', nome: 'Não categorizado' }
  ];

  descobrirSufixo().then(function (cap) {
    estado.cap = cap;
    document.body.setAttribute('data-modo', cap.modo);

    if (cap.aviso) aviso(cap.aviso, !cap.configurado);

    if (cap.podeNavegar) {
      api('/api/raiz')
        .then(function (r) { estado.raiz = r.raiz; })
        .catch(function () { /* sem raiz, o diálogo abre onde o servidor mandar */ });
    }

    return api('/api/portfolio');
  }).then(function (d) {
    estado.dados = d;
    if (!estado.dados.produtos || !estado.dados.produtos.length) {
      estado.dados.produtos = PRODUTOS_PADRAO;
    }
    limpar();
    desenhar();

    if (estado.cap.precisaSenha) {
      var guardado = lembrado();
      if (guardado && guardado.senha) {
        estado.senha = guardado.senha;
        estado.autor = guardado.nome || '';
        el.portaoNome.value = estado.autor;
      } else {
        abrirPortao('');
      }
    }
  }).catch(function (e) {
    el.lista.textContent = '';
    el.lista.appendChild(h('p', { class: 'vazio', text: 'Não deu para ler o portfólio: ' + e.message }));
  });
})();
