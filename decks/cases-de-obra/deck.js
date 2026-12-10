/* ===========================================================================
   LIVE · CINCO OBRAS, DO PROJETO AO PRONTO

   Este é o único arquivo que você precisa editar para mudar a apresentação.
   Cada objeto da lista `slides` é um slide.

   Campos comuns a todos os slides
     layout      qual dos modelos usar (ver engine/layouts.js)
     label       nome do slide na grade (tecla G)
     notes       notas do apresentador (tecla N) — não aparecem na projeção
     tone        'paper' (claro, padrão) ou 'ink' (grafite)
     transition  opcional: 'curtain' | 'mask' | 'stagger' | 'push' | 'fade'
     drift       true para a foto respirar devagar durante o slide

   A estrutura é a mesma da live técnica (instalacao-de-estruturas): capa,
   roteiro, um capítulo por obra — abertura, ficha, fotos, e a última
   imagem sempre com a obra pronta — e um fechamento que amarra as cinco.
   A diferença é o eixo: lá era como se instala, aqui é o que cada obra
   pedia e o que a Lesco entregou.

   ---------------------------------------------------------------------------
   A VISITA 360

   Três obras têm visita 360 publicada em lesco.com.br/projetos. O layout
   `panorama` (em panorama.js, ao lado) traz essas mesmas panorâmicas para
   dentro do slide: arraste com o mouse para girar, role para aproximar.
   Na grade e no PDF aparece a foto plana declarada em `poster`.

     Biotique            tours/biotique            · 15 ambientes
     Residencial Curitiba tours/residencial-curitiba · 7 ambientes
     Residencial Maringá  tours/residencial-marcos-marin · 4 ambientes

   `yaw` é de onde a vista começa, em graus. Mexer nele muda o primeiro
   enquadramento sem trocar a foto.

   ---------------------------------------------------------------------------
   DE ONDE VEIO CADA COISA

   Fotos de obra: pastas do Drive em FOTOS OBRAS, convertidas para WebP de
   2560 px (o original fica onde está — ver README, "Estrutura").

     Decathlon  DECATHLON TIETÊ - SP - 75X25 E 50X25 - RED CEDAR - BRISE
     Leben      LEBEN 225  - DF - 150X50 RED CEDAR
     Biotique   BIOTIQUE - PORTO FERRAZ - 25x50 - OAK
                (o nome da pasta conta só o 25×50 das paredes; o forro
                 Shield 169×25 da academia não está lá, veio do Matheus)
     Curitiba   Vistoria - paraná / 01 - ARQUITETARE - MUXARABI - CURITIBA
     Maringá    Vistoria - paraná / 14 - AO CUBO ARQUITETURA - CASA MARCOS MARIN

   As fotos de Maringá são recortes retos das panorâmicas da vistoria: lá a
   câmera foi só 360, e um slide comum precisa de foto reta.

   Wireframes de perfil: a pasta `wireframe/` aqui do deck, 50 peças que o
   Matheus montou em 10 de dezembro. Ela substituiu o Drive como fonte — os
   três primeiros desenhos vieram de lá, o Shield e o muxarabi vêm daqui.
   Nenhum arquivo é usado em tempo de execução: o traço é transcrito para
   desenhos.js, para entrar inline no slide e sair vetorial no PDF.

   Os três desenhos do sistema porta-painel, no capítulo da Decathlon, vêm
   da apresentação técnica obras-decathlon, que continua existindo separada.

   ---------------------------------------------------------------------------
   A IDENTIDADE DE 2027, E O LOGO QUE FICA ESCONDIDO

   Esta apresentação está vestida com a marca nova desde o primeiro slide:
   a paleta, a tipografia e o grafismo de bandas vêm de identidade.css, que
   traduz o manual e as regras do projeto MOTION-STATION.

   O logo, não. Ele é a surpresa do fim da live e aparece em dois slides
   apenas — o filme institucional e o lockup logo depois dele. Até lá a
   marca na tela é a de sempre, a que o motor serve a qualquer deck.

   Quem for mexer: o símbolo das quatro barras pode aparecer desde a capa —
   ele já está na arte do designer e no canto das aberturas de projeto. O
   que não pode é o LOGOTIPO completo (símbolo + LESCO + ®) antes da
   revelação. É a diferença entre dar uma pista e entregar o fim.

   ---------------------------------------------------------------------------
   PENDÊNCIAS ANTES DA LIVE

   Esperando arquivo de quem pediu:

     · Vídeo e fotos a mais no capítulo da Decathlon, com a Casa Valéria
       como referência
     · Vídeo no capítulo de Curitiba (o muxarabi)
     · Arquivo do cartão do drone na Leben, em 4K — o filme da abertura
       hoje vem do cache do app do DJI, 720 de largura, e sobe 2,7 ×
     · Texto final do slide "A curva orgânica pediu peça feita", da Leben
     · Desenho do sistema da Leben, que vai ser construído à parte
     · Desenho do sistema de Maringá — as cinco fichas agora têm o perfil,
       e o sistema falta na Leben e em Maringá

   Esperando a Engenharia:

     · Cor da casa de Maringá — o perfil fechou (brise 100 × 35 pivotante e
       Shield 124 × 15,5), a cor não. O caminho da pasta diz "material a
       confirmar" e não se deduz produto por foto: as duas medidas vieram
       do Matheus, por escrito, em 10/12/2026. Enquanto não vier, a ficha
       dela não tem linha de cor — ver `perfisNoSistema` no slide

   Valor escrito como 'a confirmar' numa ficha aparece marcado no slide, de
   propósito: é o lembrete do que falta fechar.
   ======================================================================== */

window.DECK = {
  id: 'cases-de-obra',
  title: 'Cinco obras, do projeto ao pronto',
  subtitle: 'Decathlon, Leben, Biotique, Curitiba e Maringá — três delas com visita 360',

  slides: [

    /* ===================================================================
       ABERTURA
       =================================================================== */

    {
      layout: 'capa',
      label: 'Capa',
      notes: 'Abertura. Cinco obras entregues, de tipologias diferentes: varejo, multifamiliar e duas casas. Avisar logo no começo que três delas têm visita 360 e que vamos entrar dentro da obra durante a live — é o que segura a audiência até o fim.',
      title: 'Live\ntécnica',
      alt: 'Wireframes dos sistemas Lesco: brises, muxarabi, pivotantes e instalação'
    },

    /* ===================================================================
       A MARCA — antes das obras

       Cinco slides vestidos com os elementos das pranchetas da identidade
       (assets/SVG): o manifesto, a ponte entre projeto e obra, as linhas
       do portfólio, o material e a inteligência de arquitetura e
       engenharia. Os layouts estão em marca.js e camadas.js.

       O logo continua fora: só aparece na revelação, no fim.
       =================================================================== */

    {
      layout: 'manifesto',
      label: 'A marca — manifesto',
      notes: 'Primeiro slide depois da capa. Ler a frase grande devagar e não ler a coluna da direita — ela fica para quem está assistindo. O ponto: a Lesco foi pioneira em WPC no Brasil e compete por precisão, não por preço. Não falar em marca nova nem em logo: isso é o fim da live.',
      eyebrow: 'O manifesto\nda marca',
      title: 'Não\ncompetimos\npor preço.\nCompetimos\npor precisão.',
      paragrafos: [
        'Cada projeto nasce de um gesto — uma linha traçada, uma curva pensada, uma estrutura calculada para permanecer. Acreditamos que a arquitetura não deve apenas impressionar no presente, mas sustentar sua relevância no tempo.',
        'Somos pioneiros em WPC no Brasil, o que nos coloca em uma posição de muita responsabilidade.',
        'Responsabilidade com a forma.\nCom a durabilidade.\nCom a natureza.\nCom o futuro.',
        'Nossa matéria é tecnologia aplicada à estética. Nossa entrega é permanência.',
        'Não vendemos revestimentos.\nParticipamos da construção de legados.'
      ]
    },

    {
      layout: 'ponte',
      label: 'A marca — ponte entre projeto e obra',
      notes: 'As quatro bandas atravessam a tela: cada uma é uma frente que uma obra precisa juntar. A Lesco está no meio delas — conversa com o arquiteto na especificação, com a engenharia no executivo, com a construtora no cronograma, e forma quem instala. É essa ligação que as cinco obras de hoje vão mostrar.',
      eyebrow: 'A Lesco',
      title: 'A ponte entre\no projeto e a obra',
      sub: 'Produto, sistema e formação de quem instala, num grupo só.',
      frentes: [
        { nome: 'Arquitetura', texto: 'O desenho e a especificação' },
        { nome: 'Engenharia',  texto: 'Projeto executivo, fixação e espaçamento' },
        { nome: 'Obra',        texto: 'Construtora e cronograma' },
        { nome: 'Instalação',  texto: 'Parceiro homologado, formado pela Lesco' }
      ]
    },

    {
      layout: 'linhas',
      label: 'A marca — as linhas do portfólio',
      notes: 'Rápido: cinco linhas, um material só. Não entrar em perfil e cor aqui — cada obra da live mostra uma delas aplicada. Brise na Decathlon, forro e revestimento no Biotique, muxarabi e deck em Curitiba.',
      eyebrow: 'Portfólio Lesco',
      title: 'Cinco linhas,\num só material',
      sub: 'Madeira ecológica em todas: o mesmo compósito, sem manutenção, com 10 anos de garantia contra desbotamento, empenamento e trincas.',
      /* As chamadas de quatro linhas são as da revisão. Revestimento não
         estava na lista e ficou com a descrição anterior — se era para
         sair, o título vira "Quatro linhas". */
      /* Brise, Revestimento e Deck ganharam foto nova na revisão de 8 de
         dezembro. As três são deitadas e o card é em pé, então o que
         decide o que aparece é o `focal` — o recorte foi escolhido olhando
         o card no tamanho que ele tem na tela, 328 × 480. */
      items: [
        { nome: 'Brise',        texto: 'Controle solar.',                            src: 'img/linhas/brise-artefacto.webp',      focal: '45% 50%', alt: 'Brise vertical em madeira ecológica na fachada do Artefacto Towers' },
        { nome: 'Revestimento', texto: 'Fachadas e paredes, por dentro e por fora.',  src: 'img/linhas/revestimento-ripado.webp',  focal: '20% 50%', alt: 'Parede externa revestida em ripado de madeira ecológica, com o sol rasante' },
        /* O forro desta foto é o Shield 169×25 da academia do Biotique —
           a linha aparece aqui antes de o capítulo dela chegar. */
        { nome: 'Forro',        texto: 'Ripado compondo o forro.',                   src: 'img/biotique/fitness.webp',            alt: 'Forro Shield 169×25 em madeira ecológica na academia do Biotique' },
        { nome: 'Deck',         texto: 'A extensão do projeto, sem manutenção.',     src: 'img/linhas/deck-terraco.webp',         focal: '75% 50%', alt: 'Terraço em deck de madeira ecológica, aberto para a casa' },
        { nome: 'Muxarabi',     texto: 'Privacidade sofisticada.',                   src: 'img/curitiba/muxarabi.webp',           alt: 'Muxarabi em madeira ecológica' }
      ]
    },

    {
      layout: 'camadas',
      label: 'A marca — o material em camadas',
      notes: 'O infográfico da apresentação Decathlon. O bloco entra fechado e se abre sozinho. COMO USAR AO VIVO: apontar uma camada apaga as outras; a bolinha numerada abre o quadro com o texto. O ponto: o que o cliente vê como madeira é um perfil extrudado em camadas — a face não é pintura, é material. Fechar na barra: 55% pó de madeira, 35% HDPE, 10% aditivos.',
      eyebrow: 'O material',
      produto: 'Madeira ecológica Lesco',
      svg: 'camadas-revestimento',
      alt: 'O perfil de revestimento aberto em quatro camadas, em vista isométrica',
      composicao: [
        { pct: 55, nome: 'pó de madeira', cor: '#ba9e7b', texto: '#5d4f3e' },
        { pct: 35, nome: 'HDPE',          cor: '#ba7154', texto: '#efbeaa' },
        { pct: 10, nome: 'aditivos',      cor: '#d9d9d9', texto: '#3a3a3a' }
      ]
    },

    {
      layout: 'inteligencia',
      label: 'A marca — inteligência de arquitetura e engenharia',
      notes: 'O diferencial que já está em prática: entregar o produto com o conhecimento de como instalá-lo. O espaçamento sai do projeto executivo, não da decisão do instalador em obra — é o que faz construtoras diferentes entregarem a mesma fachada. Ponte para o sumário: as cinco obras a seguir passaram por esse caminho.',
      eyebrow: 'Inteligência de arquitetura e engenharia',
      title: 'O que vai para a\nobra sai pronto\ndo projeto',
      /* A frase é a da revisão, palavra por palavra: ela separa quem executa
         de quem responde pela solução, e é essa a distinção que a live vende. */
      sub: 'A execução é o parceiro homologado. A solução é da Lesco.',
      desenho: 'img/decathlon/ficha/sistema.svg',
      desenhoAlt: 'Desenho explodido do sistema porta-painel com os brises',
      legenda: 'Sistema porta-painel · Lesco + ModularKit',
      etapas: [
        { nome: 'Especificação',         texto: 'Perfil, cor e paginação definidos junto com o arquiteto.' },
        { nome: 'Projeto executivo',     texto: 'A engenharia fixa espaçamento e fixação antes da obra.' },
        { nome: 'Sistema de instalação', texto: 'O painel é montado na bancada e sobe com as posições marcadas.' },
        { nome: 'Execução homologada',   texto: 'Parceiro formado pela Lesco e 10 anos de garantia.' }
      ]
    },

    {
      layout: 'sumario',
      label: 'As cinco obras',
      notes: 'O caminho da conversa. Dizer que a ordem vai do maior ao mais íntimo: começa numa fachada de 100 metros na marginal e termina dentro de uma casa em Maringá.',
      /* A coluna da direita agora nomeia o SISTEMA de cada obra, e não o
         produto e a cidade — é a lista da revisão, palavra por palavra. As
         duas obras chamadas "Residencial" se separam aí: portas em
         muxarabi numa, brises pivotantes na outra. A cidade saiu desta
         tela e continua na abertura e na ficha de cada capítulo. */
      items: [
        { name: 'Decathlon',   apoio: 'Sistema Modular Instalação' },
        { name: 'Leben 225',   apoio: 'Instalação em Ângulo' },
        { name: 'Biotique',    apoio: 'Sistema Curvo Modular de Instalação' },
        { name: 'Residencial', apoio: 'Portas em Muxarabi' },
        { name: 'Residencial', apoio: 'Brises Pivotantes' }
      ]
    },

    /* ===================================================================
       01 · DECATHLON TIETÊ — brise em fachada de varejo

       PENDENTE: a revisão pede mais vídeo e foto neste capítulo, com a
       Casa Valéria como referência do tipo de material. O arquivo vem
       depois. Quando chegar, o lugar é entre o slide do sistema e a foto
       de obra pronta — é ali que a conversa está na execução.

       A pasta RESIDENCIAL VALÉRIA (muxarabi 30×60 Red Cedar) tem três
       vídeos de WhatsApp, mas são 480 px em pé: servem de referência, não
       de material de projeção. E é outra casa, não a de Curitiba.
       =================================================================== */

    {
      layout: 'abertura',
      label: '01 · Decathlon — abertura',
      notes: 'Primeira obra. Varejo tem um problema que residência não tem: a fachada é vista a 80 km/h, da marginal, por quem não vai parar para olhar. O brise precisa ler como um bloco único à distância e continuar correto de perto, no estacionamento.',
      num: 1,
      title: 'Decathlon',
      local: 'São Paulo / SP',
      ficha: 'Brises · 75×25 e 50×25 · Red Cedar',
      src: 'img/decathlon/fachada.webp',
      /* O enquadramento da prancheta: o designer puxou a foto para cima e
         cortou o céu, para a loja ocupar o quadro. */
      focal: '50% 62%',
      alt: 'Fachada da loja Decathlon na marginal Tietê com brise em madeira ecológica'
    },

    {
      layout: 'ficha',
      label: 'Decathlon — ficha técnica',
      notes: 'Ficha curta. O que importa aqui é a combinação de dois perfis na mesma fachada: 75×25 e 50×25 alternados dão ritmo sem trocar de material. São 942 m² de fachada. O ritmo de execução é o número que ninguém espera: 80 m² por dia com esse ripado — é o argumento de cronograma, e vale repetir no slide do sistema.',
      num: 1,
      title: 'Decathlon',
      uf: 'SP',
      rows: [
        ['Local', 'São Paulo, SP'],
        ['Aplicação', 'Brises'],
        ['Perfil', '75×25 e 50×25'],
        ['Cor', 'Red Cedar'],
        ['Sistema', 'Lesco + ModularKit'],
        ['Área', '942 m²'],
        /* Revisão: a rapidez de execução é argumento de obra, e por isso
           entra na ficha em vez de ficar só na fala. */
        ['Ritmo', '80 m²/dia']
      ],
      foto: 'img/decathlon/letreiro.webp',
      fotoAlt: 'Letreiro da Decathlon aplicado sobre o brise de madeira',
      sistema: 'img/decathlon/ficha/sistema.svg',
      sistemaAlt: 'Desenho explodido do sistema: brises montados no perfil porta-painel',
      fachada: 'img/decathlon/ficha/fachada.svg',
      fachadaAlt: 'Elevação da fachada da loja Decathlon Tietê, em traço',
      /* Os dois perfis da fachada, na ordem em que a ficha os nomeia. São
         os wireframes da biblioteca da Lesco, em desenhos.js. */
      perfis: [
        { svg: 'perfil-75x25', alt: 'Perfil 75 × 25 em perspectiva, com os rasgos de encaixe' },
        { svg: 'perfil-50x25', alt: 'Perfil 50 × 25 em perspectiva, com os rasgos de encaixe' }
      ]
    },

    {
      layout: 'photo',
      label: 'Decathlon — a fachada na marginal',
      notes: 'Deixar o slide respirar. Perguntar para a audiência o que ela vê primeiro: o volume de madeira. Esse é o ponto — o brise resolve a fachada inteira, não é um detalhe decorativo em cima de outro revestimento.',
      src: 'img/decathlon/fachada.webp',
      alt: 'Loja Decathlon vista da marginal Tietê, com o volume superior em brise de madeira',
      focal: '50% 48%',
      eyebrow: 'Decathlon',
      title: 'O volume visto\na 80 km/h',
      drift: true
    },

    {
      layout: 'duo',
      label: 'Decathlon — de perto',
      notes: 'As duas escalas da mesma fachada. À esquerda, o encontro do brise com a faixa de vidro; à direita, o letreiro aplicado sobre a madeira. O letreiro é o detalhe que mais gera dúvida em varejo: a marca precisa de fundo contínuo, e é por isso que o espaçamento muda naquele trecho.',
      eyebrow: 'Decathlon',
      title: 'A mesma fachada,\nduas distâncias',
      media: [
        { src: 'img/decathlon/lateral.webp', alt: 'Fachada lateral com o brise de madeira acima da faixa de vidro', focal: '50% 45%' },
        { src: 'img/decathlon/letreiro.webp', alt: 'Letreiro da marca aplicado sobre o brise de madeira', focal: '50% 50%' }
      ]
    },

    {
      layout: 'duo',
      label: 'Decathlon — o sistema por trás',
      notes: 'O que não aparece depois de pronto. A cremalheira recebe os perfis em posições já definidas no projeto executivo — o instalador não decide espaçamento em obra. É isso que faz cinco construtoras diferentes entregarem a mesma fachada. FALAR O NÚMERO: com esse ripado a execução anda a 80 m² por dia. É o argumento de cronograma, e é o que a construtora leva da live.',
      eyebrow: 'Decathlon',
      title: 'O espaçamento\nvem do projeto',
      /* Revisão de 7 de dezembro: o painel é montado na BANCADA, e vai para
         a fachada já pronto. A versão anterior dizia "montado no chão", o
         que descreve outra obra. */
      sub: 'A cremalheira já chega com as posições marcadas: o painel é montado na bancada e instalado pronto.',
      media: [
        { src: 'img/decathlon/tec/cremalheira.webp', alt: 'Perfil porta-painel do tipo cremalheira, que recebe os brises' },
        { src: 'img/decathlon/tec/porta-painel.webp', alt: 'Painel de brise montado na cremalheira, antes de subir para a fachada' }
      ]
    },

    {
      layout: 'detail',
      label: 'Decathlon — o executivo do painel',
      notes: 'A prancha que a obra recebe. O ponto: o painel chega desenhado peça por peça — seis brises em duas seções, sete cremalheiras em três tipos, e a posição de cada furo. É o que tira a decisão de espaçamento das mãos de quem instala. A tabela de quantitativo saiu do slide na revisão de 8 de dezembro; se perguntarem os números, eles estão no executivo.',
      eyebrow: 'Decathlon · projeto executivo',
      title: 'Cada painel\nvem cotado',
      text: 'O painel tipo 02 mede 525 × 4180 e fecha 2,19 m². A prancha traz a elevação, a paginação dos brises e as três cremalheiras — superior, básica e inferior — em perspectiva e com as cotas de furação.',
      /* Prancha redesenhada em vetor (desenhos.js). A versão recortada do
         PDF tinha 895 px e o texto de cota era ilegível projetado. */
      media: {
        svg: 'painel-tipo-02',
        alt: 'Prancha do painel tipo 02: elevação, paginação dos brises e as três cremalheiras cotadas'
      }
    },

    {
      layout: 'photo',
      label: 'Decathlon — pronta',
      notes: 'Fecha a primeira obra com a loja funcionando, no dia da inauguração: quadra ocupada, bandeiras, gente dentro. Ponte para a próxima: na Decathlon a fachada é plana e o desafio era repetição; na Leben a fachada é curva e o desafio é outro.',
      /* Foto trocada na revisão de 8 de dezembro. A anterior tinha 854 px
         de largura e amassava na projeção; esta tem 1440 e é 4:3, então o
         slide 16:9 corta altura — o `focal` sobe um pouco para ficar com a
         loja e a quadra, e ceder o céu. */
      src: 'img/decathlon/entregue.webp',
      alt: 'Loja Decathlon Tietê em operação, vista do alto, com a quadra ocupada e a marginal em primeiro plano',
      focal: '50% 55%',
      eyebrow: 'Entregue',
      title: 'Decathlon'
    },

    /* ===================================================================
       02 · LEBEN 225 — fachada curva em lâminas verticais
       =================================================================== */

    {
      layout: 'abertura',
      label: '02 · Leben — abertura',
      notes: 'Segunda obra. Aqui a fachada é curva, e curva em madeira é onde a maioria dos projetos trava: ou se aceita o polígono (trechos retos com quina à vista), ou se resolve no espaçamento das lâminas. A Leben resolveu no espaçamento.',
      num: 2,
      title: 'Leben 225',
      local: 'Brasília / DF',
      ficha: 'Brises em ângulo · 150×50 · Red Cedar',
      /* O fundo virou filme na revisão de 8 de dezembro: a aproximação do
         drone à fachada de brises, no lugar da vista aérea do canteiro em
         terra vermelha. É a mesma queixa da Nataly — o capítulo é sobre a
         curva, e a curva não aparecia no slide que a abria.

         DE ONDE VEM: dji_fly_20260814_143034, na pasta da Leben no Drive.
         Da descida inteira (29 s) ficaram os últimos 9, que é o trecho em
         que a imagem é naturalmente deitada — no resto o drone olha o pátio
         de cima, e um corte 16:9 ali deixa a laje branca ocupando o slide e
         os brises escorrendo pelas bordas.

         PENDENTE: o arquivo do Drive é o cache do app do DJI, 720 × 1280.
         Para encher 1920 de largura ele é ampliado 2,7 ×, e isso aparece
         numa projeção. Vale pedir o arquivo do cartão do drone, em 4K — é
         só reencodar, o enquadramento já está escolhido. */
      video: 'video/leben-brise.mp4',
      poster: 'img/leben/brise-video.webp',
      focal: '50% 50%',
      alt: 'Aproximação aérea da fachada de brises da Leben 225'
    },

    {
      layout: 'ficha',
      label: 'Leben — ficha técnica',
      notes: 'Os números vieram da Engenharia na revisão de 7 de dezembro. A área é em metros lineares, e não em metro quadrado: é assim que esta obra foi medida, e o valor na tela diz "ml" de propósito. O desenho do sistema ainda não existe — a Nataly foi pedir.',
      num: 2,
      title: 'Leben\n225',
      uf: 'DF',
      rows: [
        ['Local', 'Brasília, DF'],
        ['Aplicação', 'Estrutura de alumínio'],
        ['Perfil', '150×50'],
        ['Cor', 'Red Cedar'],
        ['Geometria', 'Orgânica'],
        ['Área', '10.487 ml']
      ],
      /* A versão tratada, a mesma do slide das três fotos: a de câmera
         estava torta e o Matheus endireitou. Ela é um pouco mais estreita
         (0,41 : 1 contra 0,45), o que no quadro quase quadrado da ficha
         significa só um corte de altura um pouco maior — o `cover` do
         quadro já resolve. */
      foto: 'img/leben/corredor-tratada.webp',
      fotoAlt: 'Corredor entre as lâminas verticais da fachada curva',
      /* A elevação da fachada, desenhada a partir da foto. Ver o cabeçalho
         de tools/fachada-leben.js: numa elevação a curva não aparece no
         contorno, aparece no ripado. */
      fachada: 'img/leben/ficha/fachada.svg',
      fachadaAlt: 'Elevação da fachada da Leben 225, em traço: o ripado fecha onde a parede gira',
      /* Um perfil só nesta obra, e por isso o quadro ocupa a faixa inteira
         em vez de ficar um cheio ao lado de um vazio. */
      perfis: [
        { svg: 'perfil-150x50', alt: 'Perfil 150 × 50 em perspectiva, com os rasgos de encaixe' }
      ]
      /* PENDENTE: o desenho do sistema, que vai ser construído à parte. */
    },

    {
      layout: 'triptico',
      label: 'Leben — a obra em escala',
      notes: 'Três voos do drone ao mesmo tempo, lado a lado. Usar para dar escala: é um conjunto inteiro, não uma fachada isolada — e são três ângulos da MESMA parede, que é o argumento da curva contínua. Dizer que o material de obra pronta ainda está sendo produzido; esta é a imagem mais recente que temos do conjunto.',
      eyebrow: 'Leben 225 · obra',
      title: 'O conjunto\nem escala',
      /* Os três voos de 14 de agosto, na pasta da Leben no Drive. Aqui o
         formato de celular do drone deixa de ser problema e vira o próprio
         layout: cada filme fica em pé, como foi gravado, e entra REDUZIDO
         — o contrário do fundo deitado da abertura, que sobe 2,7 ×. */
      media: [
        { video: 'video/leben-escala-1.mp4', poster: 'img/leben/escala-1.webp', alt: 'A curva da fachada vista de fora, com o canteiro ainda em terra' },
        /* O do meio é o voo longo, 64 s: o drone contorna o conjunto
           inteiro. Os outros dois têm 19 e 25, então os três se desencontram
           ao longo da fala — de propósito, três laços reiniciando em
           momentos diferentes incomodam menos que um corte simultâneo. */
        { video: 'video/leben-escala-2.mp4', poster: 'img/leben/escala-2.webp', alt: 'Volta completa pelo conjunto, do ripado de perto ao pátio inteiro' },
        { video: 'video/leben-escala-3.mp4', poster: 'img/leben/escala-3.webp', alt: 'A parede de brises de perto, acompanhando a curva' }
      ]
    },

    {
      layout: 'duo',
      label: 'Leben — a curva de perto',
      notes: 'Três fotos em pé, que é como a fachada se lê: de baixo para cima. A do meio é a que explica tudo — por dentro, as lâminas abrem e fecham conforme a curva avança, e é essa variação que faz o olho ler uma superfície contínua.',
      eyebrow: 'Leben 225',
      title: 'A curva, por fora\ne por dentro',
      media: [
        { src: 'img/leben/curva.webp', alt: 'Fachada curva vista de baixo, com as lâminas verticais', focal: '50% 45%' },
        /* A versão tratada do corredor, que veio da pasta da Leben no Drive
           (o PNG 27f708f7…, não o JPG de câmera ao lado dele). É a mesma
           foto da ficha, com o enquadramento mais fechado — por isso ela
           tem nome próprio e a ficha continua com o arquivo original. */
        { src: 'img/leben/corredor-tratada.webp', alt: 'Corredor entre a fachada de lâminas e o vidro', focal: '50% 50%' },
        { src: 'img/leben/conjunto.webp', alt: 'Encontro da fachada curva com o volume do conjunto', focal: '50% 50%' }
      ]
    },

    {
      layout: 'half',
      label: 'Leben — o que a curva exige',
      /* TEXTO PROVISÓRIO — revisão de 7 de dezembro.

         A versão anterior dizia o contrário do que esta obra é: "uma única
         seção de perfil", "sem peça sob medida", "sem corte em ângulo". A
         Nataly corrigiu os três pontos — teve corte em ângulo, são duas
         peças e é sob medida — e ficou de voltar com o texto que quer. O
         que está aqui é só o fato, sem o argumento: serve para apresentar,
         mas é dela a palavra final. */
      notes: 'Slide de conversa, não de foto. ATENÇÃO: texto provisório. A Nataly vai mandar a versão dela; o que está na tela diz o que a obra é (duas peças, corte em ângulo, sob medida) mas ainda não conta por quê.',
      eyebrow: 'Leben 225',
      title: 'A curva orgânica\npediu peça feita',
      text: 'A geometria não é um raio que se repete: é orgânica, e muda de curvatura ao longo da fachada. Por isso a solução não foi uma peça só — são duas seções, com corte em ângulo, sobre estrutura de alumínio.',
      destaques: ['Duas peças', 'Corte em ângulo'],
      media: {
        src: 'img/leben/curva.webp',
        alt: 'Detalhe da fachada curva em lâminas verticais',
        focal: '50% 40%'
      }
    },

    /* ===================================================================
       03 · BIOTIQUE — áreas comuns revestidas
       =================================================================== */

    {
      layout: 'abertura',
      label: '03 · Biotique — abertura',
      notes: 'Terceira obra, e a primeira com visita 360. Multifamiliar de alto padrão: a madeira aparece em quase toda área comum — hall, corredores, fitness, lounge, brinquedoteca. O desafio é constância: o mesmo tom em dezenas de ambientes com luz diferente.',
      num: 3,
      title: 'Biotique',
      local: 'São Paulo / SP',
      /* Não é só brise: a academia tem forro Shield 169×25, na mesma cor.
         A pastilha é também o que o cabeço de capítulo repete na margem
         direita de cada slide do Biotique (ver bordas.js). */
      ficha: 'Brises 25×50 e forro Shield 169×25 · Oak',
      /* Era a piscina, que é a MESMA foto que fecha o capítulo lá na frente.
         O lounge abre melhor: é interior, e o capítulo é sobre a madeira nas
         áreas comuns. A foto tem 1920 de largura e o palco também, então ela
         entra em escala 1:1 — o corte só tira altura. */
      src: 'img/biotique/lounge.webp',
      focal: '50% 50%',
      alt: 'Lounge do Biotique: parede ripada em madeira ecológica, do hall até os elevadores'
    },

    {
      layout: 'ficha',
      label: 'Biotique — ficha técnica',
      notes: 'Obra com visita 360 publicada no site: quinze ambientes. Se alguém pedir para ver um ambiente específico na live, o link do portfólio resolve — mas o slide 360 aqui já traz dois deles.',
      num: 3,
      title: 'Biotique',
      uf: 'SP',
      rows: [
        ['Local', 'São Paulo, SP'],
        ['Ano', '2026'],
        ['Aplicação', 'Brises e forro'],
        ['Perfil', '25×50 e Shield 169×25'],
        ['Cor', 'Oak'],
        ['Visita 360', '15 ambientes']
      ],
      foto: 'img/biotique/curva.webp',
      fotoAlt: 'Corredor curvo revestido em madeira ecológica',
      /* Esquema de encaixe vindo da Engenharia, em vez do explodido da
         Decathlon: aqui não há planta, só o corte em perspectiva. O que
         ele diz é o ritmo — 25 de peça, 13 de vão, 38 de módulo. */
      sistema: 'img/biotique/ficha/sistema.svg',
      sistemaAlt: 'Esquema de encaixe: perfis 25 × 50 montados no trilho, com 13 mm de vão entre eles',
      /* O 25×50 das paredes, que é o argumento do capítulo: um perfil só,
         de ponta a ponta. A peça é a mesma 50×25 da Decathlon; aqui ela se
         chama 25×50, como está na linha "Perfil" e no slide dos ambientes,
         por isso o `rotulo`.

         O segundo é o forro Shield 169×25 da academia, que chegou na pasta
         `wireframe/`. Ele está aqui porque a obra tem, não porque a live
         vá falar dele — quem olhar a ficha vê a obra inteira. */
      perfis: [
        { svg: 'perfil-50x25',  rotulo: '25 × 50',  alt: 'Perfil 25 × 50 em perspectiva, com os rasgos de encaixe' },
        { svg: 'shield-169x25', rotulo: '169 × 25', alt: 'Forro Shield 169 × 25 em perspectiva, com as ranhuras da face' }
      ]
    },

    /* ---------------------------------------------------------------------
       O PROCESSO, EM TRÊS TEMPOS

       Entram aqui, logo depois da ficha, porque a ficha termina nos dois
       desenhos do perfil — e o slide seguinte abre com esse mesmo perfil
       debaixo da serra. É o corte mais direto do capítulo: o desenho e a
       peça de verdade, um atrás do outro.

       Os três filmes são de celular e estão em pé. O motor não corta vídeo
       vertical — ele mostra inteiro, com as tarjas escuras dos lados —,
       então o formato deixa de ser problema. A meia-página dá altura cheia
       ao filme e sobra a outra metade para a frase.

       DE ONDE VÊM: video/biotique/, gravados em 11 de junho. São HEVC de
       celular, 1920 × 1080 girados, 119 MB no total; viraram H.264 720 ×
       1280 pela receita que está no README. Os .MOV originais ficam fora
       do repositório.

       FICARAM DE FORA, e estão na pasta caso queira um quarto tempo:
       `montagem brise 2` (a régua encostando na parede, mais fechado que o
       parafuso), `finalizado 2` (a parede curva inteira, de longe) e
       `forro` e `forro 2` — este último é o teto Shield 169×25 da academia,
       com as luminárias lineares, que hoje não tem imagem própria no deck.
       --------------------------------------------------------------------- */
    {
      layout: 'half',
      label: 'Biotique — processo · corte',
      notes: 'Primeiro dos três tempos. O filme tem 11 s e fica em laço — deixar rodando enquanto fala. Ponto: o perfil chega inteiro e é cortado na medida de cada ambiente; o produto não muda, a medida muda. Se perguntarem onde é: marcenaria, não é corte de obra.',
      eyebrow: 'Biotique · processo',
      title: 'Primeiro,\no corte',
      text: 'O perfil chega inteiro e sai da serra na medida do ambiente. É o mesmo 25 × 50 da ficha ao lado — o que muda de um espaço para o outro não é a peça, é o comprimento.',
      media: {
        video: 'video/biotique-corte.mp4',
        poster: 'img/biotique/corte-video.webp',
        alt: 'Perfil 25 × 50 sendo cortado na serra esquadrejadeira'
      }
    },

    {
      layout: 'half',
      label: 'Biotique — processo · montagem',
      notes: 'Segundo tempo, 10 s em laço. Ponto: a régua não vai direto na parede — vai sobre uma estrutura, e é o espaçamento entre as peças que dá o ritmo e absorve a curva. Essa é a mesma lógica da Leben, e a audiência costuma fazer a ligação sozinha.',
      eyebrow: 'Biotique · processo',
      title: 'Depois,\na montagem',
      text: 'Peça a peça, aparafusadas sobre a estrutura. O espaçamento entre elas é o que dá o ritmo da parede — e o que deixa o conjunto acompanhar a curva sem peça curva nenhuma.',
      media: {
        video: 'video/biotique-montagem.mp4',
        poster: 'img/biotique/montagem-video.webp',
        alt: 'Instalador fixando a estrutura do ripado na parede, com o trecho já montado ao lado'
      }
    },

    {
      layout: 'half',
      label: 'Biotique — processo · finalização',
      notes: 'Terceiro tempo, 9 s em laço. Fecha o bloco e emenda com o slide seguinte, dos ambientes: a partir daqui é tudo obra pronta. Ponto: de perto ainda se contam as peças; a três metros já é superfície.',
      eyebrow: 'Biotique · processo',
      title: 'E a superfície\nfechada',
      text: 'Fechado, o ripado deixa de se ler como peça e passa a se ler como superfície. De perto ainda se contam as réguas; a três metros, não mais.',
      media: {
        video: 'video/biotique-finalizado.mp4',
        poster: 'img/biotique/finalizado-video.webp',
        alt: 'Mão percorrendo a parede ripada já finalizada'
      }
    },

    {
      layout: 'cards',
      label: 'Biotique — onde a madeira entra',
      notes: 'Mostrar a variedade de ambiente com o mesmo material. Esse é o argumento comercial mais forte do Biotique: um perfil só, 25×50, resolvendo academia, salão e sala de reunião — três usos, três iluminações, mesma leitura. Se perguntarem do teto da academia: aquele é forro Shield 169×25, mesma cor Oak, e não é assunto desta live.',
      fotos: true,
      eyebrow: 'Biotique',
      title: 'Um perfil,\ntodos os ambientes',
      /* "nas paredes" não é preciosismo: o card do fitness mostra um teto
         que é outro produto, o forro Shield 169×25. Sem essas duas palavras
         a frase promete uma coisa que a própria foto desmente. */
      sub: 'Nas paredes, o mesmo 25×50 na cor Oak — do fitness ao salão de festas.',
      items: [
        { label: 'Fitness',          src: 'img/biotique/fitness.webp',  alt: 'Academia do Biotique com forro e parede em madeira' },
        { label: 'Salão de festas',  src: 'img/biotique/festas.webp',   alt: 'Salão de festas revestido em madeira ecológica' },
        { label: 'Sala de reunião',  src: 'img/biotique/reuniao.webp',  alt: 'Sala de reunião com parede ripada em madeira' }
      ]
    },

    {
      layout: 'duo',
      label: 'Biotique — hall e corredor',
      notes: 'As duas peças de maior impacto: o hall de entrada e o corredor curvo. A curva do corredor é feita com o mesmo perfil reto — o raio é absorvido pelo espaçamento, igual à Leben. Vale cruzar as duas obras aqui, a audiência costuma fazer essa ligação sozinha.',
      eyebrow: 'Biotique',
      title: 'Hall e corredor',
      media: [
        { src: 'img/biotique/hall.webp', alt: 'Hall de entrada do Biotique revestido em madeira', focal: '50% 50%' },
        { src: 'img/biotique/curva.webp', alt: 'Corredor curvo revestido em madeira ecológica', focal: '50% 50%' }
      ]
    },

    {
      layout: 'panorama',
      label: 'Biotique — 360 · Corredor Hub',
      notes: 'Primeira visita 360 da live. Arrastar devagar, 360 graus completos, e parar de frente para o ripado. Dizer que a foto é da obra entregue, não render. Se a conexão permitir, lembrar que qualquer pessoa pode abrir isso em lesco.com.br/projetos/biotique.',
      src: 'img/biotique/pano-corredor.webp',
      poster: 'img/biotique/pano-corredor-poster.webp',
      alt: 'Visita 360 do corredor Hub do Biotique',
      ambiente: 'Corredor Hub · São Paulo, SP',
      yaw: -180,
      eyebrow: 'Visita 360',
      title: 'Ande pela obra'
    },

    {
      layout: 'panorama',
      label: 'Biotique — 360 · Hall de entrada',
      notes: 'Segundo ambiente, para mostrar que o 360 não é um truque de um slide só. Aqui o ponto é a luz: o mesmo Oak lido sob iluminação artificial e sob a luz do jardim, na mesma panorâmica. Girar até encontrar a palmeira.',
      src: 'img/biotique/pano-hall.webp',
      poster: 'img/biotique/pano-hall-poster.webp',
      alt: 'Visita 360 do hall de entrada do Biotique',
      ambiente: 'Hall de entrada · São Paulo, SP',
      yaw: -60,
      eyebrow: 'Visita 360',
      title: 'O mesmo tom,\nduas luzes'
    },

    {
      layout: 'slideshow',
      label: 'Biotique — pronto',
      notes: 'Fecha o Biotique com as áreas comuns entregues, cinco fotos trocando sozinhas a cada 3,6 s — dá o tempo de uma frase por imagem, e não precisa clicar. Ponte: até aqui foram obras grandes, de incorporação. As duas próximas são casas — mesma madeira, escala e exigência completamente diferentes.',
      eyebrow: 'Entregue',
      title: 'Biotique',
      /* Era uma foto só, da piscina, e nela o revestimento quase não
         aparecia — o slide que fecha o capítulo mostrava tudo menos o que a
         Lesco fez. Agora são cinco, escolhidas pelo Matheus, e em todas a
         madeira está em cena.

         A `piscina.webp` saiu do deck por isso. A `solarium.webp`, que
         estava no repositório sem uso, entra no lugar dela: é a mesma área,
         com as fachadas ripadas no enquadramento. */
      fotos: [
        { src: 'img/biotique/patio.webp',    alt: 'Pátio do Biotique com o parquinho e a quadra, cercado pelos volumes revestidos em madeira' },
        { src: 'img/biotique/fitness.webp',  alt: 'Academia do Biotique, com o forro Shield 169 × 25 e a parede ripada' },
        { src: 'img/biotique/festas.webp',   alt: 'Salão de festas do Biotique, com a parede curva revestida em madeira' },
        { src: 'img/biotique/reuniao.webp',  alt: 'Sala de reunião do Biotique, revestida em madeira de parede a parede' },
        { src: 'img/biotique/solarium.webp', alt: 'Solário e piscina do Biotique, com as fachadas em madeira ecológica' }
      ]
    },

    /* ===================================================================
       04 · RESIDENCIAL CURITIBA — muxarabi e deck

       PENDENTE: a revisão pede um vídeo neste capítulo. O arquivo vem
       depois. O lugar natural é logo após o slide do muxarabi, antes das
       visitas 360 — vídeo e 360 juntos cansam, e a 360 é a mais forte.
       =================================================================== */

    {
      layout: 'abertura',
      label: '04 · Curitiba — abertura',
      notes: 'Quarta obra. Projeto da Arquitetare, em Curitiba. O muxarabi 30×60 fecha a fachada inteira voltada para o jardim: filtra sol e olhar sem fechar a vista de dentro. É o tipo de peça que vende sozinha quando o cliente vê de perto.',
      num: 4,
      title: 'Residencial',
      local: 'Curitiba / PR',
      ficha: 'Muxarabi · 30×60 · Red Cedar',
      src: 'img/curitiba/jardim.webp',
      focal: '50% 55%',
      alt: 'Casa em Curitiba com fachada em muxarabi de madeira ecológica'
    },

    {
      layout: 'ficha',
      label: 'Curitiba — ficha técnica',
      /* Revisão de 7 de dezembro: a obra entra como muxarabi, só. O deck
         continua nas fotos do pátio, mas saiu da ficha e do nome. */
      notes: 'A aplicação é o muxarabi. O deck aparece nas fotos do pátio e pode ser citado de passagem, mas não é o que esta obra veio mostrar.',
      num: 4,
      title: 'Residencial',
      uf: 'PR',
      rows: [
        ['Local', 'Curitiba, PR'],
        ['Ano', '2026'],
        ['Arquitetura', 'Arquitetare'],
        ['Aplicação', 'Muxarabi'],
        ['Perfil', '30×60'],
        ['Cor', 'Red Cedar']
      ],
      foto: 'img/curitiba/muxarabi.webp',
      fotoAlt: 'Muxarabi 30×60 em madeira ecológica, visto de perto',

      /* Os dois desenhos saíram do mesmo executivo da porta frontal
         (VALÉRIA - ALPHAVILLE - PORTA FRENTE, 10/10/2025), recortado por
         tools/desenho-valeria.py: a elevação vai na banda verde, como a
         fachada da Decathlon, e a planta ocupa o quadro do sistema.

         A planta é o desenho que explica o muxarabi: vista de cima, dá
         para ver a profundidade de cada peça da trama e o ângulo das duas
         folhas de vidro entre os dois painéis. */
      sistema: 'img/curitiba/ficha/sistema.svg',
      sistemaAlt: 'Planta da porta frontal: a profundidade dos painéis de muxarabi e o ângulo das folhas de vidro, vistos de cima',
      fachada: 'img/curitiba/ficha/fachada.svg',
      fachadaAlt: 'Elevação da porta frontal: dois painéis de muxarabi 30×60 ladeando duas folhas de vidro, 4790 × 3116 mm',
      /* A elevação é quase quadrada (1,54 : 1), e não a fita de 5,45 : 1
         que a banda recebe na Decathlon. Sem este aviso ela entraria
         deitada na caixa comprida e sairia do tamanho de um selo. */
      fachadaBloco: true,

      /* Um desenho só: a obra tem um perfil e nada mais. O quadro abre na
         largura inteira em vez de deixar metade vazio — mesma regra da
         Leben. O arquivo veio da pasta `wireframe/` do deck. */
      perfis: [
        { svg: 'muxarabi-30x60', rotulo: '30 × 60', alt: 'Perfil 30 × 60 do muxarabi em perspectiva' }
      ]
    },

    {
      layout: 'photo',
      label: 'Curitiba — o muxarabi',
      notes: 'A peça principal da obra. Apontar a trama: o vão entre as peças é constante e os montantes somem atrás dela. De dentro a casa enxerga o jardim inteiro; de fora não se vê para dentro. É esse o argumento, e ele não aparece em catálogo.',
      src: 'img/curitiba/muxarabi.webp',
      alt: 'Muxarabi 30×60 em madeira ecológica fechando a fachada, junto à porta de entrada',
      focal: '50% 50%',
      eyebrow: 'Residencial · Curitiba',
      title: 'A trama que filtra\nsol e olhar',
      drift: true
    },

    /* ===================================================================
       O EXECUTIVO DA PORTA

       Dois slides de desenho no meio do capítulo, entre a foto da porta e
       o movimento dela. A ordem é: vê a porta, vê como ela é feita, vê ela
       andar.

       Os quatro desenhos saem da prancha PE17-9 R-17, da Arquitetare, de
       novembro de 2024 — a mesma obra do executivo que já dá a elevação e
       a planta da ficha, mas outra prancha, mais detalhada. Recorte em
       tools/prancha-pe17.py.

       O que ficou de fora do recorte, e por quê, está escrito no cabeçalho
       do script: o carimbo, com o nome dos proprietários da casa, o
       endereço do lote e os registros dos profissionais, não entra numa
       live. As chamadas de texto do CAD também não: em 6 pt reduzidas ao
       quadro do slide ninguém leria, e o que elas dizem está aqui no
       texto, em corpo de leitura.
       =================================================================== */
    {
      layout: 'detail',
      label: 'Curitiba — o executivo da porta',
      notes: 'A prancha que a obra recebe. O ponto: a porta inteira é um desenho antes de ser uma peça — os quatro painéis, quem gira e quem é fixo, e a cota de cada um. Se perguntarem o puxador, é um Zen Minimalist niquelado, especificado pela arquitetura; não é Lesco e não está no desenho de propósito.',
      eyebrow: 'Curitiba · projeto executivo',
      title: 'Quatro painéis,\ndois que giram',
      text: 'O vão tem 480 × 315 cm. Nas pontas, dois painéis fixos de 110; no meio, duas folhas de giro de 120 cada. A planta mostra o que a elevação não diz: por dentro o muxarabi encontra painel de ACM na cor da esquadria e vidro incolor.',
      media: [
        {
          src: 'img/curitiba/executivo/elevacao.svg',
          draw: true,
          alt: 'Elevação externa da porta principal: dois painéis fixos de muxarabi ladeando duas folhas de giro, cotadas 110, 120, 120 e 110 num vão de 480'
        },
        {
          src: 'img/curitiba/executivo/planta.svg',
          draw: true,
          alt: 'Planta da porta principal: a espessura dos painéis e o arco das duas folhas de giro, vistos de cima'
        }
      ]
    },

    {
      layout: 'detail',
      label: 'Curitiba — o corte da trama',
      notes: 'O desenho em 1:5, que é onde o muxarabi deixa de ser desenho e vira peça. O número para falar: 3,5 de peça, 3 de vão, 3,5 de peça — é esse ritmo que faz a trama filtrar sem fechar. O segundo corte mostra o encontro das três coisas: trama, ACM e vidro.',
      eyebrow: 'Curitiba · detalhe 1:5',
      title: '3,5 de peça,\n3 de vão',
      text: 'A trama não é um padrão desenhado na superfície: é peça e vazio, alternados, com a espessura cotada. O corte do batente mostra os três materiais se encontrando — o muxarabi vazado por fora, o painel de ACM no miolo e o vidro.',
      media: [
        {
          src: 'img/curitiba/executivo/trama.svg',
          draw: true,
          alt: 'Detalhe 1:5 da trama do muxarabi, cotado 3,5 de peça, 3 de vão e 3,5 de peça'
        },
        {
          src: 'img/curitiba/executivo/batente.svg',
          draw: true,
          alt: 'Detalhe 1:5 do batente: o muxarabi vazado, o painel de ACM e o vidro se encontrando'
        }
      ]
    },

    /* ---------------------------------------------------------------------
       O MUXARABI ANDANDO

       Quatro posições reais dos painéis, uma atrás da outra, em laço. O
       slide anterior diz o que a trama faz; este diz que ela não é fixa.

       DE ONDE VEM: as quatro panorâmicas do pátio da visita 360 —
       `Pátio 1`, `2`, `3` e `4` do tour residencial-curitiba, que são os
       arquivos c4, c5, c6 e c8 em LESCO-VIEWER. O fotógrafo moveu os
       painéis entre uma foto e outra; as três levam o mesmo aviso no
       hotspot: "Estes painéis móveis podem ser realocados de acordo com a
       necessidade e posição do sol."

       As quatro saíram das equirretangulares de 11904 × 5952 pela mesma
       mira — v360 rectilinear, yaw −10, pitch 5, h_fov 110 —, e conferi
       que registram: o deslocamento entre elas é dx 0, dy 0 na faixa do
       telhado e no canto da grama. Sem isso o laço tremeria, e é o tremor
       que estragaria o efeito: aqui o único movimento tem que ser o dos
       painéis. A receita está no README.

       A ORDEM é a do vão andando pela fachada, da direita para a esquerda:
       tudo fechado, abre à direita do centro, abre no centro, e enfim os
       painéis todos recolhidos, com a esquerda inteira livre. Volta ao
       fechado e recomeça.

       Sem `drift`: o zoom lento do motor brigaria com o movimento dos
       painéis, e aí nada se lê. No PDF sai a primeira, fechada.
       --------------------------------------------------------------------- */
    {
      layout: 'slideshow',
      label: 'Curitiba — o muxarabi anda',
      notes: 'Deixar rodando e esperar duas voltas antes de falar — a audiência precisa de uma volta para perceber que a foto não é a mesma. Ponto: o muxarabi não é painel fixo, são folhas que correm na fachada, e o morador abre o que quiser conforme o sol. As quatro posições são reais, da vistoria; é o mesmo ponto de câmera nas quatro. Se perguntarem do mecanismo: correm em trilho, e a peça é a mesma 30×60 de sempre.',
      eyebrow: 'Residencial · Curitiba',
      title: 'E ela corre\ncom o sol',
      tempo: 1.5,
      /* Corte seco, sem cruzamento: as quatro são a mesma vista, e um
         dissolve borraria justamente o painel andando, que é a única coisa
         que esse slide tem para mostrar. GIF corta. */
      fusao: 0,
      fotos: [
        { src: 'img/curitiba/muxarabi-mov-1.webp', alt: 'Fachada com o muxarabi fechado de ponta a ponta' },
        { src: 'img/curitiba/muxarabi-mov-2.webp', alt: 'Painéis recuados, abrindo a porta de vidro à direita do centro' },
        { src: 'img/curitiba/muxarabi-mov-3.webp', alt: 'Painéis abertos no centro, com a janela e a persiana à vista' },
        { src: 'img/curitiba/muxarabi-mov-4.webp', alt: 'Painéis recolhidos à direita, com a fachada da esquerda inteira aberta' }
      ]
    },

    {
      layout: 'duo',
      label: 'Curitiba — pátio e deck',
      notes: 'A segunda aplicação. O deck Red Cedar encontra o muxarabi da mesma cor: a casa inteira trabalha num tom só, variando textura em vez de cor. Se alguém perguntar sobre manutenção do deck externo, é aqui que entra a garantia de 10 anos.',
      eyebrow: 'Residencial · Curitiba',
      title: 'Mesma cor,\noutra textura',
      media: [
        { src: 'img/curitiba/patio.webp', alt: 'Pátio da casa com piscina, deck e o muxarabi ao fundo', focal: '50% 50%' },
        { src: 'img/curitiba/deck.webp', alt: 'Deck em madeira ecológica na cor Red Cedar', focal: '50% 55%' }
      ]
    },

    {
      layout: 'panorama',
      label: 'Curitiba — 360 · Pátio',
      notes: 'Visita 360 do pátio. Girar até o muxarabi e parar. Esta é a melhor demonstração da live: de dentro do pátio dá para ver a fachada inteira e perceber que o muxarabi não é um painel decorativo, é o fechamento da casa.',
      src: 'img/curitiba/pano-patio.webp',
      poster: 'img/curitiba/pano-patio-poster.webp',
      alt: 'Visita 360 do pátio da casa em Curitiba, com o muxarabi na fachada',
      ambiente: 'Pátio · Curitiba, PR · Arquitetare',
      yaw: -50,
      eyebrow: 'Visita 360',
      title: 'Por fora da casa'
    },

    {
      layout: 'panorama',
      label: 'Curitiba — 360 · Sala principal',
      notes: 'Agora por dentro, para fechar o argumento do muxarabi: daqui se enxerga o jardim atrás da trama. É o par do slide anterior, e é a resposta visual para quem acha que muxarabi escurece ambiente.',
      src: 'img/curitiba/pano-sala.webp',
      poster: 'img/curitiba/pano-sala-poster.webp',
      alt: 'Visita 360 da sala principal da casa em Curitiba',
      ambiente: 'Sala principal · Curitiba, PR · Arquitetare',
      yaw: -20,
      eyebrow: 'Visita 360',
      title: 'E por dentro'
    },

    {
      layout: 'photo',
      label: 'Curitiba — pronta',
      notes: 'Fecha a obra de Curitiba com a casa vista do jardim. Ponte para a última: Maringá é da mesma região, mas a solução é oposta — lá a madeira não filtra, ela fecha e abre.',
      src: 'img/curitiba/jardim.webp',
      alt: 'Casa em Curitiba entregue, vista do jardim, com o muxarabi na fachada',
      focal: '50% 55%',
      eyebrow: 'Entregue',
      title: 'Residencial · Curitiba'
    },

    /* ===================================================================
       05 · RESIDENCIAL MARINGÁ — brise pivotante
       =================================================================== */

    {
      layout: 'abertura',
      label: '05 · Maringá — abertura',
      notes: 'Última obra. Projeto da Ao Cubo Arquitetura, em Maringá, conhecida internamente como Casa Marcos Marin. Aqui a madeira é o volume inteiro: a casa se apresenta para a rua como um bloco fechado em madeira, e o brise pivotante é o que decide quanto dela abre.',
      num: 5,
      title: 'Residencial',
      local: 'Maringá / PR',
      ficha: 'Brise pivotante e revestimento · 100×35 e 124×15,5',
      src: 'img/maringa/fachada.webp',
      focal: '50% 50%',
      alt: 'Fachada da casa em Maringá, revestida em madeira ecológica'
    },

    {
      layout: 'ficha',
      label: 'Maringá — ficha técnica',
      notes: 'Dois produtos na mesma casa, e é esse o ponto da ficha: o 100 × 35 é o brise que pivota, o 124 × 15,5 é o Shield que reveste todo o resto — fachada, paredes do pátio e forro. Esta ficha não tem linha de cor nem desenho do sistema: nenhum dos dois chegou, e a prancheta se encurtou em vez de mostrar lacuna. Se perguntarem a cor, é o que falta fechar com a Engenharia.',
      num: 5,
      title: 'Residencial',
      uf: 'PR',
      rows: [
        ['Local', 'Maringá, PR'],
        ['Ano', '2026'],
        ['Arquitetura', 'Ao Cubo Arquitetura'],
        ['Aplicação', 'Brise pivotante e revestimento'],
        ['Perfil', '100×35 e 124×15,5']
      ],
      /* Esta ficha é a exceção da apresentação, e de propósito. A cor não
         foi confirmada e o desenho do sistema desta obra não chegou, então
         em vez de deixar uma linha escrita "a confirmar" e um quadro grande
         vazio, a ficha se adapta: a linha some e os dois desenhos de perfil
         ocupam o lugar do sistema. Fica uma prancheta mais curta, e não uma
         prancheta com buracos. */
      perfisNoSistema: true,
      foto: 'img/maringa/patio.webp',
      fotoAlt: 'Pátio da casa em Maringá: o brise pivotante 100 × 35 de um lado, o revestimento Shield do outro',
      /* As duas peças da obra, lado a lado. O caminho da pasta do Drive não
         diz nenhuma das duas — ele para em "material a confirmar" —, então
         elas vieram do Matheus, por escrito. Quem for conferir depois:
         não é dedução por foto. */
      perfis: [
        { svg: 'brise-100x35',  rotulo: '100 × 35',   alt: 'Perfil 100 × 35 do brise pivotante em perspectiva' },
        { svg: 'shield-124x15', rotulo: '124 × 15,5', alt: 'Perfil Shield 124 × 15,5 do revestimento em perspectiva' }
      ]
    },

    {
      layout: 'photo',
      label: 'Maringá — da rua',
      notes: 'Como a casa se apresenta. Fechada, ela é um volume de madeira só — sem janela aparente da rua. Perguntar para a audiência onde está a entrada: quase ninguém acha de primeira, e é esse o efeito que o projeto queria.',
      src: 'img/maringa/fachada.webp',
      alt: 'Casa em Maringá vista da rua, com o volume em madeira ecológica fechado',
      focal: '50% 50%',
      eyebrow: 'Residencial · Maringá',
      title: 'Um volume\nfechado para a rua',
      drift: true
    },

    /* ---------------------------------------------------------------------
       O BRISE QUE PIVOTA, EM DOIS FILMES

       Os dois saíram da mesma visita de 15/10/2026, gravados de pé no
       celular. O de fora é o movimento inteiro, da parede fechada ao
       ripado; o de dentro é o mesmo giro visto do pátio.

       FICARAM DE FORA, e estão na pasta: `brise abrindo por fora 2` (o
       fechamento, que é o de fora ao contrário) e `IMG_5436` (uma
       panorâmica do pátio e da piscina, sem o brise se mexendo).
       --------------------------------------------------------------------- */
    {
      layout: 'half',
      label: 'Maringá — o brise abre, de fora',
      notes: 'O filme tem 23 s e fica em laço. Ponto da fala: a fachada do slide anterior não é uma parede, é um brise fechado. Cada peça gira no próprio eixo e o mesmo plano vira ripado. Se perguntarem o acionamento, ainda está com a Engenharia.',
      eyebrow: 'Residencial · Maringá',
      title: 'A parede\nque gira',
      text: 'Cada peça do 100 × 35 pivota no próprio eixo. Fechada, a fachada é um plano contínuo de madeira; aberta, ela vira ripado e deixa passar luz, ar e vista. É a mesma fachada, em duas posições.',
      media: {
        video: 'video/maringa-brise-abre.mp4',
        poster: 'img/maringa/brise-abre-video.webp',
        alt: 'Brise pivotante 100 × 35 girando e abrindo a fachada, visto da rua'
      }
    },

    /* ---------------------------------------------------------------------
       FECHADO E ABERTO, NO MESMO QUADRO

       O par veio da câmera no tripé, do pátio: dois PNGs de 4000 × 2250 em
       que só os brises mudam de posição. Conferi o registro por correlação
       em duas regiões que não se mexem — a parede de vidro da direita e o
       canto da piscina —, e o deslocamento é zero nas duas. É isso que faz
       o corte seco funcionar: se as fotos tremessem um pixel, o tremor
       roubaria a cena, porque num laço assim o olho vai no que se move.

       Mesma receita do muxarabi de Curitiba. A diferença é que lá são
       quatro posições de um painel correndo no trilho, e aqui são dois
       estados de uma peça que gira: não há meio-termo para mostrar.

       Os PNGs originais ficam em video/residencial maringá/, fora do Git.
       --------------------------------------------------------------------- */
    {
      layout: 'slideshow',
      label: 'Maringá — fechado e aberto',
      notes: 'Deixar rodando e esperar duas voltas antes de falar — a audiência precisa de uma volta para perceber que é a mesma foto. Ponto: é o mesmo ponto de câmera nos dois quadros, e a única coisa que muda é o ângulo das peças. Fechado vira parede, aberto vira ripado, e nada mais na casa se mexe. Se perguntarem o acionamento, ainda está com a Engenharia.',
      eyebrow: 'Residencial · Maringá',
      title: 'Dois estados,\num só plano',
      tempo: 1.5,
      /* Corte seco: as duas são a mesma vista, e um cruzamento borraria o
         brise girando, que é a única coisa que este slide tem a mostrar. */
      fusao: 0,
      fotos: [
        { src: 'img/maringa/brise-fechado.webp', alt: 'Pátio da casa em Maringá com o brise pivotante fechado, formando uma parede contínua de madeira' },
        { src: 'img/maringa/brise-aberto.webp',  alt: 'O mesmo pátio com o brise pivotante aberto, deixando ver a rua e o gramado através das peças' }
      ]
    },

    {
      layout: 'half',
      label: 'Maringá — o brise abre, de dentro',
      notes: 'Mesmo movimento, outro lado. Aqui o argumento muda: aberto o brise não some, ele emoldura. Quem decide quanto a casa abre é o morador, e não o projeto — é o que separa brise pivotante de brise fixo.',
      eyebrow: 'Residencial · Maringá',
      title: 'O mesmo giro,\nvisto de dentro',
      text: 'Do pátio, o brise aberto não desaparece: ele vira moldura. A casa continua fechada para quem passa na rua e aberta para quem está dentro — e o quanto ela abre é escolha de quem mora, não do projeto.',
      media: {
        video: 'video/maringa-brise-dentro.mp4',
        poster: 'img/maringa/brise-dentro-video.webp',
        alt: 'Brise pivotante 100 × 35 visto do pátio interno, com as peças em ângulo'
      }
    },

    {
      layout: 'duo',
      label: 'Maringá — o outro lado',
      notes: 'O oposto da fachada: nos fundos a casa abre inteira para a piscina. Mesma madeira, mesma linguagem, função invertida — fechar na rua, abrir no pátio. É a leitura que amarra a obra.',
      eyebrow: 'Residencial · Maringá',
      title: 'Fecha na rua,\nabre no pátio',
      media: [
        { src: 'img/maringa/piscina.webp', alt: 'Área da piscina da casa em Maringá, com a parede em madeira', focal: '50% 50%' },
        { src: 'img/maringa/estar.webp', alt: 'Estar da casa em Maringá aberto para o pátio', focal: '50% 50%' }
      ]
    },

    {
      layout: 'half',
      label: 'Maringá — o revestimento',
      notes: 'O segundo produto da obra, e o que explica por que a casa lê como peça única. Fora do brise é tudo Shield 124 × 15,5: fachada, paredes do pátio e forro, na mesma cor. O filme veio da câmera 360, reenquadrado — por isso a linha do teto curva um pouco.',
      eyebrow: 'Residencial · Maringá',
      title: 'O que não gira\né revestimento',
      text: 'Fora do brise, a casa inteira é Shield 124 × 15,5 — a mesma peça na fachada, nas paredes do pátio e no forro. É por isso que o volume lê como uma coisa só: o que muda de um plano para o outro é a função, não o material.',
      media: {
        video: 'video/maringa-shield.mp4',
        poster: 'img/maringa/shield-video.webp',
        alt: 'Revestimento Shield 124 × 15,5 nas paredes e no forro do pátio'
      }
    },

    {
      layout: 'panorama',
      label: 'Maringá — 360 · Fachada',
      notes: 'A visita 360 mais forte da live: estamos na calçada, em frente à casa. Girar 180 graus para mostrar que do outro lado é rua residencial comum — o contraste é o argumento. Esta panorâmica é a mesma que está publicada no portfólio do site.',
      src: 'img/maringa/pano-fachada.webp',
      poster: 'img/maringa/pano-fachada-poster.webp',
      alt: 'Visita 360 da fachada da casa em Maringá',
      ambiente: 'Fachada · Maringá, PR · Ao Cubo Arquitetura',
      yaw: -50,
      eyebrow: 'Visita 360',
      title: 'Da calçada'
    },

    {
      layout: 'panorama',
      label: 'Maringá — 360 · Pátio interno',
      notes: 'Agora dentro do pátio, com a casa aberta. Aqui dá para ver o brise pivotante na posição em que ele estava no dia da visita. Se a pergunta sobre o giro vier, é neste slide que ela aparece — e a resposta de acionamento ainda está com a Engenharia.',
      src: 'img/maringa/pano-patio.webp',
      poster: 'img/maringa/pano-patio-poster.webp',
      alt: 'Visita 360 do pátio interno da casa em Maringá',
      ambiente: 'Pátio interno · Maringá, PR · Ao Cubo Arquitetura',
      yaw: -70,
      eyebrow: 'Visita 360',
      title: 'Dentro do pátio'
    },

    {
      layout: 'photo',
      label: 'Maringá — pronta',
      notes: 'Último slide de obra da live, e o único fecho em filme. São 45 s da casa entregue, em laço: deixar rodando e ficar em silêncio dois segundos antes de passar para o fechamento. O original tem 1920 × 1080 e 145 MB; aqui vai em 1280, 9,6 MB.',
      video: 'video/maringa-finalizacao.mp4',
      poster: 'img/maringa/finalizacao-video.webp',
      alt: 'Casa em Maringá entregue, percorrida do pátio à piscina',
      eyebrow: 'Entregue',
      title: 'Residencial · Maringá'
    },

    /* ===================================================================
       FECHAMENTO
       =================================================================== */

    {
      layout: 'checklist',
      label: 'O que as cinco obras mostram',
      /* Daqui para a frente não é mais obra nenhuma: é o fecho da live.
         O cabeço de capítulo para aqui (ver bordas.js). */
      fechamento: true,
      notes: 'Fechamento que amarra as cinco, em vez de terminar na última foto. Cada linha corresponde a uma obra, na ordem em que apareceram — se alguém pedir exemplo, o exemplo é o capítulo que acabou de passar.',
      eyebrow: 'Fechamento',
      title: 'O que as cinco\nobras mostram',
      /* As cinco linhas são as da revisão. A segunda mudou de conteúdo, e
         não só de palavra: o que acompanha o raio passou a ser o
         espaçamento E a angulação — é o mesmo fato que corrigiu o slide da
         Leben, onde teve corte em ângulo. */
      items: [
        { label: 'O mesmo produto resolve escalas diferentes', text: 'Desde escalas residenciais a comerciais.' },
        { label: 'A curva não pede peça especial', text: 'O que acompanha o raio é o espaçamento e a angulação.' },
        { label: 'O mesmo brise atende diferentes aplicações', text: 'Tanto como revestimento de fachada, como forro.' },
        { label: 'Cor única, texturas diferentes', text: 'Cada peça tem sua diferenciação de tonalidade.' },
        { label: 'A madeira é o volume arquitetônico', text: 'Em Maringá ela não reveste a casa, ela é a casa.' }
      ]
    },

    {
      layout: 'half',
      label: 'Chamada — visita 360',
      notes: 'Chamada da live, depois da conclusão e antes do encerramento. O link do portfólio vai na descrição — conferir antes de entrar ao vivo que as obras de hoje estão publicadas. A caixa da direita é uma visita de verdade: arrastar nela ao vivo é a demonstração do que se está pedindo para a sala fazer depois. E é o Artesano, obra que NÃO apareceu na live — serve para dizer que o portfólio tem mais do que isto aqui.',
      eyebrow: 'Para ver depois',
      title: 'Entre nas obras\npelo site',
      text: 'As visitas 360 que você viu hoje estão publicadas no portfólio, junto com outras obras. Dá para andar por elas pelo celular, girar e aproximar — são fotografias da obra entregue, não render.',
      destaques: ['lesco.com.br/portfolio', 'Link na descrição'],
      /* A única caixa de mídia da apresentação que é uma visita 360 sem ser
         um slide 360. A foto plana fica por baixo: é ela que aparece
         enquanto a panorâmica de 4096 px carrega, e é ela, sozinha, que vai
         para o PDF. Quem monta o canvas por cima é a prancheta — ver
         `montarEm` em panorama.js. */
      media: {
        src: 'img/artesano/pano-fachada-poster.webp',
        pano: 'img/artesano/pano-fachada.webp',
        panoLargura: 1560,
        panoAltura: 1520,
        alt: 'Visita 360 da entrada do Artesano, em Londrina: o letreiro na parede e o brise ao lado',
        focal: '50% 50%'
      }
    },

    /* ===================================================================
       A REVELAÇÃO

       Três slides e o fim da live. Até aqui a apresentação inteira já está
       vestida com a identidade de 2027 — paleta, tipografia, o grafismo de
       bandas nas aberturas — mas a marca na tela continuou sendo a de
       sempre. É isto que faz a virada funcionar: a sala passou uma hora
       vendo a cara nova sem saber, e o que falta é o nome.

       Os layouts `revelacao` e `marca` estão em revelacao.js, ao lado.
       =================================================================== */

    {
      layout: 'cover',
      label: 'A virada',
      notes: 'Pausa. Mudar o tom de voz aqui — a parte técnica acabou. Não adiantar nada do que vem: a frase na tela já diz que tem mais, e o resto é o filme. Conferir antes da live que o som da sala está ligado e no volume certo; o próximo slide depende disso.',
      tone: 'ink',
      logo: false,
      eyebrow: 'Antes de encerrar',
      title: 'Falta uma\ncoisa',
      sub: 'As cinco obras que vocês viram são feitas do mesmo jeito há dezesseis anos. O que muda a partir de hoje é outra coisa.',
      transition: 'fade',

      /* As guias em traço, que são o primeiro quadro do filme. A sala vê a
         imagem parada aqui e, no slide seguinte, ela começa a se desenhar:
         a passagem carrega uma forma que já estava na tela, que é o que
         MOTION.md §4 pede de uma emenda. */
      background: {
        src: 'img/marca/grafismo-linhas.webp',
        overlay: 'left',
        alt: ''
      }
    },

    {
      layout: 'revelacao',
      label: 'O filme da marca',
      notes: 'O número principal. O filme NÃO começa sozinho: clique no botão quando a sala estiver em silêncio — navegador nenhum deixa um vídeo com som tocar sozinho, e aqui isso joga a favor. São 57 segundos com trilha. Não falar por cima. Quando acabar, o último quadro fica na tela e o slide seguinte continua exatamente dele.',
      src: 'video/institucional.mp4',
      poster: 'img/marca/institucional-poster.webp',
      alt: 'Filme institucional da identidade Lesco 2027',
      eyebrow: 'Lesco 2027',
      convite: 'clique para começar'
    },

    {
      layout: 'marca',
      label: 'A marca nova',
      notes: 'Mesmo quadro em que o filme termina, agora parado: nada se mexe na passagem. É aqui que se fala sobre o rebrand e se abre para perguntas. O contato fica no pé da tela o tempo que for preciso.',
      logo: 'img/marca/logo-2027.svg',
      alt: 'Lesco — marca de 2027',
      tagline: 'Arquitetura feita\npara o amanhã',
      chao: '#aabbc6',
      esquerda: 'lesco.com.br · @lesco_br',
      direita: 'Itajaí — SC · São Paulo — SP'
    }

  ]
};
