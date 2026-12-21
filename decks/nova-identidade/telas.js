/* ===========================================================================
   AS TELAS DA NOVA IDENTIDADE

   Layouts só desta apresentação, somados aos do motor em window.DeckLayouts.
   O palco mede 1920 × 1080, igual à página do manual, então o que vem dele
   entra nas mesmas coordenadas.

   Movimento, conforme MOTION.md §4 do MOTION-STATION: barra se estende pelo
   próprio eixo a partir do lado que carrega a massa. Não quica e não gira.
   ======================================================================== */
(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  var V = global.NI_VETORES;
  if (!L || !V) throw new Error('telas.js precisa vir depois de engine/layouts.js e vetores.js');

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/\n/g, '<br>');
  }

  function tela(classe, html) {
    var no = document.createElement('div');
    no.className = 'ni ' + classe;
    no.innerHTML = html;
    return no;
  }

  function cabeco(s) {
    return s.cabeco ? '<div class="ni-cabeco">' + esc(s.cabeco) + '</div>' : '';
  }

  function titulo(t, extra) {
    return '<h2 class="ni-titulo ' + (extra || '') + '" data-anim="mask">' + esc(t) + '</h2>';
  }

  function img(src, alt, foco) {
    return '<img src="' + src + '" alt="' + esc(alt) + '"' +
      (foco ? ' style="object-position:' + foco + '"' : '') + '>';
  }

  function foto(m) {
    return '<div class="ni-foto" data-anim="abre">' + img(m.src, m.alt, m.foco) + '</div>';
  }

  /* Pares [título, texto] lado a lado. */
  function pares(classe, itens) {
    return '<div class="' + classe + '">' + itens.map(function (i) {
      return '<div data-anim><h3>' + esc(i[0]) + '</h3><p>' + esc(i[1]) + '</p></div>';
    }).join('') + '</div>';
  }

  function lista(itens) {
    return '<ul>' + itens.map(function (t) {
      return '<li data-anim="slide">' + esc(t) + '</li>';
    }).join('') + '</ul>';
  }

  function paragrafos(classe, textos) {
    return '<div class="' + classe + '" data-anim>' + textos.map(function (p) {
      return '<p>' + esc(p) + '</p>';
    }).join('') + '</div>';
  }

  /* O logo em partes: as quatro barras na ordem em que se leem, de cima para
     baixo, cada uma crescendo do lado que tem massa; depois letras e ®. */
  /* Índices de V.logo: 0 e 1 o ®, 2 a 5 as barras, 6 L, 7 E, 8 C, 9 S, 10 O. */
  var BARRAS = [[5, 'dir'], [4, 'esq'], [2, 'dir'], [3, 'esq']];

  function logo(alt) {
    var barras = BARRAS.map(function (b, i) {
      return '<path class="lg-barra lg-barra--' + b[1] + '" style="--n:' + i + '" d="' + V.logo[b[0]] + '"/>';
    }).join('');
    var letras = [6, 7, 9, 8, 10].map(function (n, i) {
      return '<path class="lg-letra" style="--n:' + i + '" d="' + V.logo[n] + '"/>';
    }).join('');
    return '<svg class="lg" viewBox="0 0 978.85 172.38" role="img" aria-label="' + esc(alt || 'Logo novo da Lesco') + '">' +
      '<g class="lg-simbolo">' + barras + '</g><g class="lg-nome">' + letras + '</g>' +
      '<g class="lg-r"><path d="' + V.logo[0] + '"/><path d="' + V.logo[1] + '"/></g></svg>';
  }

  function simbolo() {
    return '<svg class="lg" viewBox="0 9.8 151.8 162.6" aria-hidden="true">' +
      BARRAS.map(function (b) { return '<path d="' + V.logo[b[0]] + '"/>'; }).join('') + '</svg>';
  }

  /* Capa: o símbolo deitado e repetido em quatro módulos, dois em cima e
     dois embaixo, espelhados na vertical, de modo que as colunas finas de
     um módulo continuam nas do outro. Desenho do print de 18/12/2026.
     Cada módulo tem 1,961 × o símbolo (151 de altura vira 297 px). No print
     as duas barras do meio estão 4,7 unidades mais perto da barra fina do
     que no símbolo; é isso que faz as colunas de cima e de baixo se
     encontrarem, então o deslocamento fica aqui. */
  var MODULO = 1.961;
  var CAPA = [
    // [x, y, de onde cresce, transformação do símbolo deitado]
    [197, 277.5, 'cima', 'matrix(0,-1,-1,0,162.1,151.36)'],
    [581, 277.5, 'cima', 'matrix(0,-1,-1,0,162.1,151.36)'],
    [359, 574.3, 'baixo', 'matrix(0,1,-1,0,162.1,0)'],
    [743, 574.3, 'baixo', 'matrix(0,1,-1,0,162.1,0)']
  ];
  /* Ordem do arquivo do símbolo: 0 terceira barra, 1 barra fina, 2 segunda, 3 primeira. */
  var MEIO = { 0: 1, 2: 1 };

  L['ni-capa'] = { tone: 'ink', transition: 'fade', render: function (s) {
    var modulos = CAPA.map(function (m, i) {
      return '<g class="ni-capa__modulo ni-capa__modulo--' + m[2] + '" style="--n:' + i + '">' +
        '<g transform="translate(' + m[0] + ' ' + m[1] + ') scale(' + MODULO + ')"><g transform="' + m[3] + '">' +
        V.simbolo.map(function (d, k) {
          return '<path' + (MEIO[k] ? ' transform="translate(0 4.7)"' : '') + ' d="' + d + '"/>';
        }).join('') + '</g></g></g>';
    }).join('');
    return tela('ni-capa', '<svg class="ni-capa__grafismo" viewBox="0 0 1920 1080" aria-hidden="true">' + modulos + '</svg>' +
      logo('Lesco') + '<p class="ni-capa__ano" data-anim>' + esc(s.ano) + '</p>' +
      '<h1 class="ni-oculto">' + esc(s.title) + '</h1>');
  } };

  /* Declaração à esquerda, imagem sangrada à direita */
  L['ni-mudar'] = { tone: 'ink', transition: 'fade', render: function (s) {
    return tela('ni-mudar', img(s.src, s.alt) + cabeco(s) + titulo(s.title, 'ni-titulo--g') +
      paragrafos('ni-mudar__texto', s.texto));
  } };

  /* Duas metades com foto e frase */
  L['ni-metades'] = { tone: 'ink', transition: 'fade', render: function (s) {
    return tela('ni-metades', s.media.map(function (m, i) {
      return '<div class="ni-metade ni-metade--' + (i + 1) + '">' + img(m.src, m.alt) +
        '<p>' + esc(m.frase) + '</p></div>';
    }).join(''));
  } };

  /* É / não é */
  L['ni-ser'] = { render: function (s) {
    function lado(c, n) {
      return '<div class="ni-ser__lado ni-ser__lado--' + n + '">' + titulo(c.titulo) + lista(c.itens) + '</div>';
    }
    return tela('ni-ser', lado(s.sim, 1) + lado(s.nao, 2));
  } };

  /* Para quem */
  L['ni-publico'] = { render: function (s) {
    return tela('ni-publico', cabeco(s) + titulo(s.title, 'ni-titulo--g') + lista(s.itens));
  } };

  /* A página 11 do manual, inteira */
  L['ni-ripas'] = { tone: 'ink', transition: 'curtain', render: function (s) {
    var no = tela('ni-ripas', V.ripas);
    no.setAttribute('role', 'img');
    no.setAttribute('aria-label', s.alt);
    return no;
  } };

  /* Manifesto */
  L['ni-manifesto'] = { tone: 'ink', render: function (s) {
    return tela('ni-manifesto', cabeco(s) +
      '<div class="ni-manifesto__frases">' + s.frases.map(function (f) {
        return '<p data-anim="mask"><span>' + esc(f[0]) + '</span><br>' + esc(f[1]) + '</p>';
      }).join('') + '</div>' + paragrafos('ni-manifesto__texto', s.texto));
  } };

  /* O logo, sozinho */
  L['ni-logo'] = { tone: 'ink', transition: 'fade', render: function (s) {
    return tela('ni-logo', logo(s.alt));
  } };

  /* Antes e depois */
  L['ni-antes'] = { render: function (s) {
    return tela('ni-antes',
      '<div class="ni-antes__lado">' + cabeco({ cabeco: s.antes.rotulo }) + img(s.antes.src, s.antes.alt) + '</div>' +
      '<div class="ni-antes__lado ni-antes__lado--novo">' + cabeco({ cabeco: s.depois.rotulo }) + logo(s.depois.alt) + '</div>');
  } };

  /* O símbolo explicado */
  L['ni-simbolo'] = { render: function (s) {
    return tela('ni-simbolo', cabeco(s) + titulo(s.title) + logo() + pares('ni-tres', s.itens));
  } };

  /* A construção das letras: página 3 do manual */
  L['ni-letras'] = { tone: 'ink', render: function (s) {
    return tela('ni-letras', V.construcao + cabeco(s) + titulo(s.title) + pares('ni-duas', s.itens));
  } };

  /* Versões do logo */
  L['ni-versoes'] = { render: function (s) {
    return tela('ni-versoes', cabeco(s) + titulo(s.title) + '<div class="ni-versoes__grade">' +
      s.itens.map(function (v) {
        return '<figure class="' + (v.classe || '') + '" data-anim><div>' +
          (v.simbolo ? simbolo() : img(v.src, v.nome)) +
          '</div><figcaption>' + esc(v.nome) + '</figcaption></figure>';
      }).join('') + '</div>');
  } };

  /* Paleta: as formas da página 7 do manual, cada uma com o seu hex */
  function cor(hex) {
    var forma = V.formas.filter(function (f) { return f[0].toUpperCase() === hex.toUpperCase(); })[0];
    var b = forma[2];
    return '<div class="ni-cor" data-anim><svg viewBox="' +
      [b[0], b[1], b[2] - b[0], b[3] - b[1]].join(' ') + '" aria-hidden="true">' +
      '<path fill="' + forma[0] + '" d="' + forma[1] + '"/></svg><span>' + hex + '</span></div>';
  }

  L['ni-paleta'] = { tone: 'ink', render: function (s) {
    return tela('ni-paleta', cabeco(s) + titulo(s.title, 'ni-titulo--g') +
      '<div class="ni-paleta__grade">' + s.familias.map(function (f) {
        return '<div class="ni-paleta__linha"><span class="ni-paleta__nome" data-anim>' + esc(f[0]) + '</span>' +
          f[1].map(cor).join('') + '</div>';
      }).join('') + '</div>' +
      '<div class="ni-apoio">' + s.apoio.map(function (a) {
        return '<div data-anim><i style="background:' + a.cor + '"></i><b>' + esc(a.nome) + '</b><span>' + a.cor +
          '</span><p>' + esc(a.texto) + '</p></div>';
      }).join('') + '</div>');
  } };

  /* Tipografia */
  L['ni-tipo'] = { render: function (s) {
    return tela('ni-tipo', s.fontes.map(function (f, i) {
      return '<div class="ni-tipo__lado ni-tipo__lado--' + (i + 1) + '"><div class="ni-tipo__aa" data-anim="mask">Aa</div>' +
        '<h3 data-anim>' + esc(f.nome) + '</h3><p data-anim>' + esc(f.uso) + '</p>' +
        '<p class="ni-tipo__alfabeto" data-anim>' + esc(f.alfabeto) + '</p></div>';
    }).join(''));
  } };

  /* Grafismo: as bandas da página 6 do manual */
  L['ni-grafismo'] = { tone: 'ink', transition: 'fade', render: function (s) {
    return tela('ni-grafismo', '<svg class="ni-bandas" viewBox="0 0 1920 1080" aria-hidden="true">' +
      V.bandas.map(function (b, i) { return '<path style="--n:' + i + '" d="' + b + '"/>'; }).join('') + '</svg>' +
      cabeco(s) + titulo(s.title, 'ni-titulo--g') + paragrafos('ni-grafismo__texto', [s.texto]));
  } };

  /* A família */
  L['ni-familia'] = { render: function (s) {
    return tela('ni-familia', s.marcas.map(function (m) {
      return '<div class="ni-marca ni-marca--' + m.id + '"><h3 data-anim>' + esc(m.nome) + '</h3>' +
        '<div class="ni-marca__logo" data-anim>' + img('img/logo/' + m.id + '.png', m.id + ' by Lesco') + '</div>' +
        '<div class="ni-marca__textura" data-anim="abre">' + img('img/linhas/textura-' + m.id + '.webp', '') + '</div>' +
        '<p data-anim>' + esc(m.texto) + '</p></div>';
    }).join(''));
  } };

  /* As quatro linhas em obra */
  L['ni-obra'] = { render: function (s) {
    return tela('ni-obra', s.media.map(function (m) {
      return '<div class="ni-obra__col ni-obra__col--' + m.id + '">' +
        '<div class="ni-obra__foto" data-anim="abre">' + img(m.src, m.alt, m.foco) + '</div>' +
        '<div class="ni-obra__rotulo" data-anim><b>' + esc(m.nome) + '</b><span>' + esc(m.apoio) + '</span></div></div>';
    }).join(''));
  } };

  /* Mosaico de peças: as áreas de cada grade ficam no estilo.css */
  L['ni-mosaico'] = { render: function (s) {
    return tela('ni-mosaico ni-mosaico--' + s.grade,
      '<div class="ni-mosaico__texto">' + cabeco(s) + titulo(s.title) + '</div>' + s.media.map(foto).join(''));
  } };

  /* Dress code */
  L['ni-roupa'] = { render: function (s) {
    return tela('ni-roupa', titulo(s.title) + paragrafos('ni-roupa__nota', [s.nota]) +
      '<div class="ni-roupa__fila">' + s.media.map(foto).join('') + '</div>');
  } };

  /* Título à esquerda, lista à direita. `fundo` troca a cor do campo
     (verde, terra ou tinta); sem ele, verde-escuro. */
  L['ni-muda'] = { tone: 'ink', render: function (s) {
    return tela('ni-muda ni-muda--' + (s.fundo || 'verde'),
      cabeco(s) + titulo(s.title, 'ni-titulo--g') + pares('ni-muda__lista', s.itens));
  } };

  /* Abertura de seção: foto inteira e um bloco de cor chapada no canto,
     onde fica o texto. Nada de grafismo por cima da foto. */
  L['ni-abre'] = { tone: 'ink', transition: 'fade', render: function (s) {
    return tela('ni-abre', img(s.src, s.alt, s.foco) +
      '<div class="ni-abre__bloco" data-anim="abre">' + cabeco(s) + titulo(s.title, 'ni-titulo--g') +
      (s.texto ? '<p>' + esc(s.texto) + '</p>' : '') + '</div>');
  } };

  /* A planta: texto à esquerda, desenho inteiro à direita, no mesmo papel */
  L['ni-planta'] = { render: function (s) {
    return tela('ni-planta', cabeco(s) + titulo(s.title) + pares('ni-planta__lista', s.itens) +
      '<div class="ni-planta__desenho" data-anim="abre">' + img(s.src, s.alt) + '</div>');
  } };
})(window);
