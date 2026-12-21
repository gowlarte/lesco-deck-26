/* ===========================================================================
   A NOVA IDENTIDADE VISUAL · apresentação interna para a equipe

   Este é o único arquivo a editar para mudar texto. Cada objeto de `slides`
   é um slide; os layouts `ni-*` estão em telas.js.

   De onde veio cada coisa
     Por que mudar, é / não é, público   LESCO ID VISUAL 2.0.pdf (fev/2026)
     Conceito, manifesto, logo, sistema  LESCO-ID-VISUAL-2027.pdf (09/12/2026)
     Peças aplicadas                     o mesmo manual e MOTION-STATION/
                                         projetos/lesco/mockup
     Roupas                              dress-code-lesco.pdf

   O filme é o mesmo arquivo da live de cases, lido da pasta dela para não
   guardar 17 MB duas vezes. Se aquela pasta mudar de nome, o slide do filme
   precisa acompanhar.

   Vigência: janeiro de 2027, confirmada em 17/12/2026.
   ======================================================================== */
window.DECK = {
  title: 'A nova identidade visual',
  subtitle: 'Apresentação interna para a equipe · em vigor em janeiro de 2027',

  slides: [
    {
      layout: 'ni-capa',
      label: 'Capa',
      eyebrow: 'Apresentação interna',
      title: 'A nova identidade Lesco',
      ano: '2027',
      notes:
        'Dizer logo o essencial: a Lesco tem marca nova e ela começa a valer em janeiro de 2027.\n\n' +
        'Ordem da conversa: por que mudamos, quem a Lesco é, o logo, o sistema visual, as marcas da família e ' +
        'como isso aparece no dia a dia.'
    },
    {
      layout: 'ni-mudar',
      label: 'Mudar é necessário',
      cabeco: 'Por que mudar',
      src: 'img/borboleta.webp',
      alt: 'Borboleta azul pousada em uma flor',
      title: 'Mudar é\nnecessário',
      texto: [
        'Somos pioneiros em WPC no Brasil e trabalhamos com alto padrão. A nossa imagem ainda não mostra isso.',
        'Foram 3 meses estudando produto, praça e público.'
      ],
      notes:
        'Não foi decisão de gosto pessoal. O trabalho começou com três meses de imersão em produto, praça e público.\n\n' +
        'A Lesco se posiciona no alto padrão, mas a marca usada até hoje não passa essa percepção, e o ' +
        'posicionamento é um dos fatores que fazem a gente perder espaço.'
    },
    {
      layout: 'ni-metades',
      label: 'Adaptar e permanecer',
      media: [
        { src: 'img/coiote-1.webp', alt: 'Coiote caminhando no deserto', frase: 'Adaptar-se para sobreviver.' },
        { src: 'img/coiote-2.webp', alt: 'Coiote caminhando na neve', frase: 'Sofisticar-se para permanecer.' }
      ],
      notes:
        'O mesmo animal em dois ambientes: ele continua sendo quem é e se adapta ao lugar.\n\n' +
        'A frase vem do manifesto: crescer não é mudar por vaidade. A Lesco continua a mesma empresa e passa a ' +
        'comunicar com clareza o que sempre foi.'
    },
    {
      layout: 'ni-muda',
      fundo: 'tinta',
      label: 'Ferramentas de venda',
      cabeco: 'Por que isso importa para você',
      title: 'Tudo isso é\nferramenta\nde venda',
      itens: [
        ['O discurso', 'O que a Lesco é, para quem fala e o manifesto.'],
        ['A marca', 'Logo, cores e fontes que mostram o alto padrão antes da conversa.'],
        ['As peças', 'Papelaria, embalagens e amostras que chegam na mão do cliente.'],
        ['O espaço', 'O showroom novo, onde o cliente vê cada linha instalada.']
      ],
      notes:
        'Esta é a ideia que atravessa a apresentação inteira: a identidade não é assunto só do marketing.\n\n' +
        'Na mão do comercial, cada uma dessas coisas é um recurso de venda. Voltar a esta tela no fim, se precisar.'
    },
    {
      layout: 'ni-ser',
      label: 'O que a Lesco é e não é',
      sim: {
        titulo: 'A Lesco é',
        itens: [
          'Pioneira em revestimento WPC',
          'Especialista em arquitetura e projetos',
          'Aliada da tecnologia',
          'Realizadora de sonhos em obras',
          'Responsável pelo toque final de elegância',
          'Consciente de sua natureza',
          'Sofisticada, elegante e natural',
          'Inteligente e sustentável'
        ]
      },
      nao: {
        titulo: 'A Lesco não é',
        itens: [
          'Marca de varejo ou de preço baixo',
          'Improvisada',
          'Desesperada para fechar uma venda',
          'Bagunçada ou desleixada',
          'Promocional, com desconto à toa',
          'Plástico puro e frágil',
          'Para qualquer obra',
          'Marca de material de construção'
        ]
      },
      notes:
        'Esta tela serve como régua para o dia a dia: antes de publicar um post, mandar uma proposta ou responder ' +
        'um cliente, vale perguntar de que lado a mensagem cai.\n\n' +
        'Na venda: a coluna da esquerda é o argumento; a da direita é o que não se faz, como dar desconto à toa.'
    },
    {
      layout: 'ni-publico',
      label: 'Para quem é',
      cabeco: 'Quem a Lesco é',
      title: 'Para\nquem é',
      itens: [
        'Arquitetos e donos de construtoras',
        'Engenheiros e donos de negócios',
        'Designers, estudantes e entusiastas',
        'Compradores e decisores',
        'Instaladores de acabamentos',
        'Pessoas ecoconscientes',
        'Cliente final que já sabe o que quer'
      ],
      notes:
        'O cliente final está na lista, mas é aquele que já chega decidido e com poder aquisitivo.\n\n' +
        'Na venda: saber com quem se fala muda o argumento. Arquiteto quer detalhe e projeto; decisor quer prazo e garantia.'
    },
    {
      layout: 'ni-ripas',
      label: 'Arquitetura feita para o amanhã',
      alt: 'Arquitetura feita para o amanhã, atravessada pelo grafismo da marca',
      notes:
        'O conceito da marca em uma frase: arquitetura feita para o amanhã.\n\n' +
        'Ela nasce de durabilidade e resistência, um dos ideais mais fortes da Lesco. Deixar a tela respirar ' +
        'antes de seguir.'
    },
    {
      layout: 'ni-manifesto',
      label: 'Manifesto',
      cabeco: 'O manifesto da marca',
      frases: [
        ['Não competimos por preço.', 'Competimos por precisão.'],
        ['Não vendemos revestimentos.', 'Participamos da construção\nde legados.']
      ],
      texto: [
        'Acreditamos que a arquitetura não deve apenas impressionar no presente, mas sustentar sua relevância no tempo.',
        'Nossa matéria é tecnologia aplicada à estética. Nossa entrega é permanência.'
      ],
      notes:
        'Ler as duas frases grandes em voz alta. O texto de baixo é trecho do manifesto; o completo está no manual.\n\n' +
        'Na venda: as duas frases podem ser ditas ao cliente, sobretudo quando a conversa vira preço.\n\n' +
        'Fecho do manifesto: a Lesco evolui porque entende que crescer não é mudar por vaidade — é adaptar-se para ' +
        'sobreviver, sofisticar-se para permanecer e comunicar com clareza aquilo que sempre fomos.'
    },
    {
      layout: 'ni-logo',
      label: 'O novo logo',
      alt: 'O novo logo da Lesco',
      notes: 'O logo já apareceu pequeno na capa; aqui ele aparece sozinho. Não explicar ainda: dar alguns segundos para a equipe olhar.'
    },
    {
      layout: 'ni-antes',
      label: 'Antes e depois',
      antes: {
        rotulo: 'Até dezembro de 2026',
        src: '../../shared/brand/logo-dark.png',
        alt: 'Logo atual da Lesco'
      },
      depois: { rotulo: 'A partir de janeiro de 2027', alt: 'Logo novo da Lesco' },
      notes: 'Os dois lado a lado. O nome é o mesmo; mudam o desenho das letras, a cor e a entrada do símbolo.'
    },
    {
      layout: 'ni-simbolo',
      label: 'O símbolo',
      cabeco: 'O novo logo',
      title: 'O que o símbolo transmite',
      itens: [
        ['Uma base que se expande', 'Começa pequeno e cresce em segmentos, cortes e cadências, como uma obra contemporânea.'],
        ['Curvas e respiro', 'Curvas sutis e espaços em branco valorizam os detalhes de uma paisagem.'],
        ['A letra L', 'Aparece em formas diferentes, como os formatos de revestimento que cada cliente precisa.']
      ],
      notes: 'São quatro barras. Mostrar a letra L nas formas: é o detalhe que a equipe vai lembrar e repetir para o cliente.'
    },
    {
      layout: 'ni-letras',
      label: 'As letras',
      cabeco: 'O novo logo',
      title: 'O que as letras transmitem',
      itens: [
        ['Cantos arredondados', 'É a característica que se repete nos materiais da Lesco, levada do perfil para a letra.'],
        ['Fino e grosso', 'A variação de espessura comunica sofisticação, requinte e uma personalidade mais distinta.']
      ],
      notes: 'Este é o desenho de construção do logo. O canto arredondado das letras vem dos nossos próprios perfis.'
    },
    {
      layout: 'ni-versoes',
      label: 'Versões do logo',
      cabeco: 'O novo logo',
      title: 'Uma versão para cada espaço',
      itens: [
        { nome: 'Horizontal', src: 'img/logo/horizontal.svg', classe: 'larga' },
        { nome: 'Horizontal com assinatura', src: 'img/logo/tagline.svg', classe: 'larga comtag' },
        { nome: 'Empilhada', src: 'img/logo/lateral.svg', classe: 'larga alta' },
        { nome: 'Símbolo', simbolo: true, classe: 'larga alta' }
      ],
      notes: 'Todas estão prontas em arquivo. Ninguém precisa redesenhar nem recortar o logo.'
    },
    {
      layout: 'ni-paleta',
      label: 'Paleta de cores',
      cabeco: 'O sistema visual',
      title: 'Paleta\nde cores',
      familias: [
        ['Verde', ['#4B534B', '#96A595', '#C0C9BF', '#D8E2D7']],
        ['Terracota', ['#5D392A', '#BA7154', '#D6AA98', '#EFBEAA']],
        ['Azul', ['#2C516A', '#728EA0', '#AABBC6', '#C0D3DF']],
        ['Areia', ['#5D4F3E', '#BA9E7B', '#D6C5B0', '#EFDCC5']]
      ],
      apoio: [
        { nome: 'Mint', cor: '#A3DBA0', texto: 'Natureza, sustentabilidade e sorte' },
        { nome: 'Luna', cor: '#D7D7D7', texto: 'Respeito, ordem e seriedade' }
      ],
      notes:
        'Quatro famílias, quatro tons em cada uma. A terracota #BA7154 é a cor do logo.\n\n' +
        'Mint e Luna são cores de apoio, para destaque, acento e contraste.'
    },
    {
      layout: 'ni-tipo',
      label: 'Tipografia',
      fontes: [
        {
          nome: 'Neue Machina',
          uso: 'Títulos, cabeçalhos e citações',
          alfabeto: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ\nabcdefghijklmnopqrstuvwxyz\n0123456789'
        },
        {
          nome: 'Object Sans',
          uso: 'Textos, legendas e descrições técnicas',
          alfabeto: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ\nabcdefghijklmnopqrstuvwxyz\n0123456789'
        }
      ],
      notes: 'Duas fontes, cada uma com a sua função. Neue Machina para o que é grande; Object Sans para o que se lê.'
    },
    {
      layout: 'ni-grafismo',
      label: 'Grafismo',
      cabeco: 'O sistema visual',
      title: 'O símbolo\nvira grafismo',
      texto: 'As mesmas quatro barras, esticadas até a borda. Elas viram fundo, faixa, fita e estampa.',
      notes: 'É o elemento que amarra as peças que vêm a seguir, mesmo quando o logo não está em destaque.'
    },
    {
      layout: 'ni-familia',
      label: 'Geo, Zhú e Echo',
      marcas: [
        { id: 'geo', nome: 'Pedra Flexível', texto: 'Revestimento de pedras flexíveis ecológicas.' },
        { id: 'zhu', nome: 'Arquitetura em Bambu', texto: 'Revestimentos, forros, baffles e decorativos em matéria-prima 100% natural.' },
        { id: 'echo', nome: 'Acústica Sensorial', texto: 'Tecido acústico moldado para estúdios, home cinemas e utilitários.' }
      ],
      notes:
        'Três marcas, cada uma com logo, cor e textura próprios. Todas assinam "by Lesco".\n\n' +
        'Geo é terracota, Zhú é verde e Echo é azul.\n\n' +
        'Na venda: toda obra de WPC é uma chance de apresentar as outras três.'
    },
    {
      layout: 'ni-obra',
      label: 'As linhas em obra',
      media: [
        { id: 'wpc', nome: 'Lesco', apoio: 'Madeira ecológica\nem WPC', src: 'img/linhas/wpc.webp', alt: 'Fachada com brises de WPC', foco: '30% 50%' },
        { id: 'zhu', nome: 'Zhú', apoio: 'Arquitetura em bambu', src: 'img/linhas/zhu.webp', alt: 'Interior revestido em bambu', foco: '25% 50%' },
        { id: 'geo', nome: 'Geo', apoio: 'Pedra flexível', src: 'img/linhas/geo.webp', alt: 'Edifício revestido em pedra flexível' },
        { id: 'echo', nome: 'Echo', apoio: 'Acústica sensorial', src: 'img/linhas/echo.webp', alt: 'Divisória acústica em sala de reunião', foco: '40% 50%' }
      ],
      notes: 'A Lesco continua sendo a marca da madeira ecológica em WPC e assina as outras três.'
    },
    {
      layout: 'ni-mosaico',
      grade: 'papel',
      label: 'Papelaria',
      cabeco: 'A marca na prática',
      title: 'Papelaria',
      media: [
        { src: 'img/mockup/papelaria.webp', alt: 'Papel timbrado, envelopes e cartões' },
        { src: 'img/mockup/pastas.webp', alt: 'Pastas com o logo na vertical' },
        { src: 'img/mockup/fichario.webp', alt: 'Fichário com o grafismo da marca', foco: '62% 50%' },
        { src: 'img/mockup/cartao.webp', alt: 'Cartões de visita' }
      ],
      notes: 'São simulações, para mostrar como a marca se comporta no papel.'
    },
    {
      layout: 'ni-mosaico',
      grade: 'caixa',
      label: 'Embalagens e amostras',
      cabeco: 'A marca na prática',
      title: 'Embalagens\ne amostras',
      media: [
        { src: 'img/mockup/caixas.webp', alt: 'Caixas em verde, verde-claro, terracota e azul' },
        { src: 'img/mockup/geo-caixa.webp', alt: 'Caixa de amostras da Geo', foco: '50% 62%' },
        { src: 'img/mockup/fitas.webp', alt: 'Fitas com o grafismo e a assinatura', foco: '60% 50%' },
        { src: 'img/mockup/amostras.webp', alt: 'Mostruário de amostras de cores' }
      ],
      notes: 'É o que chega na mão do arquiteto, muitas vezes o primeiro contato físico com a marca. São simulações do manual.'
    },
    {
      layout: 'ni-mosaico',
      grade: 'uso',
      label: 'Na obra e no dia a dia',
      cabeco: 'A marca na prática',
      title: 'Na obra e no dia a dia',
      media: [
        { src: 'img/mockup/capacete.webp', alt: 'Capacete de obra com o logo novo', foco: '30% 50%' },
        { src: 'img/mockup/camiseta.webp', alt: 'Camiseta branca com o logo' },
        { src: 'img/mockup/ecobag.webp', alt: 'Ecobag com o logo' },
        { src: 'img/mockup/adesivos.webp', alt: 'Cartela de adesivos' },
        { src: 'img/mockup/notebook.webp', alt: 'Notebook e celular com o símbolo' }
      ],
      notes: 'Do capacete ao notebook, o mesmo símbolo. Também são simulações.'
    },
    {
      layout: 'ni-roupa',
      label: 'Dress code',
      title: 'Vestir a marca',
      nota: 'Inspiração, não regra. As cores da paleta também funcionam no guarda-roupa.',
      media: [
        { src: 'img/roupa/r02.webp', alt: 'Jaqueta terracota com calça azul-escura', foco: '50% 0' },
        { src: 'img/roupa/r08.webp', alt: 'Blusa azul-clara com calça verde-escura', foco: '50% 30%' },
        { src: 'img/roupa/r01.webp', alt: 'Conjunto areia com ecobag verde', foco: '50% 0' },
        { src: 'img/roupa/r06.webp', alt: 'Malha cinza com calça azul', foco: '50% 0' },
        { src: 'img/roupa/r05.webp', alt: 'Camiseta verde-clara com bermuda verde-escura', foco: '50% 0' },
        { src: 'img/roupa/r12.webp', alt: 'Conjunto terracota', foco: '50% 0' }
      ],
      notes: 'Deixar claro que é inspiração: ninguém precisa seguir como uniforme.'
    },
    {
      layout: 'ni-abre',
      label: 'O showroom novo',
      cabeco: 'O espaço da marca',
      title: 'O showroom\nnovo',
      src: 'img/showroom/corredor.webp',
      alt: 'Corredor do showroom com painéis de Geo, Zhú e Echo e poltronas brancas',
      texto: 'O rebranding também é lugar: um espaço onde o cliente vê e toca cada linha instalada.',
      notes:
        'O rebranding é completo e chega também ao espaço físico.\n\n' +
        'As imagens são estudos do projeto. Até a inauguração, detalhes podem mudar.'
    },
    {
      layout: 'ni-planta',
      label: 'A planta do showroom',
      cabeco: 'O showroom novo',
      title: 'O piso conta a marca',
      src: 'img/showroom/planta.webp',
      alt: 'Planta do showroom com o piso dividido nos setores Geo, Zhú, Echo e Lesco e a circulação entre eles',
      itens: [
        ['Formas do logo', 'A paginação do piso desenha as mesmas barras do símbolo.'],
        ['Um setor por marca', 'Geo, Zhú, Echo e Lesco, cada uma no seu espaço.'],
        ['Um caminho só', 'A circulação passa por todas as linhas antes de chegar às salas de atendimento.']
      ],
      notes:
        'A planta mostra a lógica do espaço: quem entra percorre as quatro linhas antes de sentar para conversar.\n\n' +
        'Na venda: o cliente que veio pelo WPC sai conhecendo Geo, Zhú e Echo. O percurso faz parte do atendimento.'
    },
    {
      layout: 'ni-mosaico',
      grade: 'show',
      label: 'Os ambientes do showroom',
      cabeco: 'O showroom novo',
      title: 'Cada linha\nem escala real',
      media: [
        { src: 'img/showroom/vitrine.webp', alt: 'Área com teto em grelha de madeira, ripados e bancada junto às janelas', foco: '40% 50%' },
        { src: 'img/showroom/echo.webp', alt: 'Cabine acústica revestida em tecido azul com painéis redondos terracota' },
        { src: 'img/showroom/atendimento.webp', alt: 'Sala de atendimento com mesa de amostras, banco curvo e forro ondulado em ripas', foco: '50% 60%' }
      ],
      notes:
        'Ripado, forro, painel acústico e pedra flexível montados como na obra do cliente.\n\n' +
        'Na venda: o material instalado responde dúvidas que a amostra na mão não responde, como escala, luz e acabamento.'
    },
    {
      layout: 'ni-muda',
      fundo: 'terra',
      label: 'O showroom na venda',
      cabeco: 'O showroom novo',
      title: 'Um espaço\npara vender',
      itens: [
        ['Convide', 'Traga o arquiteto e o cliente com o projeto em mãos.'],
        ['Percorra', 'Siga a circulação e apresente as quatro linhas.'],
        ['Mostre em escala', 'Deixe o cliente ver e tocar o material instalado.'],
        ['Feche na mesa', 'Termine na sala de atendimento, com amostras e proposta.']
      ],
      notes: 'Sugestões de uso do espaço. Ajustar com o comercial antes da apresentação.'
    },
    {
      layout: 'ni-muda',
      label: 'O que muda em janeiro',
      cabeco: 'Janeiro de 2027',
      title: 'O que muda\npara você',
      itens: [
        ['O logo', 'Todo material novo sai com a marca nova.'],
        ['Os arquivos', 'Baixe sempre do drive público.\nNão reaproveite arquivos antigos.'],
        ['As cores e as fontes', 'Use a paleta de 2027, Neue Machina e Object Sans.'],
        ['As dúvidas', 'Fale com o marketing antes de publicar, imprimir ou enviar.']
      ],
      notes:
        'Esta é a tela para a equipe fotografar.\n\n' +
        'Mostrar onde fica o drive público e quem procurar no marketing.'
    },
    {
      layout: 'revelacao',
      label: 'Filme institucional',
      eyebrow: 'Filme institucional',
      src: '../cases-de-obra/video/institucional.mp4',
      poster: 'img/filme-poster.webp',
      alt: 'Filme institucional da Lesco com a nova identidade',
      convite: 'clique para começar',
      notes: 'Conferir o som da sala antes. O filme dura 57 segundos e só começa quando você clica na tela.'
    },
    {
      layout: 'marca',
      label: 'Encerramento',
      logo: 'img/logo/horizontal.svg',
      alt: 'Lesco',
      tagline: 'Arquitetura feita\npara o amanhã',
      esquerda: 'Em vigor a partir de janeiro de 2027',
      direita: 'lesco.com.br',
      notes: 'Agradecer e abrir para perguntas.'
    }
  ]
};
