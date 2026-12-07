/* ===========================================================================
   AS OBRAS DO PORTFÓLIO

   Este é o arquivo que o editor grava. Dá para editar à mão também — é
   JavaScript comum —, mas o editor evita erro de digitação e cuida da
   conversão das fotos:

       ABRIR EDITOR DO PORTFOLIO.cmd

   A ORDEM
   `produtos` é a ordem dos capítulos. `obras` é a ordem dentro deles: o
   deck agrupa por produto e respeita a sequência desta lista.

   O produto vazio é o "Não categorizado": o lugar de espera de quem o
   caminho da pasta não posicionou. `sugestao` é o que a foto aparenta ser,
   anotado na triagem — serve de atalho no editor e não posiciona nada
   sozinho.

   `observacao` é opcional e é a única informação do slide além das cinco
   de sempre. Serve para comentar a solução aplicada naquela obra. Vazia,
   nada muda: a linha simplesmente não existe no slide.

   AS PEÇAS
   No máximo três por obra, foto ou vídeo:

     { src: "img/<obra>/01.webp", alt, w, h }
     { video: "video/<obra>/03.mp4", poster: "img/<obra>/03.webp", alt, w, h }

   `w` e `h` são do arquivo convertido, e não enfeite: é por eles que o
   layout sabe que a peça está em pé e a mostra inteira, em vez de cortar.
   Peça em pé sem eles entra cortada.

   `origem` é a pasta no Drive de onde a peça saiu. Não aparece na tela —
   fica nas notas do apresentador (tecla N), para achar o material depois.
   ======================================================================== */

window.PORTFOLIO = {

  /* A foto da capa e o rodapé dela. */
  capa: { src: "img/vaz-batel/01.webp", focal: "50% 50%", overlay: "left" },
  rodape: "Lesco · Portfólio de obras",

  /* O encerramento. */
  encerramento: {
    left: "lesco.com.br",
    right: ""
  },

  /* Os capítulos, na ordem em que aparecem. */
  produtos: [
    { id: "brise", nome: "Brise" },
    { id: "forro", nome: "Forro" },
    { id: "revestimento", nome: "Revestimento" },
    { id: "deck", nome: "Deck" },
    { id: "muxarabi", nome: "Muxarabi" },
    { id: "", nome: "Não categorizado" }
  ],

  /* As obras. */
  obras: [
    {
      id: "arena-handebol",
      nome: "Arena Handebol",
      cidade: "Rio de Janeiro",
      uf: "RJ",
      produto: "brise",
      perfil: "Geração Panel",
      cor: "Merbau",
      observacao: "Projetada para ser desmontada e montada após o término das olimpíadas. Sistema de fixação é diferente dos tradicionais hoje vendidos. os brises eram como um perfil C fechado, e na linearidade por trás era engatado a estrutura de alumínio já vindo de fábrica.",
      origem: "ARENA HANDEBOL - RJ - RIO DE JANEIRO - GERAÇÃO PANEL - BRISE\\IMAGENS EM ALTA",
      pecas: [
        { src: "img/arena-handebol/01.webp", alt: "Obra Arena Handebol, Rio de Janeiro · RJ — brise Geração Panel (1)", w: 2560, h: 1706 },
        { src: "img/arena-handebol/02.webp", alt: "Obra Arena Handebol, Rio de Janeiro · RJ — brise Geração Panel (2)", w: 2560, h: 1706 },
        { src: "img/arena-handebol/03.webp", alt: "Obra Arena Handebol, Rio de Janeiro · RJ — brise Geração Panel (3)", w: 2560, h: 1706 }
      ]
    },

    {
      id: "artefacto-ck",
      nome: "Artefacto CK",
      cidade: "Itajaí",
      uf: "SC",
      produto: "brise",
      perfil: "100×50",
      cor: "Teak",
      observacao: "Instalado com face de 50mm, cria se uma profundidade superior a da face, dando volume para a fachada e robustez. Projetado com perfis grandes em função da altura do observador. Criado na face inferior o corte em 45 graus pra dar acabamento.",
      nota: "A pasta e quase toda registro de obra, com plataforma elevatoria em quadro",
      origem: "ARTEFACTO CK - SC - 100X50 - TEAK - BRISE",
      pecas: [
        { src: "img/artefacto-ck/01.webp", alt: "Obra Artefacto CK, SC — brise 100×50 na cor Teak (1)", w: 2560, h: 1440 },
        { video: "video/artefacto-ck/02.mp4", poster: "img/artefacto-ck/02.webp", alt: "Obra Artefacto CK, SC — brise 100×50 na cor Teak (2)", w: 1920, h: 1080, segundos: 12.5 }
      ]
    },

    {
      id: "artesano",
      nome: "Artesano",
      cidade: "Londrina",
      uf: "PR",
      produto: "brise",
      perfil: "50×25 e 40×45",
      cor: "Red Cedar e Tasmania Oak",
      observacao: "Os brises fazem como uma segunda pele, e atuam também como revestimento em partes das áreas comuns do clube. O forro 40x45 foi instalado entre vigas no sentido longitudinal, com intenção de criar amplitude para o direcionamento das terças",
      origem: "ARTESANO - PR - LONDRINA - 50X25 RED CEDAR E 40X45 TASMANIA OAK - BRISE",
      pecas: [
        { src: "img/artesano/01.webp", alt: "Obra Artesano, Londrina · PR — brise 50×25 e 40×45 na cor Red Cedar e Tasmania Oak (1)", w: 1280, h: 960 },
        { src: "img/artesano/02.webp", alt: "Obra Artesano, Londrina · PR — brise 50×25 e 40×45 na cor Red Cedar e Tasmania Oak (2)", w: 960, h: 1280 },
        { src: "img/artesano/03.webp", alt: "Obra Artesano, Londrina · PR — brise 50×25 e 40×45 na cor Red Cedar e Tasmania Oak (3)", w: 960, h: 1280 }
      ]
    },

    {
      id: "casa-nor",
      nome: "Casa Nor",
      cidade: "Brasília",
      uf: "DF",
      produto: "brise",
      perfil: "100×50, 124×20 e 150×22",
      cor: "Red Cedar e Ipê",
      observacao: "Os revestimentos na base inferior foram criados para soltar o volume do forro da edificação, tratando o revestimentos como volumes arquitetônicos. Os brises coloridos de tonalidades diferentes e espaçamentos diferentes amplificam a sensação de que o pé direito do andar é maior, em função da fixação totalmente oculta internamente ao brise.",
      origem: "CASA NOR - DF - 100X50 RED CEDAR E IPÊ, 124X20 E 150X22 RED CEDAR - BRISE\\SITE",
      pecas: [
        { src: "img/casa-nor/01.webp", alt: "Obra Casa Nor, DF — brise 100×50, 124×20 e 150×22 na cor Red Cedar e Ipê (1)", w: 1708, h: 2560 },
        { src: "img/casa-nor/02.webp", alt: "Obra Casa Nor, DF — brise 100×50, 124×20 e 150×22 na cor Red Cedar e Ipê (2)", w: 1708, h: 2560 },
        { src: "img/casa-nor/03.webp", alt: "Obra Casa Nor, DF — brise 100×50, 124×20 e 150×22 na cor Red Cedar e Ipê (3)", w: 1000, h: 1498 }
      ]
    },

    {
      id: "decathlon-tiete",
      nome: "Decathlon Tietê",
      cidade: "São Paulo",
      uf: "SP",
      produto: "brise",
      perfil: "75×25 e 50×25",
      cor: "Red Cedar",
      observacao: "O espaçamento de larguras diferentes concede ao projeto uma identidade para as lojas, diferente da formatação padrão de mesma largura, e mesmo espaçamento.",
      origem: "DECATHLON TIETÊ - SP - 75X25 E 50X25 - RED CEDAR - BRISE",
      pecas: [
        { src: "img/decathlon-tiete/01.webp", alt: "Obra Decathlon Tietê, SP — brise 75×25 e 50×25 na cor Red Cedar (1)", w: 1600, h: 1200 },
        { src: "img/decathlon-tiete/02.webp", alt: "Obra Decathlon Tietê, SP — brise 75×25 e 50×25 na cor Red Cedar (2)", w: 1440, h: 1080 },
        { src: "img/decathlon-tiete/03.webp", alt: "Obra Decathlon Tietê, SP — brise 75×25 e 50×25 na cor Red Cedar (3)", w: 1200, h: 1600 }
      ]
    },

    {
      id: "dual-international-school",
      nome: "Dual International School",
      cidade: "Florianópolis",
      uf: "SC",
      produto: "brise",
      perfil: "75×25",
      cor: "Red Cedar",
      observacao: "A paginação da escola foi pensada de maneira que possa transmitir movimento através da maneira que os revestimentos são instalados. A obra inteira conta com o mesmo perfil, e o mesmo espaçamento, o que traz movimento é o posicionamento dos perfis.",
      origem: "DUAL INTERNATIONAL SCHOOL - SC - 75X25 - RED CEDAR - BRISE",
      pecas: [
        { src: "img/dual-international-school/01.webp", alt: "Obra Dual International School, SC — brise 75×25 na cor Red Cedar (1)", w: 1920, h: 1080 },
        { src: "img/dual-international-school/02.webp", alt: "Obra Dual International School, SC — brise 75×25 na cor Red Cedar (2)", w: 1920, h: 1080 },
        { src: "img/dual-international-school/03.webp", alt: "Obra Dual International School, SC — brise 75×25 na cor Red Cedar (3)", w: 1920, h: 1080 }
      ]
    },

    {
      id: "elmo-lux-boulevard",
      nome: "Elmo · Lux Boulevard",
      cidade: "Brasília",
      uf: "DF",
      produto: "brise",
      perfil: "50×50 Classic",
      cor: "Teka",
      observacao: "Fixados por fora da laje, a intenção é aumentar a sensação de altura externa do pé direito, trazendo mais altura a edificação.",
      nota: "Fotos de celular, de longe; o brise mal se le",
      origem: "ELMO - LUX BOULEVARD - DF - 50X50 CLASSIC - TEKA - BRISE",
      pecas: [
        { src: "img/elmo-lux-boulevard/01.webp", alt: "Obra Elmo · Lux Boulevard, DF — brise 50×50 Classic na cor Teka (1)", w: 896, h: 1196 }
      ]
    },

    {
      id: "escola-cristo-rei",
      nome: "Escola Cristo Rei",
      cidade: "São Paulo",
      uf: "SP",
      produto: "brise",
      perfil: "Geração Panel · Brise e Revestimento",
      cor: "Tasmania Oak",
      observacao: "A intenção aqui é que a madeira faça o papel de revestimento de toda a fachada. a instalação da mescla entre revestimentos e brises mostra como essa composição pode ser aplicada para deixar uma imagem mais leve do que apenas um paredão.",
      origem: "ESCOLA CRISTO REI - SP - GERAÇÃO PANEL - BRISE E REVESTIMENTO",
      pecas: [
        { src: "img/escola-cristo-rei/01.webp", alt: "Obra Escola Cristo Rei, SP — brise Geração Panel · brise e revestimento (1)", w: 1819, h: 1000 },
        { src: "img/escola-cristo-rei/02.webp", alt: "Obra Escola Cristo Rei, SP — brise Geração Panel · brise e revestimento (2)", w: 1500, h: 2014 },
        { src: "img/escola-cristo-rei/03.webp", alt: "Obra Escola Cristo Rei, SP — brise Geração Panel · brise e revestimento (3)", w: 1500, h: 1000 }
      ]
    },

    {
      id: "patio-estaleiro",
      nome: "Pátio Estaleiro",
      cidade: "Balneário Camboriú",
      uf: "SC",
      produto: "brise",
      perfil: "25×25, 100×50 e 170×12",
      cor: "Teak e Golden Oak",
      observacao: "Aqui os brises foram utilizados para criar privacidade nas circulações, sem que a vista seja fechada. A circulação de toda a lateral ser vazada e a nível do observador, é muito utilizada quando falamos de escalas residenciais juntamente com a utilização de perfis menores. O perfil 25x25 normalmente é utilizado quando falamos de instalações próximas a visão de quem transita.",
      nota: "Trocado para a pasta da obra: a subpasta SITE so tinha exportacao de 1000 px",
      origem: "PÁTIO ESTALEIRO - SC - BRISE 25X25 E 100X50 COR TEAK E 170X12 COR GOLDEN OAK\\SITE",
      pecas: [
        { src: "img/patio-estaleiro/01.webp", alt: "Obra Pátio Estaleiro, SC — brise 25×25, 100×50 e 170×12 na cor Teak e Golden Oak (1)", w: 2500, h: 1668 },
        { src: "img/patio-estaleiro/02.webp", alt: "Obra Pátio Estaleiro, SC — brise 25×25, 100×50 e 170×12 na cor Teak e Golden Oak (2)", w: 1668, h: 2500 },
        { src: "img/patio-estaleiro/03.webp", alt: "Obra Pátio Estaleiro, SC — brise 25×25, 100×50 e 170×12 na cor Teak e Golden Oak (3)", w: 2500, h: 1668 }
      ]
    },

    {
      id: "residencial-leandro",
      nome: "Residencial Leandro",
      cidade: "São Paulo",
      uf: "SP",
      produto: "brise",
      perfil: "25×50 e 50×50 · deck 150×22",
      cor: "Oak",
      observacao: "Novamente, perfis menores fazendo a composição térrea, ao nível do observador.",
      origem: "RESIDENCIAL LEANDRO - SP - BRISE 25X50, 50X50 E DECK 150X22 - OAK",
      pecas: [
        { src: "img/residencial-leandro/01.webp", alt: "Obra Residencial Leandro, SP — brise 25×50 e 50×50 · deck 150×22 na cor Oak (1)", w: 1200, h: 1600 },
        { src: "img/residencial-leandro/02.webp", alt: "Obra Residencial Leandro, SP — brise 25×50 e 50×50 · deck 150×22 na cor Oak (2)", w: 1600, h: 1200 },
        { src: "img/residencial-leandro/03.webp", alt: "Obra Residencial Leandro, SP — brise 25×50 e 50×50 · deck 150×22 na cor Oak (3)", w: 1600, h: 1200 }
      ]
    },

    {
      id: "biotique",
      nome: "Biotique",
      cidade: "São Paulo",
      uf: "SP",
      produto: "brise",
      perfil: "25×50",
      cor: "Oak",
      observacao: "A nível do observador, utilizado perfil de 25x50, com 25 de face e 13 de espaçamento, com a profundidade maior para trazer uma ideia mais delicada de ripado. Sistema de cremalheira calandrada e feita sob medida para garantir o espaçamento padrão.",
      sugestao: "revestimento",
      origem: "BIOTIQUE - PORTO FERRAZ - 25x50 - OAK",
      pecas: [
        { src: "img/biotique/01.webp", alt: "Obra Biotique, Porto Ferraz — 25×50 na cor Oak (1)", w: 900, h: 1600 },
        { src: "img/biotique/02.webp", alt: "Obra Biotique, Porto Ferraz — 25×50 na cor Oak (2)", w: 1200, h: 1600 },
        { src: "img/biotique/03.webp", alt: "Obra Biotique, Porto Ferraz — 25×50 na cor Oak (3)", w: 1920, h: 1282 }
      ]
    },

    {
      id: "construpetro-serenar",
      nome: "Construpetro Serenar",
      cidade: "Brasília",
      uf: "DF",
      produto: "brise",
      perfil: "100×50 Classic",
      cor: "Café e Areia",
      observacao: "Os brises estruturados internamente fazem o papel de elemento arquitetônico.",
      sugestao: "brise",
      nota: "Obra ainda em terra batida; so uma foto se sustenta",
      origem: "CONSTRUPETRO SERENAR - DF - 100X50 CLASSIC CAFÉ E AREIA",
      pecas: [
        { src: "img/construpetro-serenar/01.webp", alt: "Obra Construpetro Serenar, DF — 100×50 Classic na cor Café e Areia (1)", w: 960, h: 1280 }
      ]
    },

    {
      id: "ekos-campeche",
      nome: "Ekos Saúde Integrativa Campeche",
      cidade: "Florianópolis",
      uf: "SC",
      produto: "brise",
      perfil: "250×50",
      cor: "Teak",
      observacao: "Criado para trazer movimento de DNA para a clínica. Alma de aço interna, e os brises são seccionados e rotacionados na fixação para trazer esse movimento.",
      sugestao: "brise",
      origem: "EKOS SAÚDE INTEGRATIVA CAMPECHE - SC - 250X50 - TEAK\\FOTOS EKOS CAMPECHE - LESCO-20250707T144555Z-1-001\\FOTOS EKOS CAMPECHE - LESCO - BRISE",
      pecas: [
        { src: "img/ekos-campeche/01.webp", alt: "Obra Ekos Saúde Integrativa Campeche, SC — 250×50 na cor Teak (1)", w: 1706, h: 2560 },
        { src: "img/ekos-campeche/02.webp", alt: "Obra Ekos Saúde Integrativa Campeche, SC — 250×50 na cor Teak (2)", w: 2560, h: 1706 },
        { src: "img/ekos-campeche/03.webp", alt: "Obra Ekos Saúde Integrativa Campeche, SC — 250×50 na cor Teak (3)", w: 1706, h: 2560 }
      ]
    },

    {
      id: "leben-225",
      nome: "Leben 225",
      cidade: "Brasília",
      uf: "DF",
      produto: "brise",
      perfil: "150×50",
      cor: "Red Cedar",
      observacao: "A metodologia de instalação com as angulações variando de acordo com o movimento da fachada foram conceito de projeto. A intenção é criar variações visuais de acordo com a localização de visualização do empreendimento.",
      sugestao: "brise",
      nota: "Canteiro ainda em terra vermelha no resto do material",
      origem: "LEBEN 225  - DF - 150X50 RED CEDAR",
      pecas: [
        { src: "img/leben-225/01.webp", alt: "Obra Leben 225, DF — 150×50 na cor Red Cedar (1)", w: 720, h: 1600 },
        { src: "img/leben-225/02.webp", alt: "Obra Leben 225, DF — 150×50 na cor Red Cedar (2)", w: 720, h: 1600 }
      ]
    },

    {
      id: "olimpya-tecna",
      nome: "Olimpya Tecna",
      cidade: "Brasília",
      uf: "DF",
      produto: "brise",
      perfil: "150×50",
      cor: "Red Cedar",
      observacao: "Os brises foram projetados como elementos arquitetônicos para garantir ritmo visual, proteção solar e mais privacidade aos ambientes.",
      sugestao: "brise",
      origem: "OLIMPYA TECNA - DF - 150X50 - RED CEDAR\\SITE",
      pecas: [
        { src: "img/olimpya-tecna/01.webp", alt: "Obra Olimpya Tecna, DF — 150×50 na cor Red Cedar (1)", w: 2560, h: 1708 },
        { src: "img/olimpya-tecna/02.webp", alt: "Obra Olimpya Tecna, DF — 150×50 na cor Red Cedar (2)", w: 2560, h: 1710 },
        { src: "img/olimpya-tecna/03.webp", alt: "Obra Olimpya Tecna, DF — 150×50 na cor Red Cedar (3)", w: 2560, h: 1708 }
      ]
    },

    {
      id: "plaza-polo-shopping",
      nome: "Plaza Polo Shopping",
      cidade: "São Paulo",
      uf: "SP",
      produto: "brise",
      perfil: "150×50",
      cor: "Teak",
      observacao: "Retrofit, afastando 60cm da alvenaria, criando uma segunda pele moderna, também com perfis mais profundos instalados na fachada e robustos, garantindo a escala de shopping.",
      sugestao: "revestimento",
      origem: "PLAZA POLO SHOPPING - SP - 150X50 - TEAK",
      pecas: [
        { src: "img/plaza-polo-shopping/01.webp", alt: "Obra Plaza Polo Shopping, SP — 150×50 na cor Teak (1)", w: 1200, h: 1600 },
        { src: "img/plaza-polo-shopping/02.webp", alt: "Obra Plaza Polo Shopping, SP — 150×50 na cor Teak (2)", w: 1200, h: 1600 },
        { src: "img/plaza-polo-shopping/03.webp", alt: "Obra Plaza Polo Shopping, SP — 150×50 na cor Teak (3)", w: 1200, h: 1600 }
      ]
    },

    {
      id: "residencial-cacupe",
      nome: "Residencial Cacupé",
      cidade: "Florianópolis",
      uf: "SC",
      produto: "brise",
      perfil: "124×20 e 50×25",
      cor: "Oak",
      observacao: "Nosso material atuando como volume da edificação, e onde precisamos de permeabilidade visual, utilizamos os brises para ficar com a sensação mais leve na fachada.",
      sugestao: "brise",
      origem: "RESIDENCIAL CACUPÉ - SC - 124X20, 50X25 - OAK",
      pecas: [
        { src: "img/residencial-cacupe/01.webp", alt: "Obra Residencial Cacupé, SC — 124×20 e 50×25 na cor Oak (1)", w: 1706, h: 2560 },
        { src: "img/residencial-cacupe/02.webp", alt: "Obra Residencial Cacupé, SC — 124×20 e 50×25 na cor Oak (2)", w: 2560, h: 1706 },
        { src: "img/residencial-cacupe/03.webp", alt: "Obra Residencial Cacupé, SC — 124×20 e 50×25 na cor Oak (3)", w: 1706, h: 2560 }
      ]
    },

    {
      id: "residencial-casa-mansa",
      nome: "Residencial Casa Mansa",
      cidade: "Xangri-lá",
      uf: "RS",
      produto: "brise",
      perfil: "215×30 e 400×50",
      cor: "Tasmania Oak e Red Cedar",
      observacao: "Novamente, nosso revestimento como volume da edificação, e os brises fazendo o papel de verticalidade dos elementos",
      sugestao: "revestimento",
      origem: "RESIDENCIAL CASA MANSA - RS - 215X30 TASMANIA OAK E 100X50 X 4 (400X50) - RED CEDAR",
      pecas: [
        { src: "img/residencial-casa-mansa/01.webp", alt: "Obra Residencial Casa Mansa, RS — 215×30 e 400×50 na cor Tasmania Oak e Red Cedar (1)", w: 2560, h: 1448 },
        { src: "img/residencial-casa-mansa/02.webp", alt: "Obra Residencial Casa Mansa, RS — 215×30 e 400×50 na cor Tasmania Oak e Red Cedar (2)", w: 2560, h: 1558 },
        { src: "img/residencial-casa-mansa/03.webp", alt: "Obra Residencial Casa Mansa, RS — 215×30 e 400×50 na cor Tasmania Oak e Red Cedar (3)", w: 2560, h: 1706 }
      ]
    },

    {
      id: "residencial-eduardo",
      nome: "Residencial Eduardo",
      cidade: "Curitiba",
      uf: "PR",
      produto: "brise",
      perfil: "217×25 e 25×25",
      cor: "Red Cedar",
      observacao: "Brises menores na escala residencial fazendo a composição do volume.",
      sugestao: "brise",
      origem: "RESIDENCIAL EDUARDO - PR - 217X25 E 25X25 - RED CEDAR",
      pecas: [
        { src: "img/residencial-eduardo/01.webp", alt: "Obra Residencial Eduardo, PR — 217×25 e 25×25 na cor Red Cedar (1)", w: 900, h: 1600 },
        { src: "img/residencial-eduardo/02.webp", alt: "Obra Residencial Eduardo, PR — 217×25 e 25×25 na cor Red Cedar (2)", w: 1600, h: 1256 },
        { src: "img/residencial-eduardo/03.webp", alt: "Obra Residencial Eduardo, PR — 217×25 e 25×25 na cor Red Cedar (3)", w: 852, h: 1600 }
      ]
    },

    {
      id: "residencial-hanna-conrado",
      nome: "Residencial Hanna Conrado",
      cidade: "Xangri-lá",
      uf: "RS",
      produto: "brise",
      perfil: "400×35",
      cor: "Walnut",
      observacao: "Perfis largos para trazer amplitude e elevar o pé direito da residência.",
      sugestao: "brise",
      origem: "RESIDENCIAL HANNA CONRADO - RS - 100X35 X 4 = 400X35 - WALNUT",
      pecas: [
        { src: "img/residencial-hanna-conrado/01.webp", alt: "Obra Residencial Hanna Conrado, RS — 400×35 na cor Walnut (1)", w: 1200, h: 1599 },
        { src: "img/residencial-hanna-conrado/02.webp", alt: "Obra Residencial Hanna Conrado, RS — 400×35 na cor Walnut (2)", w: 1922, h: 2560 },
        { src: "img/residencial-hanna-conrado/03.webp", alt: "Obra Residencial Hanna Conrado, RS — 400×35 na cor Walnut (3)", w: 1922, h: 2560 }
      ]
    },

    {
      id: "residencial-milton",
      nome: "Residencial Milton",
      cidade: "Curitiba",
      uf: "PR",
      produto: "brise",
      perfil: "217×25 e 400×50",
      cor: "Teak",
      observacao: "Perfis largos para trazer amplitude e elevar o pé direito da residência. Onde tem brises, utilizados para trazer leveza.",
      sugestao: "brise",
      origem: "RESIDENCIAL MILTON - PR - 217X25 E 400X50 TEAK",
      pecas: [
        { src: "img/residencial-milton/01.webp", alt: "Obra Residencial Milton, PR — 217×25 e 400×50 na cor Teak (1)", w: 720, h: 1280 },
        { src: "img/residencial-milton/02.webp", alt: "Obra Residencial Milton, PR — 217×25 e 400×50 na cor Teak (2)", w: 720, h: 1280 },
        { src: "img/residencial-milton/03.webp", alt: "Obra Residencial Milton, PR — 217×25 e 400×50 na cor Teak (3)", w: 720, h: 1280 }
      ]
    },

    {
      id: "residencial-nh",
      nome: "Residencial NH",
      cidade: "São Paulo",
      uf: "SP",
      produto: "brise",
      perfil: "Geração Panel",
      cor: "Tasmania Oak",
      observacao: "Volume principal com nosso material",
      sugestao: "revestimento",
      origem: "RESIDENCIAL NH - SP - GERAÇÃO PANEL",
      pecas: [
        { src: "img/residencial-nh/01.webp", alt: "Obra Residencial NH, SP — Geração Panel (1)", w: 1500, h: 1000 },
        { src: "img/residencial-nh/02.webp", alt: "Obra Residencial NH, SP — Geração Panel (2)", w: 1500, h: 1500 },
        { src: "img/residencial-nh/03.webp", alt: "Obra Residencial NH, SP — Geração Panel (3)", w: 1500, h: 1000 }
      ]
    },

    {
      id: "residencial-una",
      nome: "Residencial Una",
      cidade: "São Paulo",
      uf: "SP",
      produto: "brise",
      perfil: "25×25",
      cor: "Walnut",
      observacao: "Volume principal com nosso material",
      sugestao: "revestimento",
      origem: "RESIDENCIAL UNA - SP - 25X25 - WALNUT\\SITE",
      pecas: [
        { src: "img/residencial-una/01.webp", alt: "Obra Residencial Una, SP — 25×25 na cor Walnut (1)", w: 1706, h: 2560 },
        { src: "img/residencial-una/02.webp", alt: "Obra Residencial Una, SP — 25×25 na cor Walnut (2)", w: 2560, h: 1706 },
        { src: "img/residencial-una/03.webp", alt: "Obra Residencial Una, SP — 25×25 na cor Walnut (3)", w: 2560, h: 1706 }
      ]
    },

    {
      id: "restaurante-bossa",
      nome: "Restaurante Bossa",
      cidade: "São Paulo",
      uf: "SP",
      produto: "brise",
      perfil: "400×50 - Geração Panel",
      cor: "Tasmania Oak",
      observacao: "Brises pivotantes para garantir movimento da fachada. Volume inteiro em madeira, podendo ser fechado ou aberto de acordo com a privacidade do restaurante.",
      sugestao: "brise",
      origem: "RESTAURANTE BOSSA - SP - 400X50 - TASMANIA OAK",
      pecas: [
        { src: "img/restaurante-bossa/01.webp", alt: "Obra Restaurante Bossa, SP — 400×50 na cor Tasmania Oak (1)", w: 1706, h: 2560 },
        { src: "img/restaurante-bossa/02.webp", alt: "Obra Restaurante Bossa, SP — 400×50 na cor Tasmania Oak (2)", w: 1706, h: 2560 },
        { src: "img/restaurante-bossa/03.webp", alt: "Obra Restaurante Bossa, SP — 400×50 na cor Tasmania Oak (3)", w: 1500, h: 1000 }
      ]
    },

    {
      id: "vaz-batel",
      nome: "Vaz Batel",
      cidade: "Curitiba",
      uf: "PR",
      produto: "brise",
      perfil: "200×50",
      cor: "Oak",
      observacao: "Para garantir a esbeltez do prédio, os perfis foram instalados com alma de aço internamente, compatibilizado com a estruturação da pele de vidro para garantir que o ponto de fixação dos brises venha do sistema da pele de vidro.",
      sugestao: "brise",
      origem: "VAZ BATEL - PR - 200X50 - OAK\\SITE",
      pecas: [
        { src: "img/vaz-batel/01.webp", alt: "Obra Vaz Batel, PR — 200×50 na cor Oak (1)", w: 2560, h: 1916 },
        { src: "img/vaz-batel/02.webp", alt: "Obra Vaz Batel, PR — 200×50 na cor Oak (2)", w: 2560, h: 1916 },
        { src: "img/vaz-batel/03.webp", alt: "Obra Vaz Batel, PR — 200×50 na cor Oak (3)", w: 1500, h: 1124 }
      ]
    },

    {
      id: "villa-jardins",
      nome: "Villa Jardins",
      cidade: "Brasília",
      uf: "DF",
      produto: "brise",
      perfil: "100×50",
      cor: "Red Cedar",
      observacao: "Os perfis foram rotacionados para que os módulos ganhem movimento de acordo com a face escolhida.",
      sugestao: "revestimento",
      nota: "Fotos de celular; so a 2 mostra o produto de perto",
      origem: "VILLA JARDINS - DF - 100X50 - RED CEDAR",
      pecas: [
        { src: "img/villa-jardins/01.webp", alt: "Obra Villa Jardins, DF — 100×50 na cor Red Cedar (1)", w: 1600, h: 1200 },
        { src: "img/villa-jardins/02.webp", alt: "Obra Villa Jardins, DF — 100×50 na cor Red Cedar (2)", w: 1600, h: 1200 }
      ]
    },

    {
      id: "next-realty-vila-nova",
      nome: "Next Realty Vila Nova",
      cidade: "São Paulo",
      uf: "SP",
      produto: "brise",
      perfil: "Geração Panel",
      cor: "a confirmar",
      sugestao: "revestimento",
      nota: "Rua estreita, fiacao em quase todo quadro",
      origem: "NEXT REALTY VILA NOVA - SP - GERAÇÃO PANEL",
      pecas: [
        { src: "img/next-realty-vila-nova/01.webp", alt: "Obra Next Realty Vila Nova, SP — Geração Panel (1)", w: 1922, h: 2560 },
        { src: "img/next-realty-vila-nova/02.webp", alt: "Obra Next Realty Vila Nova, SP — Geração Panel (2)", w: 1708, h: 2560 }
      ]
    },

    {
      id: "condominio-zenith",
      nome: "Condomínio Zenith",
      cidade: "Curitiba",
      uf: "PR",
      produto: "revestimento",
      perfil: "217×25 e 50×50",
      cor: "Red Cedar",
      observacao: "Os revestimentos foram utilizados como revestimento de todo o segundo pavimento, criando um novo volume arquitetônico.",
      origem: "CONDOMÍNIO ZENITH - PR - 217X25 E 50X50 - RED CEDAR - REVESTIMENTO\\PNG",
      pecas: [
        { src: "img/condominio-zenith/01.webp", alt: "Obra Condomínio Zenith, PR — revestimento 217×25 e 50×50 na cor Red Cedar (1)", w: 2560, h: 2004 },
        { src: "img/condominio-zenith/02.webp", alt: "Obra Condomínio Zenith, PR — revestimento 217×25 e 50×50 na cor Red Cedar (2)", w: 2448, h: 2560 },
        { src: "img/condominio-zenith/03.webp", alt: "Obra Condomínio Zenith, PR — revestimento 217×25 e 50×50 na cor Red Cedar (3)", w: 2560, h: 1706 }
      ]
    },

    {
      id: "appa-paranapanema",
      nome: "Appa Paranapanema",
      cidade: "São Paulo",
      uf: "SP",
      produto: "revestimento",
      perfil: "215×30",
      cor: "Merbau",
      nota: "1 a 4 sao fotos de evento, com gente na frente do forro",
      origem: "APPA PARANAPANEMA - SP - 215X30 - MERBAU - FORRO",
      pecas: [
        { src: "img/appa-paranapanema/01.webp", alt: "Obra Appa Paranapanema, SP — forro 215×30 na cor Merbau (1)", w: 1152, h: 768 },
        { src: "img/appa-paranapanema/02.webp", alt: "Obra Appa Paranapanema, SP — forro 215×30 na cor Merbau (2)", w: 1152, h: 768 }
      ]
    },

    {
      id: "fabiano",
      nome: "Fabiano",
      cidade: "Bagé",
      uf: "RS",
      produto: "revestimento",
      perfil: "170×12 Acetinado",
      cor: "Premium Oak",
      observacao: "A inclinação do forro foi projetada para aumentar a amplitude visual das varandas da edificação.",
      origem: "FABIANO - RS - 170X12 ACETINADO - PREMIUM OAK - FORRO",
      pecas: [
        { src: "img/fabiano/01.webp", alt: "Obra Fabiano, RS — forro 170×12 acetinado na cor Premium Oak (1)", w: 1170, h: 1560 },
        { src: "img/fabiano/02.webp", alt: "Obra Fabiano, RS — forro 170×12 acetinado na cor Premium Oak (2)", w: 1170, h: 1560 },
        { src: "img/fabiano/03.webp", alt: "Obra Fabiano, RS — forro 170×12 acetinado na cor Premium Oak (3)", w: 1170, h: 1560 }
      ]
    },

    {
      id: "hub-23-e-45",
      nome: "Hub 23 e 45",
      cidade: "Brasília",
      uf: "DF",
      produto: "revestimento",
      perfil: "217×25",
      cor: "Red Cedar e Weatherwood",
      observacao: "O projeto arquitetônico tem por princípio a setorização de um único volume replicado em toda a fachada. Esse volume é segmentado, e nosso revestimento é característica de volume",
      origem: "HUB 23 E 45 - DF - 217X25 RED CEDAR E WEATHERWOOD - FORRO",
      pecas: [
        { src: "img/hub-23-e-45/01.webp", alt: "Obra Hub 23 e 45, DF — forro 217×25 na cor Red Cedar e Weatherwood (1)", w: 1410, h: 904 },
        { src: "img/hub-23-e-45/02.webp", alt: "Obra Hub 23 e 45, DF — forro 217×25 na cor Red Cedar e Weatherwood (2)", w: 1891, h: 904 },
        { src: "img/hub-23-e-45/03.webp", alt: "Obra Hub 23 e 45, DF — forro 217×25 na cor Red Cedar e Weatherwood (3)", w: 1560, h: 904 }
      ]
    },

    {
      id: "mdgp",
      nome: "MDGP",
      cidade: "Curitiba",
      uf: "PR",
      produto: "revestimento",
      perfil: "119×12 fosco",
      cor: "Tasmania Oak",
      origem: "MDGP - PR - 119X12 FOSCO - TASMANIA OAK - FORRO",
      pecas: [
        { src: "img/mdgp/01.webp", alt: "Obra MDGP, PR — forro 119×12 fosco na cor Tasmania Oak (1)", w: 2560, h: 1920 },
        { src: "img/mdgp/02.webp", alt: "Obra MDGP, PR — forro 119×12 fosco na cor Tasmania Oak (2)", w: 960, h: 1280 },
        { src: "img/mdgp/03.webp", alt: "Obra MDGP, PR — forro 119×12 fosco na cor Tasmania Oak (3)", w: 960, h: 1280 }
      ]
    },

    {
      id: "jha-corporate-boutique",
      nome: "JHA Corporate Boutique",
      cidade: "São Paulo",
      uf: "SP",
      produto: "revestimento",
      perfil: "124×20 ",
      cor: "Oak",
      origem: "JHA CORPORATE BOUTIQUE - SP - 124X20 - OAK - BRISE E FORRO",
      pecas: [
        { src: "img/jha-corporate-boutique/01.webp", alt: "Obra JHA Corporate Boutique, SP — brise 124×20 · brise e forro na cor Oak (1)", w: 1920, h: 2560 },
        { src: "img/jha-corporate-boutique/02.webp", alt: "Obra JHA Corporate Boutique, SP — brise 124×20 · brise e forro na cor Oak (2)", w: 2560, h: 1706 },
        { src: "img/jha-corporate-boutique/03.webp", alt: "Obra JHA Corporate Boutique, SP — brise 124×20 · brise e forro na cor Oak (3)", w: 2560, h: 1440 }
      ]
    },

    {
      id: "nautic",
      nome: "Nautic",
      cidade: "Florianópolis",
      uf: "SC",
      produto: "revestimento",
      perfil: "182×15 e 170×12 testeira",
      cor: "Tasmania Oak",
      observacao: "Ripado foi instalado no sentido longitudinal, para amplificar a sensação de comprimento dos beirais.",
      sugestao: "forro",
      nota: "Os melhores quadros trazem carimbo de data no canto; ficaram de fora",
      origem: "NAUTIC - SC - 182X15 E 170X12 TESTEIRA - TASMANIA OAK",
      pecas: [
        { src: "img/nautic/01.webp", alt: "Obra Nautic, SC — 182×15 e 170×12 testeira na cor Tasmania Oak (1)", w: 1440, h: 2560 },
        { src: "img/nautic/02.webp", alt: "Obra Nautic, SC — 182×15 e 170×12 testeira na cor Tasmania Oak (2)", w: 1440, h: 2560 }
      ]
    },

    {
      id: "parque-da-cidade",
      nome: "Parque da Cidade",
      cidade: "Belém",
      uf: "PA",
      produto: "revestimento",
      perfil: "184×20",
      cor: "Red Cedar",
      sugestao: "forro",
      origem: "PARQUE DA CIDADE - PA - 184X20 RED CEDAR",
      pecas: [
        { src: "img/parque-da-cidade/01.webp", alt: "Obra Parque da Cidade, PA — 184×20 na cor Red Cedar (1)", w: 1600, h: 1200 },
        { src: "img/parque-da-cidade/02.webp", alt: "Obra Parque da Cidade, PA — 184×20 na cor Red Cedar (2)", w: 1400, h: 934 },
        { src: "img/parque-da-cidade/03.webp", alt: "Obra Parque da Cidade, PA — 184×20 na cor Red Cedar (3)", w: 1400, h: 934 }
      ]
    },

    {
      id: "petra",
      nome: "Petra",
      cidade: "Ilhéus",
      uf: "BA",
      produto: "revestimento",
      perfil: "124×20",
      cor: "Red Cedar",
      observacao: "Revestimento foi utilizado como moldura para cada uma das lajes e pavimentos, marcando bem a arquitetura horizontal",
      sugestao: "forro",
      origem: "PETRA - BA - ALMEIDA CARNEIRO - 124X20 - RED CEDAR",
      pecas: [
        { src: "img/petra/01.webp", alt: "Obra Petra, BA — 124×20 na cor Red Cedar (1)", w: 2560, h: 1706 },
        { src: "img/petra/02.webp", alt: "Obra Petra, BA — 124×20 na cor Red Cedar (2)", w: 2560, h: 1922 },
        { src: "img/petra/03.webp", alt: "Obra Petra, BA — 124×20 na cor Red Cedar (3)", w: 2560, h: 1820 }
      ]
    },

    {
      id: "residencial-juliana",
      nome: "Residencial Juliana",
      cidade: "Curitiba",
      uf: "PR",
      produto: "revestimento",
      perfil: "217×25 e 25×25",
      cor: "Teak",
      sugestao: "revestimento",
      origem: "RESIDENCIAL JULIANA - PR - 217X25 E 25X25 - TEAK",
      pecas: [
        { src: "img/residencial-juliana/01.webp", alt: "Obra Residencial Juliana, PR — 217×25 e 25×25 na cor Teak (1)", w: 1600, h: 900 },
        { src: "img/residencial-juliana/02.webp", alt: "Obra Residencial Juliana, PR — 217×25 e 25×25 na cor Teak (2)", w: 1200, h: 1600 }
      ]
    },

    {
      id: "mostra-black-2012",
      nome: "Mostra Black 2012",
      cidade: "São Paulo",
      uf: "SP",
      produto: "deck",
      perfil: "Geração Panel",
      cor: "a confirmar",
      origem: "MOSTRA BLACK 2012 - SP - GERAÇÃO PANEL - DECK",
      pecas: [
        { src: "img/mostra-black-2012/01.webp", alt: "Obra Mostra Black 2012, SP — deck Geração Panel (1)", w: 1536, h: 1024 },
        { src: "img/mostra-black-2012/02.webp", alt: "Obra Mostra Black 2012, SP — deck Geração Panel (2)", w: 1024, h: 1536 },
        { src: "img/mostra-black-2012/03.webp", alt: "Obra Mostra Black 2012, SP — deck Geração Panel (3)", w: 1024, h: 1536 }
      ]
    },

    {
      id: "residencial-felipe-cama",
      nome: "Residencial Felipe Cama",
      cidade: "São Paulo",
      uf: "SP",
      produto: "deck",
      perfil: "150×22",
      cor: "Red Cedar",
      origem: "RESIDENCIAL FELIPE CAMA - SP - DECK 150X22 - RED CEDAR",
      pecas: [
        { src: "img/residencial-felipe-cama/01.webp", alt: "Obra Residencial Felipe Cama, SP — deck 150×22 na cor Red Cedar (1)", w: 1200, h: 1600 },
        { src: "img/residencial-felipe-cama/02.webp", alt: "Obra Residencial Felipe Cama, SP — deck 150×22 na cor Red Cedar (2)", w: 1600, h: 1200 },
        { src: "img/residencial-felipe-cama/03.webp", alt: "Obra Residencial Felipe Cama, SP — deck 150×22 na cor Red Cedar (3)", w: 1600, h: 1200 }
      ]
    },

    {
      id: "residencial-valeria",
      nome: "Residencial Valéria",
      cidade: "Curitiba",
      uf: "PR",
      produto: "muxarabi",
      perfil: "30×60 · deck",
      cor: "Red Cedar",
      observacao: "Muxarabis móveis para garantir privacidade do corredor interno. Muxarabis de medidas desiguais para proporcionar estética mais horizontal",
      origem: "RESIDENCIAL VALÉRIA - PR - MUXARABI 30X60 E DECK - RED CEDAR",
      pecas: [
        { src: "img/residencial-valeria/01.webp", alt: "Obra Residencial Valéria, PR — muxarabi 30×60 · deck na cor Red Cedar (1)", w: 900, h: 1600 },
        { src: "img/residencial-valeria/02.webp", alt: "Obra Residencial Valéria, PR — muxarabi 30×60 · deck na cor Red Cedar (2)", w: 900, h: 1600 },
        { src: "img/residencial-valeria/03.webp", alt: "Obra Residencial Valéria, PR — muxarabi 30×60 · deck na cor Red Cedar (3)", w: 900, h: 1600 }
      ]
    },

    {
      id: "salt",
      nome: "Salt",
      cidade: "Itajaí",
      uf: "SC",
      produto: "muxarabi",
      perfil: "25x50 - Muxarabi 100x100",
      cor: "Red Cedar",
      observacao: "Volume principal do embasamento como elemento arquitetônico diferenciado com a malha de 100x100",
      origem: "SALT - SC - MUXARABI 100X100 - RED CEDAR",
      pecas: [
        { src: "img/salt/01.webp", alt: "Obra Salt, SC — muxarabi 100×100 na cor Red Cedar (1)", w: 1200, h: 1600 },
        { src: "img/salt/02.webp", alt: "Obra Salt, SC — muxarabi 100×100 na cor Red Cedar (2)", w: 1708, h: 2560 },
        { src: "img/salt/03.webp", alt: "Obra Salt, SC — muxarabi 100×100 na cor Red Cedar (3)", w: 1200, h: 1600 }
      ]
    },

    {
      id: "residencial-muxarabi",
      nome: "Residencial Muxarabi",
      cidade: "São Paulo",
      uf: "SP",
      produto: "muxarabi",
      perfil: "100×100",
      cor: "Red Cedar",
      observacao: "Volume principal do embasamento como elemento arquitetônico diferenciado com a malha de 100x100",
      sugestao: "muxarabi",
      origem: "RESIDENCIAL MUXARABI - SP - 100X100 - RED CEDAR\\tratadas",
      pecas: [
        { src: "img/residencial-muxarabi/01.webp", alt: "Obra Residencial Muxarabi, SP — 100×100 na cor Red Cedar (1)", w: 900, h: 1600 },
        { src: "img/residencial-muxarabi/02.webp", alt: "Obra Residencial Muxarabi, SP — 100×100 na cor Red Cedar (2)", w: 900, h: 1600 },
        { src: "img/residencial-muxarabi/03.webp", alt: "Obra Residencial Muxarabi, SP — 100×100 na cor Red Cedar (3)", w: 900, h: 1600 }
      ]
    },

    {
      id: "nr-sports",
      nome: "NR Sports",
      cidade: "São Paulo",
      uf: "SP",
      produto: "forro",
      perfil: "Line 40×45",
      cor: "Tasmania Oak",
      observacao: "Forro vazado para diminuir a sensação de que o pé direito é baixo, e dar mais amplitude ao local",
      sugestao: "forro",
      nota: "Capturas de camera 360: distorcem as bordas",
      origem: "NR SPORTS - SP - LINE 40X45 - TASMANIA OAK",
      pecas: [
        { src: "img/nr-sports/01.webp", alt: "Obra NR Sports, SP — Line 40×45 na cor Tasmania Oak (1)", w: 1200, h: 1600 },
        { src: "img/nr-sports/02.webp", alt: "Obra NR Sports, SP — Line 40×45 na cor Tasmania Oak (2)", w: 960, h: 1280 }
      ]
    }
  ]
};
