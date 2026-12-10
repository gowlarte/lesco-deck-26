/* ===========================================================================
   O LAYOUT DA VISITA 360

   Um layout a mais, só para esta apresentação. Ele entra em
   window.DeckLayouts ao lado dos treze de engine/layouts.js — o motor não
   sabe a diferença e nada do que já existe muda. Por isso este arquivo é
   carregado DEPOIS de engine/layouts.js e ANTES de deck.js.

     panorama   foto 360 que se gira com o mouse, ocupando o slide inteiro

   DE ONDE VEM A FOTO
   Das visitas 360 publicadas em lesco.com.br/projetos — os mesmos arquivos
   que o site serve em tours/<obra>/cN.webp, 4096 × 2048, equirretangulares.
   Eles moram em img/ aqui dentro para a live não depender de internet:
   num palco com Wi-Fi de evento, uma foto de 1 MB que não chega é um slide
   que não acontece.

   POR QUE NÃO UM IFRAME DO SITE
   Seria uma linha de código, e dependeria da rede, do site estar no ar e de
   o visualizador de lá caber num slide 16:9 sem o cabeçalho e o rodapé da
   página. Dentro do deck a foto é nossa e a navegação continua sendo a do
   motor: seta passa de slide, mouse gira a foto.

   COMO A PROJEÇÃO É FEITA
   A foto equirretangular é uma esfera aberta: o que é reto no mundo sai
   curvo nela. Jogada na tela como está, uma parede vira onda. Então cada
   quadro é redesenhado em canvas 2D, coluna por coluna.

   Com a vista apontada para a linha do horizonte, cada coluna da tela
   corresponde exatamente a um meridiano da esfera — é essa coincidência
   que permite desenhar com `drawImage` em vez de WebGL. Para a coluna que
   está a um ângulo θ do centro:

     longitude = direção da vista + θ            (de onde a fatia sai)
     altura    = atan(distância ao centro × cos θ / foco)

   A segunda conta não é linear: perto da borda de cima e de baixo a imagem
   estica. Por isso cada coluna é desenhada em BANDAS, e cada banda recebe a
   altura certa — com uma só, paredes altas entortariam.

   POR QUE NÃO WEBGL
   Porque o deck abre com duplo clique, sem servidor (ver README). Em
   `file://` o Chrome trata cada arquivo como origem própria e recusa usar a
   foto como textura de WebGL — o slide ficaria preto justamente na máquina
   de quem apresenta. `drawImage` não tem essa trava.

   O QUE APARECE QUANDO O CANVAS NÃO RODA
   Uma foto plana, embaixo. É ela que sai na grade (tecla G), na exportação
   em PDF e enquanto a panorâmica ainda está carregando. Cada slide 360
   declara o `poster` justamente para isso.
   ======================================================================== */

(function (global) {
  'use strict';

  var L = global.DeckLayouts;
  if (!L) throw new Error('panorama.js precisa vir depois de engine/layouts.js');

  /* Tamanho do canvas, em pixels de verdade. É o mesmo do palco: o slide
     ocupa 1920 × 1080 e o navegador escala o conjunto para a tela. Meio
     disso — que foi o primeiro desenho — aparecia como uma foto mole na
     projeção, ao lado de slides de foto nítidos. */
  var LARGURA = 1920;
  var ALTURA = 1080;

  /* Fatias por quadro e bandas por fatia. Mais fatias = curva mais limpa,
     mais bandas = altura mais certa; os dois custam o mesmo e multiplicam.
     320 × 8 = 2560 recortes por quadro, que o canvas 2D entrega a 60 fps. */
  var FATIAS = 320;
  var BANDAS = 8;

  /* Abertura horizontal. Além do enquadramento, ela decide a nitidez: numa
     tela de 1920, 86 graus mostram 24% da panorâmica, ou seja 1960 px de
     uma textura de 8192 — praticamente um pixel de foto por pixel de tela.
     Fechar demais a abertura amplia a foto e borra. */
  var FOV_PADRAO = 86;
  var FOV_MIN = 55;
  var FOV_MAX = 110;
  var PITCH_MAX = 24;    // o quanto se pode olhar para cima e para baixo

  /* Enquanto ninguém mexe, a vista balança em torno do enquadramento
     escolhido, em vez de sair girando. Girando sem parar, dois minutos de
     fala deixariam o slide de frente para uma parede qualquer; o balanço
     diz "isto é 360" e devolve sempre o enquadramento que foi escolhido. */
  var BALANCO = 22;      // amplitude, em graus para cada lado
  var PERIODO = 26;      // segundos da ida e volta completa

  /* Depois que a mão solta, a vista continua andando e vai parando. Sem
     isso o giro trava no pixel em que o mouse parou, e o corte seco é o que
     mais denuncia que aquilo não é um vídeo. O atrito é por segundo: 0,06
     quer dizer que sobram 6% da velocidade um segundo depois. */
  var ATRITO = 0.06;
  var VELOCIDADE_MIN = 0.4;   // graus por segundo abaixo dos quais para

  var GRAU = Math.PI / 180;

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

  /* Na exportação em PDF nada se move: o motor abre a apresentação em
     ?export e imprime. Lá o canvas não roda e fica a foto plana. */
  function exportando() {
    return /[?&]export\b/.test(global.location.search);
  }

  /* ---------------------------------------------------------------------
     O desenho
     --------------------------------------------------------------------- */

  /* Desenha um quadro. `vista` traz yaw, pitch e fov em graus. */
  function desenhar(ctx, foto, vista) {
    var W = ctx.canvas.width;
    var H = ctx.canvas.height;
    var sw = foto.naturalWidth;
    var sh = foto.naturalHeight;

    /* Distância do olho ao plano da tela, em pixels de tela. É ela que
       transforma abertura em perspectiva. */
    var foco = (W / 2) / Math.tan((vista.fov * GRAU) / 2);

    /* O pitch entra deslocando o centro da projeção, e não girando a
       esfera: girar exigiria recalcular a longitude a cada pixel e acabaria
       com a coincidência que torna as colunas desenháveis de uma vez. Olhar
       para cima vira, então, enquadrar mais acima — que é o que a vista faz
       de fato num pitch pequeno como este. */
    var centroY = H / 2 + Math.tan(vista.pitch * GRAU) * foco;

    var passo = W / FATIAS;

    for (var i = 0; i < FATIAS; i++) {
      var x0 = i * passo;
      var x1 = x0 + passo;

      /* Longitude das duas bordas da fatia. */
      var u0 = longitude(x0 - W / 2, foco, vista.yaw);
      var u1 = longitude(x1 - W / 2, foco, vista.yaw);
      if (u1 < u0) u1 += 1;

      /* cos θ no meio da fatia: é ele que estica a coluna conforme ela se
         afasta do centro da vista. */
      var xm = (x0 + x1) / 2 - W / 2;
      var cos = foco / Math.sqrt(xm * xm + foco * foco);

      fatia(ctx, foto, sw, sh, x0, passo, u0, u1 - u0, foco, cos, centroY, H);
    }
  }

  /* Longitude normalizada (0 a 1) da coluna que está a `xRel` do centro.

     O meio da foto equirretangular é o yaw zero — é a convenção de todo
     mundo, inclusive a do ffmpeg, que gera os `poster` destes slides. Sem o
     meio volta do 0.5 o slide ao vivo abria meia volta adiante do que a
     foto plana mostrava: o papel e a tela contavam coisas diferentes. */
  function longitude(xRel, foco, yaw) {
    var ang = yaw * GRAU + Math.atan2(xRel, foco);
    var u = (0.5 + ang / (2 * Math.PI)) % 1;
    return u < 0 ? u + 1 : u;
  }

  /* Uma fatia vertical, em bandas. */
  function fatia(ctx, foto, sw, sh, x, larg, u, du, foco, cos, centroY, H) {
    /* A fatia pode cair em cima da emenda da foto, onde a longitude volta a
       zero. Aí ela é desenhada em dois pedaços, cada um do seu lado. */
    var sx = u * sw;
    var swFatia = du * sw;
    var corte = 0;

    if (sx + swFatia > sw) {
      corte = (sx + swFatia - sw) / swFatia;   // fração que sobra do outro lado
    }

    for (var k = 0; k < BANDAS; k++) {
      var y0 = (k / BANDAS) * H;
      var y1 = ((k + 1) / BANDAS) * H;

      var v0 = latitude(y0 - centroY, foco, cos);
      var v1 = latitude(y1 - centroY, foco, cos);

      var sy = v0 * sh;
      var sh2 = (v1 - v0) * sh;
      if (sh2 <= 0) continue;

      /* O +1 na largura e na altura cobre o arredondamento de subpixel: sem
         ele aparecem fios claros entre as fatias. */
      if (!corte) {
        ctx.drawImage(foto, sx, sy, swFatia, sh2, x, y0, larg + 1, y1 - y0 + 1);
      } else {
        var largA = larg * (1 - corte);
        ctx.drawImage(foto, sx, sy, swFatia * (1 - corte), sh2,
                      x, y0, largA + 1, y1 - y0 + 1);
        ctx.drawImage(foto, 0, sy, swFatia * corte, sh2,
                      x + largA, y0, larg * corte + 1, y1 - y0 + 1);
      }
    }
  }

  /* Posição vertical na foto (0 a 1) do ponto que está a `yRel` do centro
     da projeção. O atan é o que impede a parede de entortar. */
  function latitude(yRel, foco, cos) {
    var lat = Math.atan((-yRel * cos) / foco);
    var v = 0.5 - lat / Math.PI;
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  /* ---------------------------------------------------------------------
     Um slide vivo
     --------------------------------------------------------------------- */

  function montar(canvas, foto, inicio) {
    var ctx = canvas.getContext('2d', { alpha: false });

    /* A foto é ampliada, e em ampliação a reamostragem boa do navegador faz
       diferença visível na projeção — é barata porque quem a executa é a
       GPU, não o laço de desenho. */
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    var vista = { yaw: inicio.yaw, pitch: 0, fov: inicio.fov };

    var rodando = false;
    var automatico = true;
    var quadro = null;
    var ultimo = 0;
    var relogio = 0;     // segundos desde que o slide entrou, para o balanço
    var velocidade = 0;  // graus por segundo que sobraram do último arraste

    function pronto() {
      return foto.complete && foto.naturalWidth > 0;
    }

    function laco(agora) {
      if (!rodando) return;

      var dt = ultimo ? Math.min((agora - ultimo) / 1000, 0.1) : 0;
      ultimo = agora;
      relogio += dt;

      /* O seno começa em zero: o slide abre exatamente no enquadramento
         escolhido e só então começa a andar. */
      if (automatico) {
        vista.yaw = inicio.yaw + Math.sin((relogio / PERIODO) * 2 * Math.PI) * BALANCO;
      } else if (!arrastando && dt) {
        /* Deslizada: o que sobrou do impulso da mão, indo embora. */
        vista.yaw += velocidade * dt;
        velocidade *= Math.pow(ATRITO, dt);
        if (Math.abs(velocidade) < VELOCIDADE_MIN) velocidade = 0;
      }

      if (pronto()) {
        desenhar(ctx, foto, vista);
        canvas.classList.add('is-pronto');
      }

      quadro = global.requestAnimationFrame(laco);
    }

    function comecar() {
      if (rodando) return;
      rodando = true;
      ultimo = 0;
      relogio = 0;
      velocidade = 0;
      automatico = true;
      vista.yaw = inicio.yaw;
      vista.pitch = 0;
      vista.fov = inicio.fov;
      quadro = global.requestAnimationFrame(laco);
    }

    function parar() {
      rodando = false;
      if (quadro) global.cancelAnimationFrame(quadro);
      quadro = null;
    }

    /* Arrastar. Quem arrasta assume o controle: o giro sozinho não volta
       sem sair do slide e entrar de novo. */
    var arrastando = false;
    var ultimoX = 0;
    var ultimoY = 0;
    var instante = 0;

    canvas.addEventListener('pointerdown', function (e) {
      arrastando = true;
      automatico = false;
      velocidade = 0;
      ultimoX = e.clientX;
      ultimoY = e.clientY;
      instante = e.timeStamp;
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add('is-arrastando');
      e.preventDefault();
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!arrastando) return;

      /* O palco é escalado para caber na tela, então um pixel de mouse não
         é um pixel de canvas. A conta usa a largura desenhada de verdade. */
      var escala = vista.fov / canvas.getBoundingClientRect().width;
      var passo = (e.clientX - ultimoX) * escala;

      vista.yaw -= passo;
      vista.pitch += (e.clientY - ultimoY) * escala * 0.6;
      if (vista.pitch > PITCH_MAX) vista.pitch = PITCH_MAX;
      if (vista.pitch < -PITCH_MAX) vista.pitch = -PITCH_MAX;

      /* Velocidade do gesto, para a vista continuar quando a mão soltar.
         A média com o valor anterior tira o solavanco de um quadro isolado
         em que o mouse andou muito. */
      var intervalo = (e.timeStamp - instante) / 1000;
      if (intervalo > 0) velocidade = (velocidade + -passo / intervalo) / 2;

      ultimoX = e.clientX;
      ultimoY = e.clientY;
      instante = e.timeStamp;
    });

    function soltar(e) {
      if (!arrastando) return;
      arrastando = false;
      canvas.classList.remove('is-arrastando');
      if (e && e.pointerId !== undefined) {
        try { canvas.releasePointerCapture(e.pointerId); } catch (erro) { /* já solto */ }
      }
    }

    canvas.addEventListener('pointerup', soltar);
    canvas.addEventListener('pointercancel', soltar);

    /* Roda do mouse aproxima e afasta, dentro de limites que não deformam. */
    canvas.addEventListener('wheel', function (e) {
      automatico = false;
      vista.fov += e.deltaY * 0.05;
      if (vista.fov < FOV_MIN) vista.fov = FOV_MIN;
      if (vista.fov > FOV_MAX) vista.fov = FOV_MAX;
      e.preventDefault();
    }, { passive: false });

    return { comecar: comecar, parar: parar };
  }

  /* O motor não avisa quando um slide entra ou sai — ele troca a classe
     `is-current`. Observar essa troca custa um observador por slide 360 e
     não mexe em nada de engine/. */
  function seguirSlide(canvas, vivo) {
    var slide = canvas.closest('.slide');
    if (!slide) return;

    function conferir() {
      if (slide.classList.contains('is-current')) vivo.comecar();
      else vivo.parar();
    }

    new MutationObserver(conferir).observe(slide, {
      attributes: true,
      attributeFilter: ['class']
    });

    conferir();
  }

  /* ---------------------------------------------------------------------
     O layout
     --------------------------------------------------------------------- */

  /* O véu e a legenda, iguais aos do layout `photo`: eles valem tanto no
     slide que gira quanto na página impressa. */
  function legendar(caixa, s) {
    if (!s.title && !s.eyebrow) return;

    caixa.appendChild(h('div', { class: 'pano__scrim' }));
    caixa.appendChild(h('div', { class: 'pano__caption' }, [
      s.eyebrow ? h('div', { class: 'eyebrow', text: s.eyebrow, anim: true }) : null,
      s.title ? h('h2', { class: 'title title--md', html: s.title, anim: 'mask' }) : null,
      s.ambiente ? h('p', { class: 'pano__ambiente', text: s.ambiente, anim: true }) : null
    ]));
  }

  L.panorama = {
    transition: 'mask',
    tone: 'ink',
    render: function (s) {
      var caixa = h('div', { class: 'l-panorama' });

      /* A foto plana, que é o que se vê na grade, no PDF e enquanto a
         panorâmica carrega. */
      if (s.poster) {
        caixa.appendChild(h('img', {
          class: 'pano__poster',
          src: s.poster,
          alt: s.alt || ''
        }));
      }

      /* Na exportação em PDF a panorâmica inteira não entra: o canvas não
         roda, e o motor embutiria no arquivo seis fotos de 4096 px que
         ninguém veria. Fica só o `poster`, que é o que vai para o papel. */
      if (exportando()) {
        legendar(caixa, s);
        return caixa;
      }

      var canvas = h('canvas', {
        class: 'pano__tela',
        width: LARGURA,
        height: ALTURA,
        'aria-label': s.alt || 'Visita 360'
      });
      caixa.appendChild(canvas);

      /* A panorâmica em si. Fica fora da tela, mas é uma <img> de verdade
         para entrar no pré-carregamento do motor junto com as outras. */
      var foto = h('img', { class: 'pano__fonte', src: s.src, alt: '' });
      caixa.appendChild(foto);

      caixa.appendChild(h('div', { class: 'pano__dica', anim: true }, [
        h('span', { class: 'pano__dica-icone', 'aria-hidden': 'true' }),
        h('span', { text: s.dica || 'arraste para girar' })
      ]));

      legendar(caixa, s);

      var vivo = montar(canvas, foto, {
        yaw: typeof s.yaw === 'number' ? s.yaw : 0,
        fov: typeof s.fov === 'number' ? s.fov : FOV_PADRAO
      });

      /* O slide ainda não está no documento quando o layout roda; esperar
         o próximo quadro é o bastante para `closest('.slide')` existir. */
      global.requestAnimationFrame(function () { seguirSlide(canvas, vivo); });

      return caixa;
    }
  };

  /* ---------------------------------------------------------------------
     A visita fora do slide de visita

     O layout `half` do template tem uma caixa de mídia, e às vezes o que
     cabe ali não é uma foto: é uma visita. Em vez de uma segunda projeção,
     o motor daqui fica exposto e quem monta é a prancheta, dentro da caixa
     que o motor já desenhou. Nada disso mexe em engine/.
     --------------------------------------------------------------------- */
  global.Pano360 = {
    FOV_PADRAO: FOV_PADRAO,
    exportando: exportando,

    /* `caixa` é o quadro já montado pelo layout. A foto plana que estiver
       dentro dele continua ali, por baixo: é ela que aparece enquanto a
       panorâmica carrega e é ela, sozinha, que vai para o PDF. */
    montarEm: function (caixa, dados) {
      if (exportando()) return null;

      var larg = Math.round(dados.largura || 1560);
      var alt = Math.round(dados.altura || 1520);

      var canvas = h('canvas', {
        class: 'pano__tela',
        width: larg,
        height: alt,
        'aria-label': dados.alt || 'Visita 360'
      });
      caixa.appendChild(canvas);

      var foto = h('img', { class: 'pano__fonte', src: dados.pano, alt: '' });
      caixa.appendChild(foto);

      caixa.appendChild(h('div', { class: 'pano__dica pano__dica--miudo', anim: true }, [
        h('span', { class: 'pano__dica-icone', 'aria-hidden': 'true' }),
        h('span', { text: dados.dica || 'arraste para girar' })
      ]));

      var vivo = montar(canvas, foto, {
        yaw: typeof dados.yaw === 'number' ? dados.yaw : 0,
        fov: typeof dados.fov === 'number' ? dados.fov : FOV_PADRAO
      });

      global.requestAnimationFrame(function () { seguirSlide(canvas, vivo); });
      return vivo;
    }
  };

})(window);
