# Apresentações Lesco

Slideshow para lives técnicas e apresentações comerciais. Roda no navegador, com
transições animadas entre os slides, notas de apresentador, grade de navegação e
cronômetro.

Sem build, sem `npm install`, sem dependências.

---

## Como abrir

**Windows, um clique:** duplo clique em `ABRIR APRESENTACOES.cmd`. Ele sobe um
servidor local e já abre o navegador. Deixe a janela preta aberta durante a live.

**Qualquer sistema, pelo terminal:**

```bash
node tools/serve.js
```

E acesse `http://localhost:4321`.

**Sem servidor nenhum:** dá para abrir `index.html` direto com duplo clique. Tudo
funciona igual — nada no projeto usa `fetch` nem módulos, justamente para isso.
Se em algum navegador as fontes da marca não carregarem por `file://`, use o
servidor: é o único caso em que ele faz diferença.

**Para mexer no portfólio de obras:** com o servidor aberto, o card dele na
página inicial tem o botão **Gerenciar obras** — um clique sobe o editor e abre
a aba. Fora isso, duplo clique em `ABRIR EDITOR DO PORTFOLIO.cmd` faz o mesmo.
Ver *O portfólio de obras*, mais abaixo. Apresentar não precisa dele.

---

## Assistir de outro aparelho

Com o servidor rodando, qualquer pessoa na **mesma rede** abre a apresentação no
próprio celular, tablet ou notebook. Ao subir, o servidor imprime o endereço:

```
Na mesma rede (compartilhe este endereço):
  http://172.16.0.22:4321
```

Esse número muda conforme a rede — use sempre o que aparecer na janela. Mande o
link no grupo e cada um navega no próprio ritmo para depois te dar retorno.

Três coisas a saber:

1. **Firewall.** Na primeira vez o Windows pergunta se libera o Node. Autorize
   para **redes privadas**. Sem isso, só a sua máquina enxerga.
2. **Não é espelhamento.** Cada pessoa navega por conta própria; ninguém segue
   o seu slide. Para revisão assíncrona é exatamente o que se quer.
3. **`_source/` não é publicado.** A pasta com o PDF da proposta comercial, o
   manual da marca e as fotos brutas é bloqueada pelo servidor, junto com os
   arquivos ocultos. Quem abre o link vê a apresentação, e só.

Fora da rede local, nada disso fica exposto: o servidor não atravessa o roteador.

---

## Atalhos durante a apresentação

| Tecla | O que faz |
|---|---|
| `←` `→` · `Espaço` | Navegar entre slides |
| número + `Enter` | Pular direto para um slide (ex.: `27` `Enter`) |
| `M` | Menu de controles |
| `G` | Grade com todos os slides — clique para ir |
| `N` | Notas do apresentador (só na sua tela, junto do próximo slide) |
| `D` | Anotar por cima do slide |
| `Ctrl+Z` | Desfazer o último traço |
| `B` | Tela preta, para puxar a atenção de volta para você |
| `F` | Tela cheia |
| `T` · `Shift+T` | Cronômetro: inicia e pausa · zera |
| `Home` · `End` | Primeiro e último slide |
| `?` | Lista de atalhos |
| `Esc` | Fecha o que estiver aberto |

O endereço guarda o slide atual (`#12`). Se o navegador fechar no meio da live,
reabrir no mesmo endereço volta exatamente para onde você estava.

O cromo e o cursor somem sozinhos depois de alguns segundos parados.

---

## Exportar em PDF

**Pelo menu:** abra os controles (`M`) e clique em **Exportar PDF**. O arquivo
baixa em cerca de um minuto e também fica salvo em `export/`. Um slide por
página, com o número no canto — assim dá para pedir correção citando
"slide 12".

**Pelo terminal**, se preferir:

```bash
node tools/export-pdf.js
```

Para outra apresentação, passe o nome da pasta:

```bash
node tools/export-pdf.js nome-da-pasta
```

Os dois caminhos fazem a mesma coisa: abrem a apresentação em `?export`
(slides empilhados, um por página) num Chrome sem interface e mandam
imprimir. Usam o Chrome que já está instalado — nada é baixado.

**O botão só funciona no computador que apresenta.** O servidor recusa o
pedido de exportação vindo da rede: gerar PDF dispara um Chrome, e isso não
pode ficar ao alcance de quem só recebeu o link para assistir. Quem abrir
pelo celular vê o botão, mas ele cai no diálogo de impressão do próprio
aparelho.

**Sem servidor** (apresentação aberta por duplo clique), o botão abre a
versão paginada numa aba e chama a impressão — aí é você que escolhe
"Salvar como PDF".

Para só conferir na tela, sem gerar arquivo, acrescente `?export` ao endereço.

As fotos entram no PDF reduzidas a 1800 px e **reconvertidas para JPEG** —
inclusive as que já eram pequenas e não precisavam encolher. A reconversão é
pelo formato, não pelo tamanho: desde que as fotos do projeto viraram WebP,
pular essa volta fazia o Chrome embutir o WebP cru e o PDF da live saltava de
37 MB para 93 MB sem uma foto ter mudado de resolução.

### Duas armadilhas da paginação

**1. Nada pode ser mais largo que o slide — nem o que está escondido.**
A tira de fotos do deck de números tem 6920 px de trilho, com `overflow:
hidden` por cima. Na tela isso é invisível; ao paginar, o Chrome **conta essa
largura mesmo assim** e encolhe *todas* as páginas do PDF para fazê-la caber.
O sintoma é inconfundível: o slide sai a 66,7% da folha, encostado no canto
superior esquerdo, com o resto preto. Se isso aparecer, procure o elemento
largo — não é o `@page` nem o papel, que continuam corretos.

A tira resolve isso virando estática em `.is-export` (ver `dados.css`): a
segunda cópia some e as fotos dividem a largura da página. No papel nada anda
mesmo, então não se perde nada.

**2. Feche o PDF antes de exportar de novo.**
O Chrome não sobrescreve um arquivo que outro programa está segurando — e
quando isso acontece ele **sai em silêncio, com código 0**. O script
apagava nada e media o arquivo que já estava lá, então anunciava "Pronto"
com o tamanho do PDF velho. Hoje ele apaga o anterior antes de chamar o
Chrome e confere se o novo existe; se não existir, avisa e diz o motivo
provável. Se der esse erro, feche o PDF no leitor e rode de novo.

**3. Um `deck.js` que depende de outro arquivo precisa declarar isso.**
`tools/export-pdf.js` roda o `deck.js` num sandbox para ler título e contagem
de slides. Se ele depender de `dados.js`, a dependência tem que estar em
`antes`, no `decks/decks.js` — senão a exportação morre com "Cannot read
properties of undefined" **antes de abrir o navegador**, e o botão do menu cai
no diálogo de impressão do Chrome, que gera um PDF com o papel errado.

---

## Menu de controles

O botão no canto superior direito (ou a tecla `M`) abre o painel com tudo à mão,
para quando não der para lembrar de atalho no meio da fala:

- **Cronômetro** — iniciar, pausar e zerar, com o tempo em números grandes.
- **Anotar por cima do slide** — ativar, desfazer, limpar e escolher a cor.
- **Exibição** — notas, grade, tela preta, tela cheia e a lista de atalhos.
- **Ir para o slide** — a lista completa, com busca. Digite parte do nome
  (`salt`, `ficha`, `deck`) ou o número e aperte `Enter` para ir ao primeiro
  resultado. É o caminho mais rápido quando alguém pergunta sobre um projeto
  específico no meio da live.

---

## Anotar na tela

`D` liga o modo de anotação e o cursor vira uma caneta: dá para circular um
detalhe, marcar uma medida ou riscar o caminho de montagem enquanto explica.

- Quatro cores: argila, verde da marca, claro e grafite. Escolha pelo menu —
  as duas primeiras funcionam bem sobre foto, as outras sobre fundo liso.
- `Ctrl+Z` desfaz o último traço. **Limpar** apaga tudo do slide atual.
- **Cada slide guarda as próprias anotações.** Anotar, seguir em frente e
  voltar depois devolve o desenho como estava — útil quando a pergunta volta
  para um slide que você já passou.
- `D` de novo (ou `Esc`) desliga a caneta e devolve a navegação normal. O
  desenho continua na tela.

As anotações vivem só naquela sessão do navegador: recarregar a página começa
com a tela limpa.

---

## Editar o conteúdo

Todo o conteúdo de uma apresentação está em um único arquivo (a de números é a
exceção: os valores dela ficam em `dados.js`, ao lado — ver mais abaixo):

```
decks/instalacao-de-estruturas/deck.js
```

Cada item da lista `slides` é um slide. Salve o arquivo e recarregue a página.

Campos que todo slide aceita:

| Campo | Para que serve |
|---|---|
| `layout` | Qual dos 13 modelos usar |
| `label` | Nome do slide na grade (`G`) |
| `notes` | Notas do apresentador — nunca aparecem na projeção |
| `tone` | `'paper'` (claro, padrão) ou `'ink'` (grafite) |
| `transition` | Sobrescreve a transição padrão do layout |
| `drift` | `true` faz a foto respirar devagar durante o slide |

Quebra de linha em título: use `\n`.

### Fotos

Um objeto de foto aceita `{ src, alt, focal, note, draw }`:

- `src` — caminho relativo à pasta da apresentação
- `alt` — descrição da imagem
- `focal` — ponto focal do corte, ex.: `'50% 62%'` para puxar o enquadramento
  para baixo quando o assunto não está no centro
- `note` — texto do **espaço reservado**, usado quando ainda não existe `src`
- `draw` — `true` quando a imagem é **desenho técnico**: aparece inteira e com
  folga, em vez de ser cortada para preencher a moldura como uma fotografia

### Chamada sobre a foto

Aponta um ponto da foto e liga, por um fio em cotovelo, a um quadro branco com
a peça isolada — o recurso das pranchas de detalhe, para mostrar o que está
escondido dentro do conjunto sem precisar de outra fotografia:

```js
{
  layout: 'photo', src: 'img/ekos/e02.webp', alt: '…',
  chamada: {
    src: 'img/tec/tubo-aco.webp', alt: 'Tubo de aço',
    alvo: '19% 8%',       // o ponto apontado
    cotovelo: '55%',      // onde o fio dobra para descer
    caixa: '31% 51%',     // canto superior esquerdo do quadro
    largura: '47%'        // largura do quadro
  }
}
```

O fio sai do ponto na horizontal, dobra no cotovelo e desce até o topo do
quadro, que entra por último e tapa a ponta. Tudo em porcentagem da foto, então
a chamada acompanha o enquadramento em qualquer tela e continua no lugar na
exportação.

Hoje só o layout `photo` repassa a chamada. Se o slide tiver `eyebrow` ou
`title`, a legenda e o véu do layout passam por cima do quadro — para uma
chamada grande, deixe o slide sem legenda.

### Vídeo

No lugar de `src`, um objeto de mídia aceita `{ video, poster, alt }`:

```js
media: { video: 'video/ekos-montagem.mp4', poster: 'img/ekos/e09.webp', alt: 'descrição' }
```

O vídeo entra **mudo e em laço**, começa a tocar sozinho ao chegar no slide e
para — rebobinando — ao sair, então voltar ao slide recomeça do início. Os
controles ficam à mão para pausar num ponto ou ligar o som. Vídeo vertical
aparece inteiro, com tarjas escuras dos lados, em vez de ser cortado.

O `poster` é o que aparece antes de tocar, e é também o que sai na exportação
em PDF, onde nada roda. Vídeo funciona em qualquer layout que aceite foto.

> O servidor responde a *range requests*, que é o que permite arrastar a barra
> do vídeo — e é o que o Safari do iPhone exige para tocar. Abrindo o deck por
> `file://` isso vem do próprio sistema de arquivos e também funciona.

### Desenhos em vetor

Desenhos técnicos desenhados à mão ficam em `drawings.js`, ao lado do `deck.js`,
e entram assim:

```js
media: { svg: 'muxarabi-estrutura', alt: 'descrição' }
```

O SVG é montado a partir de medidas em metros — mudar uma cota refaz a projeção
isométrica sozinha. Ele entra direto no slide, e não dentro de um `<img>`: assim
herda a tipografia e as cores do tema, e continua vetorial na exportação em PDF.

Slides sem foto ainda ficam apresentáveis: a moldura mostra "Foto a inserir"
com a descrição do que vai ali. Quando o material chegar, acrescente `src` ao
lado do `note` — nada mais muda.

### Imagem de fundo

`cover`, `chapter` e `outro` aceitam uma imagem ocupando o slide inteiro:

```js
background: {
  src: 'img/capa-wireframes.webp',
  focal: '50% 62%',
  overlay: 'left'      // 'left' | 'full' | 'bottom' | false
}
```

O `overlay` é o véu que garante contraste para a tipografia. `'left'` escurece
mais o lado do texto e deixa a imagem respirar do outro — é o que a capa usa.
`false` dispensa o véu quando a imagem já é escura o bastante.

A arte da capa foi montada a partir dos desenhos técnicos vetoriais da linha
Shield: o traço preto virou traço claro com transparência, e por isso ele
compõe direto sobre o grafite. Os PDFs de origem e os scripts que geraram a
imagem estão em `_source/shield/`, com um LEIA-ME explicando como refazer.

### Valores pendentes

Em fichas técnicas, escrever `'a confirmar'` no valor deixa a linha visivelmente
pendente no slide. Serve de lembrete do que falta fechar antes da live.

---

## Os 13 layouts

```js
// Capa da apresentação
{ layout: 'cover', eyebrow, title, footer, background }

// Sumário numerado (a numeração é automática)
{ layout: 'index', title, items: [{ name, tag }] }

// Abertura de projeto, com o número gigante
{ layout: 'chapter', num, eyebrow, title, footer, background }

// Texto à esquerda, tabela de dados à direita
{ layout: 'split', eyebrow, title, text, rows: [[label, valor]], note }

// Três números grandes (contam na entrada)
{ layout: 'stats', title, sub, items: [{ eyebrow, caption, value, unit, accent }] }

// Ficha técnica com o desenho do perfil
{ layout: 'specs', eyebrow, title, rows: [[label, valor]], figure, figureAlt }

// Foto de página inteira, com legenda opcional por cima
{ layout: 'photo', src, alt, focal, eyebrow, title }

// Título e duas fotos lado a lado
{ layout: 'duo', title, sub, media: [foto, foto] }

// Foto grande com um bloco de texto ao lado
{ layout: 'detail', media: foto, eyebrow, title, text }

// Texto e foto sangrando pela metade da tela
{ layout: 'half', eyebrow, title, text, media: foto, reverse, align: 'bottom' }

// Lista numerada em duas colunas
{ layout: 'checklist', title, items: ['...', '...'] }

// Três cards com imagem de produto
{ layout: 'cards', title, sub, items: [{ label, src, alt }] }

// Encerramento
{ layout: 'outro', title, left, right, background }
```

Em `stats`, marque **um** card com `accent: true` — nunca mais de um por slide.

---

## A apresentação de números (`numeros-comerciais-china`)

Revisão comercial e de marketing para o CEO apresentar a parceiros na China.
É **em inglês** e tem oito layouts que as outras apresentações não têm — os de
gráfico. Eles vivem só nessa pasta, acrescentados a `window.DeckLayouts` depois
que `engine/layouts.js` carrega, de modo que o motor e a outra apresentação
continuam exatamente como estavam.

```
decks/numeros-comerciais-china/
  dados.js           >>> TODOS os números ficam aqui <<<
  deck.js            os slides, sem um número escrito dentro
  layouts-dados.js   os oito layouts de gráfico
  dados.css          o estilo deles
  mapa-brasil.js     o desenho dos 27 estados
```

**Para corrigir um valor, mexa em `dados.js` e em mais nada.** O `deck.js` só
aponta para os campos e formata com os auxiliares de lá, então não existe
número escrito em dois lugares para divergir.

| Layout | Para que serve |
|---|---|
| `bignum` | Um número gigante, com variação e coluna de apoio |
| `barras` | Barras horizontais ordenadas (até doze) |
| `pilha` | Uma barra 100% repartida, com legenda |
| `colunas` | Colunas verticais, uma ou duas séries |
| `rosca` | Rosca com a legenda fazendo as vezes de tabela |
| `mapa` | O Brasil por estado, com ranking ao lado |
| `marquee` | Tira de fotos atravessando a página |
| `parallax` | Foto inteira com camadas em velocidades diferentes |

**Nenhum gráfico tem cor.** O que separa uma série da outra é a opacidade da
mesma tinta, em cinco degraus (`--f1` a `--f5` em `dados.css`), mais o contorno
puro para "sem dado". Resolve projetor desbotado, impressão em preto e branco e
daltonismo de uma vez só. O verde da marca aparece uma vez por slide, no filete
do eyebrow, e em nenhum gráfico.

### Moeda

Os valores nascem em real, no CRM e na planilha, e são convertidos na hora de
exibir. A cotação é uma linha em `dados.js`:

```js
var CAMBIO = 5.05;   // R$ por US$ 1,00 — 19/10/2026
```

Trocar esse número troca a apresentação inteira, inclusive os rodapés que
declaram a cotação.

### A senha

Esta apresentação pede senha; a live técnica abre direto. Para trocar:

```bash
node tools/senha.js numeros-comerciais-china
```

O comando pergunta a senha sem ecoar na tela, sorteia um sal novo e grava
`trava-senha.js` com o **hash**. A senha em si não fica escrita em arquivo
nenhum — guarde-a você.

**A trava não pede nada em `file://`, `localhost` nem `127.0.0.1`.** Quem está
nesses endereços já tem os arquivos na mão, e pedir senha ali só quebraria a
exportação em PDF, que abre `http://127.0.0.1:4321/…?export` num Chrome sem
interface. Para ver a tela de senha mesmo estando local, acrescente `?trancar`.

Enquanto a senha não confere, `engine/deck.js` nem é carregado: quem carrega é
`trava.js`, depois do acerto. Então não existe slide no documento para ser
inspecionado antes disso.

> **O que a senha protege, e o que não protege.** Ela protege a **tela** de
> quem abre a apresentação de outra máquina — o caso de passar o endereço da
> rede do escritório para alguém dar retorno. Ela **não** protege o
> **arquivo**: `dados.js` é um .js servido ao lado, e quem digitar o endereço
> dele no navegador lê os números sem passar pela trava. O mesmo vale para
> quem abre o repositório, que é público. Isso não é falha de implementação —
> é o limite de qualquer senha em site estático, onde o conteúdo precisa
> chegar ao navegador para ser desenhado. Fechar isso de verdade é tornar o
> repositório privado.
>
> O hash vai para o repositório junto com o resto, então é atacável offline
> por quem clonar: **não reaproveite aqui uma senha usada em outro lugar.**

A conferência é SHA-256 repetido 120 mil vezes sobre sal+senha, escrito à mão
em `trava.js`. Não dá para usar `crypto.subtle`: ele só existe em contexto
seguro, e `http://192.168.x.x:4321` — exatamente o endereço que a trava existe
para proteger — não é contexto seguro. As 120 mil voltas são de propósito:
deixam a conferência em torno de 0,9 s no navegador e, na mesma medida,
encarecem tentar adivinhar a senha a partir do hash publicado.

### O mapa

`mapa-brasil.js` é gerado, não escrito à mão. Sai de um GeoJSON do IBGE,
reprojetado em Albers equal-area cônica e simplificado por Douglas-Peucker até
caber em 37 KB. Para refazer, com outro GeoJSON ou outra tolerância:

```bash
node tools/mapa-brasil.js caminho/do/br_states.geojson decks/<pasta>/mapa-brasil.js
```

O `cx`/`cy` de cada estado é o centróide, usado para ancorar o rótulo. Brasília
é pequena demais para receber rótulo no mapa — quem carrega esse dado é o
ranking ao lado.

---

## A apresentação de aprovação (`investimentos-e-direcao`)

Apresentação ao Lucas para aprovar investimentos e definir direção em cinco
frentes: Arkos, INPI e rebrand, embalagens, Mono nos marketplaces e Mono
Creators. São 37 telas e dezoito layouts que as outras apresentações não têm.

Cada uma das seis frentes abre com uma **capa de bloco** numerada de 01 a 06 —
os mesmos números da pauta, para quem se perder saber onde está. São o layout
`chapter` do motor, sem foto de fundo: tipografia sobre grafite.

É também a única apresentação que veste a **identidade de 2027** — paleta,
marca e peças do manual `LESCO-ID-VISUAL-2027.pdf`. Isso vale só aqui, e a
razão está mais abaixo.

```
decks/investimentos-e-direcao/
  dados.js       >>> TODOS os números ficam aqui, em centavos <<<
  deck.js        as 37 telas, sem um número escrito dentro
  identidade.css a paleta de 2027, só para este deck
  marca.js       o logo novo em vetor, em window.DRAWINGS
  graficos.js    os dezoito layouts de gráfico, foto, diagrama e decisão
  graficos.css   o estilo deles
  img/           as fotos dos dois showrooms e as peças da identidade
                 (ver img/LEIA-ME.md: de onde veio cada uma e por quê)
```

**Para corrigir um valor, mexa em `dados.js` e em mais nada.** O `deck.js` só
aponta para os campos e formata com os auxiliares de lá — inclusive nos títulos
e nas notas do apresentador, onde é fácil esquecer um número desatualizado.

### Dinheiro é inteiro, em centavos

R$ 19,99 é `1999`. Nenhum valor é ponto flutuante: `0,1 + 0,2` em JavaScript dá
`0,30000000000000004`, e um deck de aprovação de orçamento não pode ter um
centavo aparecendo do nada numa soma de R$ 36.498,50. A divisão por 100 acontece
uma vez só, na hora de escrever na tela.

### O que é conta, e não dado

Nada que o código consiga calcular está escrito em `dados.js`:

- **o total de cada pacote do INPI**, pela regra da Registre.se — o primeiro
  pedido paga assessoria cheia, os demais pagam a reduzida, e a taxa é por
  pedido. É dessa regra que sai sozinha a economia de fechar dois pacotes
  juntos, sem ninguém digitar o resultado;
- **o custo dos kits novos**, pela composição de caixas. Mudar o preço da caixa
  grande muda os dois kits, a diferença para o kit antigo e o peso dela na
  composição, tudo de uma vez;
- **diferenças, percentuais, subtotais e o total geral** do pedido de embalagem.

Os pacotes compostos do INPI não repetem os pedidos: eles **juntam** os de
outros pacotes (`junta: ['lesco-nominativa', 'linhas-mista']`). Acrescentar uma
classe num pacote muda o total do composto junto, que é o ponto.

| Layout | Para que serve |
|---|---|
| `pontos` | Texto em N pontos numerados, com rodapé de fecho |
| `duas` | Duas colunas de texto, com uma condição em destaque |
| `barras` | Barras horizontais simples, valor no fim |
| `barraspilha` | Barras horizontais empilhadas, total no fim |
| `colunas` | Colunas verticais agrupadas, com a diferença por cima |
| `colunaspilha` | Colunas empilhadas, total no topo, tabela ao lado |
| `linhas` | Linhas sobre faixas categóricas, rótulo no fim de cada uma |
| `cartoes` | Cartões de valor |
| `fluxo` | Diagrama de etapas, com as contas penduradas num orçamento |
| `tabela` | Tabela agrupada por frente |
| `escolhas` | Uma decisão por tela, com as opções dentro, marcável na reunião |
| `decisoes` | Lista de aprovação com seletor de status — hoje sem nenhuma tela |
| `confronto` | Duas fotos lado a lado, cada uma com a sua etiqueta |
| `marca` | O logo de hoje e o de 2027, um ao lado do outro |
| `topico` | Um assunto por tela, com ou sem foto |
| `matriz` | O diagrama de marca × classe do INPI |
| `galeria` | Três peças, uma grande e duas ao lado, sem legenda |
| `marcas` | A página das três marcas, refeita nas coordenadas do manual |

### A identidade de 2027

`identidade.css` traz a paleta do manual, lida direto dos vetores da página 7 —
quatro famílias em quatro degraus:

| Família | Escuro | Base | Claro | Pálido |
|---|---|---|---|---|
| verde | `#4b534b` | `#96a595` | `#c0c9bf` | `#d8e2d7` |
| terracota | `#5d392a` | `#ba7154` | `#d6aa98` | `#efbeaa` |
| azul | `#2c516a` | `#728ea0` | `#aabbc6` | `#C2CFD8` |
| areia | `#5d4f3e` | `#ba9e7b` | `#d6c5b0` | `#DCCDB2` |

Papel `#fffbf3`, tinta `#303030`, e o acento da marca deixa de ser o sage e
passa a ser a terracota, que é a cor do logo. A tipografia já era a do manual:
PP Neue Machina e PP Object Sans estão em `shared/fonts/` desde o começo.

**Vale só para esta apresentação.** O arquivo entra depois de `theme/tokens.css`
e redefine os tokens que mudam; como cada deck é uma página HTML própria, os
outros continuam com o tema neutro. Para devolver este ao tema antigo, tire a
linha do `<link>` em `index.html` — nenhum outro arquivo sabe que a folha
existe.

O logo novo está **em vetor**, vindo do `logo-final.svg` da Lesco. Ele vive em
`marca.js`, dentro de `window.DRAWINGS`, que é o registro que o motor consulta
quando um slide pede `media: { svg: 'marca-lesco' }`. É embutido, e não
carregado por `fetch`, porque o deck abre em `file://`.

**Trocar o logo é refazer três arquivos, e só eles:** `marca.js` (o desenho que
a tela 16 usa), `img/marca-lesco.svg` (o mesmo, em `currentColor`) e
`img/marca-lesco-terracota.svg` (com a cor embutida, porque a capa põe a marca
como `<img>` e `<img>` não herda cor de CSS). Os três saem do mesmo SVG de
origem. O símbolo solto que aparece no canto da tela 12 não está em nenhum
deles: vive em `marcas.js`, junto com o resto da página das três marcas.

Por que vestir a identidade numa reunião que ainda vai aprová-la: porque é mais
honesto mostrar do que descrever. A tela 12 abre o bloco com as três marcas, a
16 põe a marca de hoje ao lado da de 2027, a 17 abre três peças do manual e o
deck inteiro vestido é a resposta à pergunta "como isso fica".

**Nenhuma das duas defende o desenho**, e isso é deliberado: a identidade nova
aparece, não se justifica. O bloco inteiro tem um argumento só, e ele é
jurídico — não há barreira para trocar o logo na comunicação dentro do Brasil,
porque os pedidos da Lesco são nominativos e o nome não muda. Ele cabe inteiro
na tela 18, que por isso tem uma coluna só (`duas--uma`, que devolve a medida de
leitura a um texto que de outro modo atravessaria os 1728px da área útil, e
cresce o corpo porque uma coluna só é a tela inteira).

### A página das três marcas

A tela 12 é a página 23 do manual refeita no motor, e é o único layout do deck
em **coordenadas absolutas**. Pode ser: a página do manual mede 1920×1080, que
é exatamente o palco. Cada foto entra no `x`, `y`, largura e altura que o
próprio operador `cm` do PDF declara, e o desenho vetorial (`marcas.js`) vem com
o viewBox da página inteira. Nada foi posicionado no olho — e é por isso que ela
não tem título nem subtítulo: a página não tem.

A entrada é a cascata do motor, que numera `[data-anim]` na ordem do documento:
três fotos, sete peças do desenho, três linhas de rodapé — e só os `<g>` de
primeiro nível, porque os de dentro carregam encaixe e laço, e marcá-los somaria
peças fantasma à cascata. Já o movimento contínuo dos três símbolos — a onda da
zhú, o grafismo da echo e as listras da geo — é CSS, e vive dentro de cada `<g>`:
o `<g>` já carrega a animação de entrada, e duas animações no mesmo elemento
viram uma só. O laço para em `prefers-reduced-motion` e na exportação.

**O símbolo da echo não vem do PDF.** Os outros seis desenhos desta tela foram
convertidos dos operadores de página do manual; este é o grafismo oficial de
`ASSETS/GRAFISMOS/elemento-echo.svg`, que substituiu a estrela do PDF. Ele traz
a própria cor e o próprio viewBox, e entra encaixado na mesma caixa que a
estrela ocupava — por isso são três `<g>` aninhados e não um: entrada por fora,
encaixe no meio, rotação por dentro.

### A cor nos gráficos

A base continua monocromática: as partes de um mesmo conjunto se separam pela
**opacidade** da mesma tinta, em cinco degraus (`--f1` a `--f5`). O que mudou é
que agora existe cor de marca por cima dessa base, e ela carrega significado
fixo — a mesma cor quer dizer a mesma coisa no deck inteiro:

| Cor | Significa |
|---|---|
| terracota | o que se **propõe**, o que se pede para aprovar |
| cinza | o que já existe hoje, a concorrência, o contexto |
| verde | o **ganho**: economia, o que a decisão devolve |
| azul | o **problema** medido: o gargalo que o gráfico mostra |
| areia | quarta categoria, quando um gráfico precisa de quatro |

Cada papel usa o degrau da família que fica longe dos outros em **claridade**,
não só em matiz. É isso que mantém o gráfico legível em projetor desbotado, em
preto e branco e para quem não distingue as cores: a cor reforça a leitura,
nunca é a única coisa que a carrega — todo pedaço colorido tem rótulo escrito do
lado, e nos gráficos onde a cor aponta a recomendação a legenda diz isso com
todas as letras.

Marcar `destaque: true` num item de `barras` ou `barraspilha` (ou numa série de
`linhas`) já troca a tinta cinza pela terracota — não é preciso declarar cor
nenhuma na mão. Para voltar ao monocromático puro, troque as linhas de
`--proposta`, `--ganho` e `--problema` em `graficos.css` por `var(--f5)` e
`var(--f3)`. Nada mais no deck muda.

### O infográfico do INPI

A tela 14 troca dois parágrafos por um desenho. O selo é o argumento: **uma
barra é o nome, um quadrado é o símbolo**. Nominativa tem só a barra; mista tem
o quadrado grudado nela. Quem olha entende, sem legenda, por que trocar o logo
envelhece um registro misto e não mexe num nominativo — que é exatamente a
pergunta que vem na sala.

A matriz **não é digitada**: `N.matrizINPI()` a monta a partir dos `pedidos` dos
pacotes em `dados.js`. Cada cruzamento preenchido é um pedido, e um pedido é uma
taxa — então o diagrama diz "uma taxa por classe" sem escrever a frase, e dá
para contar o custo olhando. Acrescentar uma classe num pacote acrescenta um
selo aqui e muda o total da tela seguinte, de uma vez.

### A peça ao lado do número

Os quatro gráficos do bloco de embalagens (telas 21 a 24) levam, no alto à
direita, a foto pequena da peça que o número está medindo. Não é enfeite: é a
resposta para "qual caixa é essa?", que é a pergunta que aparece quando a
legenda diz só **caixa de linha** e existem quatro caixas diferentes no
orçamento.

A faixa mora no flanco direito do cabeçalho, em cima da legenda, porque é dela
que a foto está falando. O nome embaixo de cada foto vem de `dados.js`, do
mesmo campo que a legenda usa — se a legenda e a foto chamassem a peça por
nomes diferentes, a tela inventaria uma quinta caixa.

O tamanho é curto de propósito: 150px contra os 1680 da área útil. A conta que
manda nele é a altura da linha do cabeçalho, e crescer dali empurra o gráfico
para baixo.

### Eixo começa em zero, sempre

Toda barra e toda coluna nasce da linha de base. Nenhum layout daqui aceita
outro começo — não há variável para isso, de propósito. O topo do eixo é o
primeiro número redondo acima do pico, em degraus finos (1; 1,2; 1,5; 2; 2,5; 3;
4; 5; 6; 8): com os degraus grossos de 1-2-5, um pico de 2,94 milhões subia o
eixo até 5 milhões e a coluna mais alta ficava com 59% da área.

### A tela de decisões

As telas 33 a 37 são as decisões, **uma por frente**, e o que se marca nelas é
uma **opção**, não um status. A primeira versão era uma lista plana de sete
itens com Aprovado / Ajustar / Adiar em cada um: o status dizia SE, nunca O
QUÊ — e metade das linhas escondia a alternativa dentro de um parêntese, do
tipo "R$ 9.380 (R$ 12.100 com bambu)". Quem lia tinha de adivinhar que ali
havia uma escolha.

Escolher uma opção É a decisão, e clicar de novo na mesma desmarca. **Nenhuma
opção é inventada:** as cinco do INPI são os cinco pacotes de `inpi.pacotes`, e
as de embalagem são os dois momentos do pedido mais o cenário de todas as
amostras de GEO, que a Louise descartou mas que continua sendo uma escolha
possível. Todo valor sai de `dados.js`, e a linha de apoio de cada opção também
— o que o pacote protege vem de `pacote(id).protege`, o que o pedido leva
dentro vem das quantidades de `momentosPedido()`.

**O rebrand não tem tela de decisão**, e isso é deliberado: o logo novo entra na
comunicação, não vai ao INPI e não custa nada ao pacote de registro. As telas 16
a 18 mostram a marca e explicam por que ela não depende do registro; nenhuma
delas pede aprovação. Com o rebrand fora do orçamento saiu também o único "a
definir" que o resumo tinha.

**Adiar é a última opção da lista**, separada das propostas por um filete,
porque é o único status que não é uma proposta. Adiar limpa a opção escolhida e
escolher uma opção limpa o adiar — uma frente não pode estar decidida e adiada
ao mesmo tempo.

O layout tem dois modos. Com **um grupo** (o caso de todas as cinco telas) ele
abre em tela cheia: sem colunas, sem cabeça de grupo, cada opção com corpo de
30px e a linha de apoio embaixo, e o bloco centrado na vertical — é o que faz a
tela de uma proposta só ler como pausa e não como sobra. Com **dois ou mais
grupos** ele volta a ser a lista compacta em duas colunas por `column-count`,
com o adiar no título de cada tópico. Esse modo não está em uso hoje; ficou
porque é para onde a tela volta se um dia as decisões couberem numa só.

O motor monta todos os slides uma vez só e nunca os remonta, então a marcação
**continua lá ao voltar no slide** — e sai assim na exportação em PDF, que vira
o registro do que foi decidido.

Os botões são `tabindex="-1"` e largam o foco assim que clicados. Sem isso, um
botão com o foco faria a barra de espaço marcar o status em vez de passar o
slide.

> **Uma armadilha ao escrever conteúdo.** O motor **escapa** o texto do deck de
> propósito: `html:` converte `\n` em `<br>` e escapa o resto. Marcação montada
> à mão em `deck.js` sai escrita na tela, com tags e tudo. Quando uma célula
> precisa de duas linhas, use a forma estruturada (`{ texto, apoio }`), não HTML.

---

## O portfólio de obras (`portfolio-de-obras`)

As obras entregues, organizadas por produto, para mostrar a variedade de
material. Três peças por obra — foto ou vídeo — e cinco informações: nome,
cidade, estado, produto usado e cor.

Mais uma, opcional: a **observação**, uma frase sobre a solução aplicada
naquela obra. É a única coisa no slide além das cinco de sempre, e só existe
onde alguém escreveu alguma — em branco, o slide é exatamente o de antes.

Esta apresentação é diferente das outras em duas coisas. Primeiro, o conteúdo
não está no `deck.js`: ele está em `projetos.js`, ao lado, e o `deck.js` só
monta os slides a partir dali. Segundo, existe um **editor** para mexer nesse
arquivo sem abrir o código.

### O editor

Três caminhos para o mesmo lugar:

```
botão "Gerenciar obras"                no card da página inicial
ABRIR EDITOR DO PORTFOLIO.cmd          → http://localhost:4322
node tools/editor-portfolio.js         → o mesmo, pelo terminal
```

O editor é um servidor local, separado do `tools/serve.js`. Ele existe porque
acrescentar uma obra precisa de três coisas que uma página sozinha não faz: ler
a pasta do Drive, converter a foto com o ffmpeg e gravar `projetos.js`. Só
atende 127.0.0.1 e só escreve dentro de `decks/portfolio-de-obras/`.

Na Vercel ele não existe: lá o portfólio é só de apresentar.

#### O botão no card

A apresentação declara em `decks/decks.js` que tem ferramenta própria:

```js
{ id: 'portfolio-de-obras', antes: ['projetos.js'], gestao: 'portfolio' }
```

A página inicial então monta o botão, e o `tools/serve.js` atende a ele em
`/__gestao/portfolio`: confere se a porta 4322 já responde e, se não, **sobe o
editor** como processo filho. Fechou a janela da apresentação, fecha o editor
junto — é o que evita servidor órfão rodando sem janela nenhuma. A saída dele
aparece na mesma janela preta, com o prefixo `[portfolio]`.

O mapa de qual nome vira qual script e qual porta está em `GESTORES`, no
`tools/serve.js`. É o mesmo lugar a mexer se um dia outra apresentação ganhar
ferramenta própria.

O botão **só é montado nesta máquina** — por servidor local ou por `file://`.
Publicada na Vercel a página não o mostra: quem recebe o link não tem o que
gerenciar, porque as fotos e o editor estão aqui. Por `file://` ele aparece mas
explica que precisa do servidor, em vez de dar erro de conexão.

Na tela dá para:

| O quê | Como |
|---|---|
| Trocar nome, cidade, estado, perfil e cor | Digitar no campo; salva tudo de uma vez |
| Comentar a solução aplicada | Campo **Observação**, no cartão da obra. Vazio, não aparece no slide |
| Tirar uma obra de "Não categorizado" | Escolher no campo **Produto** — ela muda de capítulo na hora |
| Reordenar dentro do capítulo | Setas ↑ ↓ no pé do cartão |
| Trocar uma peça | Passar o mouse na miniatura → **trocar** |
| Acrescentar obra | **Nova obra** → escolher a pasta no Drive → marcar até três peças |
| Remover obra | **remover obra** — apaga as peças convertidas, não toca no Drive |

**Duas coisas acontecem na hora, sem esperar o Salvar:** importar uma peça (é o
ffmpeg convertendo um arquivo) e remover uma peça (é o arquivo convertido sendo
apagado). O resto só vale quando você aperta **Salvar**, que é quando
`projetos.js` é reescrito. Antes de gravar, o editor guarda a versão anterior
em `projetos.js.anterior`, que fica fora do Git.

### Publicado na Vercel, para a equipe editar

A mesma tela também roda publicada, em `/editor/`, e ali ela não precisa de
você: quem tem a senha acrescenta, troca e remove obra sozinho. É o mesmo
arquivo `editor/index.html` nos dois lugares — a tela pergunta em
`/api/capacidades` onde está e se ajusta.

| | na sua máquina | publicado |
|---|---|---|
| de onde vem a peça | pasta do Drive | upload do computador de quem edita |
| quem converte a foto | ffmpeg | o próprio navegador, por canvas |
| quando converte | na hora, no disco | ao salvar, tudo junto |
| onde grava | `projetos.js` no disco | um commit no GitHub |
| senha | não | sim, para salvar |

Salvar publicado é **um commit** com tudo o que mudou — as fotos novas e o
`projetos.js` — e todo push redeploya, então salvar publica. Leva cerca de um
minuto até estar no ar.

#### O que configurar na Vercel

Três variáveis de ambiente no projeto (Settings → Environment Variables):

| Variável | O que é |
|---|---|
| `PORTFOLIO_SENHA` | a senha do editor. Escolha uma longa — não há limite de tentativas |
| `GITHUB_TOKEN` | um **fine-grained token** com **Contents: read and write**, e só neste repositório |
| `GITHUB_REPO` | `gowlarte/lesco-deck-26` |

`GITHUB_BRANCH` é opcional e vale `main` se não vier.

O token é o que dá poder de escrever no repositório — por isso **fine-grained e
só neste repositório**, nunca um token clássico com acesso a tudo. Ele fica
apenas nas variáveis da Vercel: a página nunca o vê.

#### Depois do primeiro deploy, confira nesta ordem

1. Abra `/api/capacidades` no navegador. Tem de voltar um JSON. Se voltar a
   página inicial ou um 404, a Vercel não reconheceu `api/` como função —
   confirme que o projeto está sem framework ("Other") e que a pasta `api/`
   subiu no commit.
2. Veja no JSON se `configurado` está `true`. Se estiver `false`, faltam as
   variáveis de ambiente — e elas só valem depois de um **redeploy**, não
   bastam ser salvas.
3. Abra `/editor/` e entre com a senha. Se a senha for recusada com ela certa,
   é quase sempre `PORTFOLIO_SENHA` salva com um espaço no fim.
4. Mude uma cor qualquer e salve. Em cerca de um minuto deve aparecer um commit
   novo no repositório e a apresentação republicada.

#### O que a senha permite, e o que não permite

Quem tem a senha edita o portfólio. Não edita o repositório: a função confere
cada caminho de peça contra o formato `img/<obra>/01.webp` ou
`video/<obra>/01.mp4`, dentro de `decks/portfolio-de-obras/`, e recusa
qualquer outro — inclusive com `..` no meio. Nenhum outro arquivo do projeto
pode ser tocado por ali.

Ler não pede senha, de propósito: o `projetos.js` já é público, é o mesmo
arquivo que a apresentação carrega por `<script>`.

#### Vídeo, e o limite de 4,5 MB

Uma função serverless da Vercel aceita cerca de 4,5 MB de corpo por requisição.
Foto passa com folga, porque o navegador a converte para WebP de 2560 px antes
de enviar — 8 MB viram uns 400 KB. **Vídeo não**: o navegador não transcodifica,
então ele subiria do jeito que veio, e vídeo de obra tem dezenas de megabytes.

Na prática: **acrescentar vídeo é coisa do editor da máquina.** Publicado, o
editor confere o tamanho antes e explica, em vez de deixar tentar e falhar no
meio do envio. Vídeo que já está no portfólio continua aparecendo e pode ser
removido normalmente de lá.

#### Duas pessoas editando ao mesmo tempo

O commit move a branch **sem `force`**. Se alguém tiver salvado enquanto você
editava, o GitHub recusa e o editor avisa para recarregar — em vez de passar
por cima do trabalho do outro.

### O que o nome da pasta resolve sozinho

Ao acrescentar uma obra, o editor lê o nome da pasta e preenche o que der:

```
ARTESANO - PR - LONDRINA - 50X25 RED CEDAR E 40X45 TASMANIA OAK - BRISE
    nome      Artesano
    estado    PR
    cidade    Londrina
    perfil    50×25 e 40×45
    cor       Red Cedar e Tasmania Oak
    produto   Brise
```

**O produto só é preenchido quando o caminho diz a palavra** — brise, forro,
deck, revestimento ou muxarabi. Perfil e cor não bastam: uma pasta que diz só
"150X50 - RED CEDAR" entra em **Não categorizado** e espera você escolher. É
regra de propósito: deduzir o produto pela foto erra, e errar aqui bagunça o
capítulo inteiro.

O campo `sugestao` em `projetos.js` é o que a foto aparentava ser, anotado na
triagem. Ele vira um botão no editor ("parece brise — usar") e não posiciona
nada sozinho.

### As peças

No máximo três por obra, e o vídeo conta como uma delas. Elas viram, na
importação:

```
img/<obra>/01.webp      WebP de 2560 px no maior lado
video/<obra>/03.mp4     H.264 de 1920 px, com faststart
img/<obra>/03.webp      o poster do vídeo, que é o que sai no PDF
```

O original fica onde está, no Drive, em resolução cheia. É a mesma regra das
outras apresentações.

### A observação

Campo livre, um por obra, que entra abaixo da ficha na primeira peça — e só
nela. Repetida nas três ela viraria legenda, e o portfólio é para olhar.

Ela é a exceção deliberada à regra das cinco informações. A regra existe para
o slide não virar ficha técnica; a exceção existe porque às vezes a solução é
o que interessa contar, e ela não cabe em "produto" nem em "cor".

Cabem umas três linhas antes de o texto encostar na borda. Passando disso,
encurte a frase — não diminua a letra: o que cansa a leitura é o número de
caracteres por linha, e por isso a medida é limitada em `ch` e não em pixels.

### Foto em pé

Metade do acervo de obra é foto de celular, em pé. Cortada para preencher uma
tela 16:9 ela perde dois terços da altura **e** é ampliada duas vezes. Então a
peça em pé aparece **inteira**, no meio, sobre uma cópia dela mesma desfocada e
escurecida: nada é cortado, nada é ampliado, e o quadro continua cheio.

Quem decide isso é o `w` e o `h` de cada peça, escritos na importação. Peça sem
eles entra como deitada — que é o comportamento de todas as outras
apresentações.

### O layout `obra`

Um layout a mais, só deste deck, em `obra.js`. A ficha aparece **uma vez por
obra**, na primeira peça; nas outras duas fica só o nome, pequeno, no alto. O
portfólio é para olhar, e repetir a mesma ficha três vezes rouba a foto.

Valor escrito como `'a confirmar'` aparece marcado na tela, como nas fichas
técnicas — é o lembrete do que falta preencher.

---

## A apresentação da marca nova (`nova-identidade`)

Apresentação interna para a equipe, 29 slides, sobre a identidade que entra em
vigor em janeiro de 2027. O texto se edita em `deck.js`; os layouts `ni-*` são
só dela e ficam em `telas.js`, com o visual em `estilo.css`.

- **`vetores.js` é gerado**, com os traçados tirados do
  `LESCO-ID-VISUAL-2027.pdf` de 09/12/2026. Não se edita à mão.
- **As cores são as da página 7 do manual**, declaradas no topo do `estilo.css`
  e válidas só ali. O texto com os hex do slide da paleta está em `deck.js`.
- **O filme mora em `cases-de-obra/video/institucional.mp4`.** O slide aponta
  para lá para não guardar 17 MB duas vezes. Para mandar só esta pasta a alguém,
  copie o filme junto e ajuste o `src`.
- **`revelacao.js` e `revelacao.css` são cópias** das de `cases-de-obra`. O filme
  só começa com clique, para sair com som.

---

## A live de cases (`cases-de-obra`)

Cinco obras entregues — Decathlon Tietê, Leben 225, Biotique, Residencial
Curitiba e Residencial Maringá —, na mesma estrutura da live técnica: capa,
roteiro, um capítulo por obra e um fechamento que amarra as cinco. Cada
capítulo abre com o nome, mostra a ficha, as fotos, e termina com a obra
pronta.

A diferença para `instalacao-de-estruturas` é o eixo. Lá é como se instala;
aqui é o que cada obra pedia e o que ficou.

### O template da live técnica

A capa, o sumário e a abertura de cada projeto vêm das pranchetas que o
design entregou em `COMUNICAÇÕES/03 - IDV E LOGOTIPO/ASSETS/SLIDES`, e têm
layouts próprios em `template.js`:

| Layout | Prancheta | O que é |
|---|---|---|
| `capa` | 41 | fundo sage, wireframes dos sistemas, o olho vermelho da live |
| `sumario` | 41 cópia | terracota cheio, grade de três colunas, números Ultralight |
| `abertura` | 53 | foto **ou filme** com campo sage em multiply, número, nome, local e a ficha numa pílula |

O fundo da `abertura` aceita as duas coisas. Com `src` é foto; com `video` é
filme, no mesmo lugar e com o mesmo recorte — fundo, não peça de vídeo:
entra mudo, em laço, sem controles, e quem dá play e pause é a navegação. O
`poster` não é opcional: é ele que aparece na exportação em PDF, onde nada
toca.

```js
video: 'video/leben-brise.mp4',
poster: 'img/leben/brise-video.webp'
```

A abertura da Leben usa isto. O arquivo que veio do Drive é o cache do app
do DJI — **720 × 1280, em pé**. Para encher 1920 de largura ele sobe 2,7 ×,
e isso aparece numa projeção: o arquivo do cartão do drone, em 4K, resolve
sem mudar mais nada. Do mergulho inteiro (29 s) ficaram os últimos 9, que
é o trecho em que a imagem é naturalmente deitada; no resto o drone olha o
pátio de cima, e um corte 16:9 ali deixa a laje branca ocupando o slide e
os brises escorrendo pelas bordas.

### Tríptico — três telas em pé

`triptico.js` divide o slide em painéis verticais, um filme em cada,
e é a resposta ao problema de cima pelo outro lado: em vez de cortar uma
faixa deitada do vídeo do drone e jogar fora dois terços da imagem, o
slide se divide e cada filme fica **em pé, como foi gravado**.

A conta sai bonita por acaso. Um terço de 1920 × 1080 é 640 × 1080, e a
proporção disso (0,593) é quase a do vídeo do drone, 720 × 1280 (0,563).
O arquivo entra **reduzido** a 0,889 e perde 58 px de altura no corte — ou
seja, nada. O mesmo material que fica mole como fundo deitado fica nítido
aqui.

```js
{
  layout: 'triptico',
  eyebrow: '…', title: '…',
  media: [
    { video: 'video/a.mp4', poster: 'img/a.webp', alt: '…' },
    { video: 'video/b.mp4', poster: 'img/b.webp', alt: '…' },
    { video: 'video/c.mp4', poster: 'img/c.webp', alt: '…' }
  ]
}
```

São três painéis no slide "O conjunto em escala", da Leben, mas o layout
não insiste nisso: o número de colunas vem do tamanho de `media`, e cada
painel aceita filme (`video`) ou foto (`src`). O fio de 1 px entre as telas
é o fundo escuro aparecendo — está ali para marcar que são três imagens, e
não uma panorâmica cortada. O véu e a legenda são os do layout `photo`.

As medidas do CSS são as do arquivo do designer, no palco de 1920 × 1080:
onde há um número solto, ele saiu de um `transform` ou de um `x`/`y` da
prancheta, não de um ajuste a olho.

**O desenho da capa é raster, em duas camadas.** Grade pontilhada e os quatro
wireframes são 438 linhas de vetor que não mudam de uma live para outra, e
vieram rasterizados da prancheta — mas separados:

```
img/marca/capa-grade.webp        o chão sage e a grade tracejada
img/marca/capa-wireframes.webp   os desenhos em traço, com alfa
```

O que muda (título, lista de projetos, nome e ficha de cada obra) continua no
`deck.js`.

### A prancha do painel, em vetor

O slide "Cada painel vem cotado" não usa mais o recorte do PDF da
engenharia. A prancha foi **redesenhada em SVG**, em `desenhos.js`, e entra
no slide pelo registro que o motor já consulta:

```js
media: { svg: 'painel-tipo-02', alt: '…' }
```

Três razões para redesenhar em vez de recortar:

- o recorte tinha 895 px de largura e borrava projetado;
- o texto de cota do original foi dimensionado para papel A3 — numa tela de
  live ninguém lê "50" com 6 px de altura;
- o SVG entra inline, sem `<img>`, então não há imagem para a exportação
  esperar e o desenho sai vetorial no PDF.

As medidas ficam no alto do arquivo, **em milímetros**, como no original: os
seis brises (50 e 75 alternados), os vãos entre as sete cremalheiras
(670 · 700 · 700 · 700 · 700 · 670) e a seção do perfil (525 × 40 × 25, com
350 entre os furos de fixação). Quem corrige uma cota mexe no número — as
posições são calculadas, não digitadas.

A prancha é quase quadrada (1060 × 1020) porque é quase quadrado o espaço
que o layout `detail` dá a ela: 839 × 824 de palco. Uma prancha deitada,
como a original, caberia pela largura e deixaria um quinto da altura vazio.

**A tabela de quantitativo saiu**, a pedido da revisão de 8 de dezembro de
2026. Os números continuam no executivo da engenharia.

### Os perfis na ficha

Os dois quadros pequenos da ficha da Decathlon — que ficavam com o lembrete
"desenho técnico do perfil" — agora mostram os perfis **75×25** e **50×25**.
O traço é o da própria biblioteca da Lesco, nos arquivos
`WIREFRAMES/SVG/75x25.svg` e `50x25.svg`, copiado como está: mexer nele
seria redesenhar o produto.

Na ficha, um quadro aceita as duas coisas — um arquivo, em `src`, ou um
desenho de `desenhos.js`, em `svg`:

```js
perfis: [
  { svg: 'perfil-75x25', alt: '…' },
  { svg: 'perfil-50x25', alt: '…' }
]
```

O que mudou em relação ao arquivo da biblioteca: o preto fixo virou
`currentColor`, para o desenho pegar a tinta da ficha; e cada quadro ganhou
a medida escrita, porque os dois aparecem lado a lado e o desenho sozinho
não diz qual é qual.

Um aviso para quem for usar os dois em comparação: **eles não estão na mesma
escala**. Cada arquivo da biblioteca foi desenhado para preencher o próprio
quadro, com ângulo de perspectiva próprio, então o 50×25 aparece do mesmo
tamanho do 75×25. São ícones de produto, não cortes cotados — o que
diferencia um do outro no slide é o rótulo e o número de câmaras (três
contra duas).

**O rótulo pode falar a língua do slide.** A biblioteca chama a peça de
`50x25`, mas o capítulo do Biotique escreve 25×50 em todo lugar — na linha
"Perfil" da ficha e no slide dos ambientes. É a mesma peça; um desenho
dizendo "50 × 25" ao lado de uma ficha dizendo "25×50" lê como erro na tela.
Por isso o item aceita `rotulo`, e sem ele vale o nome da biblioteca:

```js
perfis: [
  { svg: 'perfil-50x25', rotulo: '25 × 50', alt: '…' }
]
```

**A pasta `wireframe/`, a fonte nova.** Em 10 de dezembro o Matheus montou
`decks/cases-de-obra/wireframe/` com 50 peças em SVG — é ela, e não mais o
Drive, que alimenta os desenhos daqui para a frente. De lá vieram o forro
**Shield 169×25** da academia do Biotique e o **muxarabi 30×60** de Curitiba.

Nenhum desses arquivos é lido em tempo de execução. O traço é transcrito para
`desenhos.js`, para entrar inline no slide — se entrasse por `<img>`, o
`shrinkForExport()` o rasterizaria no PDF. A receita, quando chegar a próxima
peça:

1. abra o arquivo num navegador e peça `svg.getBBox()` — ele dá a posição e o
   tamanho reais da arte, que não batem com o `viewBox` (os arquivos vêm com
   folga em volta);
2. tire o `<defs>` e os `class="cls-1"`: a tinta vem do `<g>` que o
   `perfilWireframe` monta, em `currentColor`;
3. embrulhe o corpo num `translate` negativo da posição medida e registre com
   a largura e a altura do bbox.

O Biotique é o único com duas peças de naturezas diferentes na mesma ficha —
brise e forro. O forro está lá porque a obra tem, não porque a live vá falar
dele.

Isso tem uma consequência no slide "Um perfil, todos os ambientes": o card do
fitness mostra um teto que é outro produto. A frase de apoio diz **"nas
paredes"** por causa disso — sem essas duas palavras ela promete uma coisa que
a própria foto desmente. O forro em si não é assunto da live.

E um aviso para quem for conferir produto pela pasta do Drive: a do Biotique
se chama `BIOTIQUE - PORTO FERRAZ - 25x50 - OAK` e **não menciona o Shield**.
Aqui o caminho está incompleto — a informação veio do Matheus.

### O esquema de encaixe do Biotique

O quadro grande da ficha — `sistema` — aceita um arquivo em `src`. A
Decathlon usa um explodido; o Biotique usa o **esquema de encaixe da
engenharia**, convertido do PDF sem mexer na geometria:

```
img/biotique/ficha/sistema.svg
```

A conversão é PyMuPDF (`page.get_svg_image(text_as_path=True)`), e depois
três coisas mudam, só três: o preto vira `#4b534b`, a tinta da ficha; o
desenho é enquadrado no conteúdo real, não na folha A3 inteira; e o traço é
reescalado para continuar com 1 unidade de viewBox depois da redução, senão
sumiria. Os números das cotas viram paths, então o arquivo não depende de
fonte nenhuma.

O que o desenho diz é o ritmo: **25 de peça, 13 de vão, 38 de módulo**. Esse
é o único número do capítulo que não está escrito em lugar nenhum do texto.

As cotas ficam com cerca de 14 px de altura no palco de 1920 — do mesmo
tamanho do rótulo do perfil ao lado e da letra miúda da própria ficha. Não
é o caso da prancha do painel, que virou vetor redesenhado porque ocupava um
slide inteiro e as cotas vinham com 6 px; aqui o desenho é um quadro de
canto, e crescer os números só faria eles destoarem dos vizinhos.

O `width`/`height` do arquivo (1516,6 × 807,4, quatro vezes o viewBox) não é
decoração: sem medida intrínseca, o Chrome dá 300 × 150 ao SVG e a
exportação em PDF rasteriza o desenho nesse tamanho. Todo SVG que entra
por `<img>` neste deck leva as duas medidas.

### A troca entre as fotos, e um defeito que ela teve

O `slideshow` troca de duas maneiras, escolhidas por `fusao`, em segundos:
**`fusao: 0`** é corte seco, para imagens que são a mesma vista; qualquer
valor acima disso é cruzamento, para cenas diferentes. O padrão é 0,25 s.

O cruzamento começou errado e vale deixar o porquê escrito, porque é o tipo
de erro que não se vê no código. As fotos ficam empilhadas, e **opacidade
empilhada não soma**: fazendo uma ir de 1 a 0 enquanto a outra vai de 0 a 1,
no meio do caminho as duas estão em 0,5 e a cobertura é

    0,5 + 0,5 × (1 − 0,5) = 0,75

Um quarto do fundo escuro atravessa, e o olho lê isso como um piscar entre
uma foto e outra. Medido na página: 0,757 no pior instante.

A correção é nunca baixar a opacidade de quem está embaixo. Cada foto entra
por cima da anterior, que fica inteira até ser coberta e só então se apaga,
já escondida. Sobra a virada do ciclo — a primeira foto está no fundo da
pilha e não tem como aparecer por baixo de uma opaca —, resolvida com uma
cópia da primeira no topo, que é quem cruza na volta. Por isso um slideshow
de cinco fotos monta seis `<img>`: a sexta é a primeira de novo.

Conferido depois: cobertura 1,000 em 160 instantes de cada um dos dois
slides.

### O muxarabi andando, de quatro panorâmicas

O slide "E ela corre com o sol", no capítulo de Curitiba, é o mesmo layout
`slideshow` em laço curto — 1,5 s por quadro, **`fusao: 0`** —, só que ali
os quatro quadros são a MESMA vista com os painéis em posições diferentes.
O efeito é de GIF: a casa fica parada e o muxarabi anda pela fachada.

O corte é seco de propósito. Cruzar duas fotos da mesma parede borra o
painel durante a passagem, que é justamente o que o slide tem para mostrar.
Dissolve serve para cenas diferentes, como no fecho do Biotique; aqui, não.

Os quadros vêm da visita 360, não de fotos planas. O tour
`residencial-curitiba`, em `LESCO-VIEWER/dist/media/`, tem quatro
panorâmicas do pátio — `Pátio 1` a `4`, arquivos `c4`, `c5`, `c6` e `c8` —
tiradas do mesmo tripé, com o fotógrafo movendo os painéis entre uma e
outra. As três levam o mesmo aviso no hotspot: os painéis são móveis e se
realocam conforme a posição do sol.

Cada uma é equirretangular de 11904 × 5952. A vista plana sai com o `v360`
do ffmpeg, **a mesma mira nas quatro**:

```
ffmpeg -i c4.jpg -vf "v360=e:rectilinear:yaw=-10:pitch=5:h_fov=110:v_fov=61.9:w=2560:h=1440" \
  -c:v libwebp -quality 84 muxarabi-mov-1.webp
```

O que não pode falhar é o registro. Se os quadros não coincidirem pixel a
pixel, o laço treme e o tremor rouba a cena dos painéis, que é a única
coisa que deveria se mexer. Conferi por correlação em duas faixas estáticas
— a do telhado e a da grama no canto — e o deslocamento entre os quatro é
dx 0, dy 0. Como o tripé não saiu do lugar e as panorâmicas têm o mesmo
norte, uma mira só serve para todas; se um dia chegar um lote em que o
tripé andou, não dá para fazer isso.

A ordem é a do vão andando pela fachada, da direita para a esquerda, e o
laço fecha voltando ao painel inteiro. Sem `drift`: o zoom lento do motor
brigaria com o movimento dos painéis.

### O processo do Biotique, em três tempos

Três slides `half` entre a ficha e os ambientes: corte, montagem e
finalização, um filme curto em cada, em laço. Ficam ali porque a ficha
termina nos dois desenhos do perfil, e o slide seguinte abre com esse mesmo
perfil debaixo da serra — o desenho e a peça de verdade, um atrás do outro.

Os filmes são de celular e estão em pé. O motor não corta vídeo vertical:
`.frame video` é `object-fit: contain` sobre o `--ink-900`, então o filme
aparece inteiro com as tarjas escuras dos lados. Na meia-página isso dá
518 × 921 de imagem num painel de 827 — o filme fica em pé, com folga
escura, e a outra metade do slide leva a frase.

A conversão, para quando chegar o próximo lote:

```
ffmpeg -i "video/biotique/corte brise.MOV" \
  -vf "scale=720:-2" -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p \
  -profile:v high -level 4.0 -movflags +faststart -an video/biotique-corte.mp4
```

O `-an` tira o áudio, que não é usado em slide nenhum. O ffmpeg endireita
sozinho o giro do celular: a origem é 1920 × 1080 com rotação −90 nos
metadados, e a saída sai 720 × 1280 de pé. Os sete .MOV originais somam
119 MB e ficam **fora do repositório** — o `.gitignore` cobre `*.MOV`. Os
três convertidos somam 4,4 MB.

O pôster de cada filme é um quadro extraído com `-ss`, em WebP: é o que
aparece no PDF, onde nada toca.

O motor cuida do play: `engine/deck.js` dá `play()` no vídeo do slide que
entra e `pause()` nos outros, rebobinando. Na primeira visita o filme pode
demorar um instante, porque o `preload` é só `metadata` — da segunda em
diante começa na hora.

### O slideshow que anda sozinho

O slide que fecha o Biotique era uma foto só, da piscina, e nela o
revestimento quase não aparecia — o slide de fecho mostrava tudo menos o que
a Lesco fez. Agora são cinco fotos das áreas comuns, trocando a cada 3,6 s.

O layout mora em `slideshow.js` e `slideshow.css`, **sem tocar no motor**, na
mesma regra do `panorama`: carregado depois de `engine/layouts.js` e antes de
`deck.js`. Por fora ele é o layout `photo` — reaproveita `.l-photo`,
`.frame--bleed`, `.l-photo__scrim` e `.l-photo__caption`, então o véu do
rodapé e a legenda vêm de graça e ninguém percebe que mudou de layout.

**Não há `setInterval`.** Um temporizador precisaria saber quando o slide
entra e quando sai, e o motor não oferece esse gancho — ele só põe e tira
`.is-current`. Então quem conta o tempo é o CSS, e a animação só existe sob
`.is-current`. Isso resolve três coisas de uma vez: atrás dos outros 44
slides não roda nada; ao voltar ao slide a sequência recomeça na primeira
foto, que é a da fala ensaiada; e no PDF, onde ninguém é `is-current`, sai a
foto 1 parada.

Duas armadilhas que custaram tempo, anotadas para a próxima:

- **O motor já anima toda foto.** `.slide.is-current .frame img` aplica
  `imgSettle` com o atalho `animation:`, que zera tudo. O seletor daqui
  precisa ser mais forte, e as duas animações convivem: a troca, infinita, e
  o assentar, uma vez só. Duração e atraso vão no `style` de cada `<img>`,
  porque mudam por foto e inline ganha de qualquer folha.
- **Atraso negativo adianta, não atrasa.** Com `-i·tempo` a sequência roda
  de trás para diante — a segunda foto a aparecer é a última da lista. A
  conta certa é `-(n - i)·tempo`.

No `?export` o layout emite **só a primeira foto**. As outras ficariam
invisíveis atrás, mas o `shrinkForExport()` converte toda `<img>` do slide
para JPEG e elas entrariam no arquivo sem nunca aparecer.

**A exportação em PDF funciona** — ela só é lenta. São 55 imagens passando
por canvas; o `data-ready` leva de 15 a 25 segundos para aparecer. Medi
esperando até 30 s: 45 páginas, 55 imagens convertidas. Se parecer travada,
espere mais um pouco antes de procurar defeito.

### O cabeço de capítulo

Micro-texto preso no alto do slide: à esquerda o capítulo, à direita o
produto da obra. Sai do `MOTION.md` §5b e §8 — Object Sans 200, 18 px,
caixa alta, tracking `0.3em`, na cor apagada. O tracking largo é o que diz
que aquilo é textura: letras espaçadas param de formar palavra, e o olho
passa por cima em vez de ler. É tamanho de número de página, nunca um
título.

Vive em `bordas.js` e `bordas.css`, **sem tocar no motor**. O arquivo entra
depois do `deck.js` e antes do `engine/deck.js`, embrulha o `render` de cada
layout registrado e pendura o cabeço na volta. A chave é o próprio objeto do
slide, que é o que chega no `render` — não precisa de índice.

Quem fica de fora, e por quê:

- **A capa, as telas da marca e as cinco aberturas.** Na diagramação de
  catálogo a página que abre uma seção não carrega cabeço, e as aberturas
  daqui já trazem número e nome em corpo grande.
- **O fecho** (do slide "O que as cinco obras mostram" em diante). Sem isso
  a conclusão herdaria o capítulo da última obra e sairia com
  "05 · RESIDENCIAL" no alto de uma tela que fala das cinco. O corte é
  explícito no conteúdo: `fechamento: true`.
- **A ficha.** Ela já traz número, nome, perfil e cor em corpo de leitura,
  logo abaixo. O cabeço repetindo tudo isso a 18 px lê como erro de montagem.
- **A marca da direita no panorama**, só ela: esbarra na pílula "arraste
  para girar", que é instrução de uso e tem precedência.

Duas das cinco obras se chamam "Residencial". O sumário já as separa pelo
produto e deixa a cidade para a abertura e a ficha — mas no cabeço a marca
da esquerda vem sozinha, e "05 · RESIDENCIAL" não diz em qual das duas você
está. Então só nas repetidas a cidade entra junto: `04 · RESIDENCIAL ·
CURITIBA` e `05 · RESIDENCIAL · MARINGÁ`. Quem só aparece uma vez fica com o
nome limpo.

O cabeço **não é animado**, de propósito. É textura, não um elemento que
chega — e sem `data-anim` ele também não entra na contagem da cascata, então
não empurra o índice de quem de fato anima.

### Um véu só, e a tinta medida

Era cinco véus. Chapado a 0,62 no `photo`, a 0,62 no tríptico e no
panorama, a 0,69 nos cards, e um campo de marca em `multiply` cobrindo a
abertura de ponta a ponta — essa ficava quase preta. Cinco receitas, cinco
fotos com luz diferente, e a mesma obra parecendo outra conforme o slide.

Agora é um degradê só, `--veu-pe` em `identidade.css`: **sobe do pé e zera
em 46% da altura**. Daí para cima a foto é a foto. Cinco paradas em vez de
duas, porque um degradê de dois pontos deixa uma banda visível na metade do
caminho e o olho acha a emenda. A abertura tem a sua versão, `--veu-pe-marca`,
mesma curva na tinta sage da prancheta e em `multiply`: onde o degradê é
transparente, a foto fica intacta. O pé dela é um pouco mais fechado porque
a abertura põe três linhas lá embaixo.

O `photo` vem do motor. O véu dele é trocado **nesta folha**, não lá:
`identidade.css` carrega depois de `engine/layouts.css`, e o motor serve os
outros decks.

**A cor da letra do alto não muda com a foto.** Chegou a mudar: cheguei a
medir a luminância da foto atrás de cada marca e a escolher tinta clara ou
escura slide a slide. Está desfeito, por decisão do Matheus, e a razão vale
mais que a medida — o que mora no alto é cabeço e número de capítulo, e é
número de página, não informação. O slide já diz a obra em corpo grande no
pé. O cabeço fica claro e translúcido sempre, e sobre céu aberto ele é fraco
mesmo: 1,5 a 2,3 : 1 em seis slides. É de propósito.

O número do capítulo fica na terracota de sempre, que é o acento da abertura
(`MOTION.md` §6.4, uma por quadro).

### O campo que segue o cursor

Na prancheta, cada wireframe tem um campo claro com o nome do sistema,
chapado no desenho. Na capa do deck ele some do estado parado e vira
interação: **cada região de grade tracejada é uma área sensível**; o cursor
entrando ali acende o campo, que anda junto com o mouse e fica preso aos
limites da região.

O campo entra **entre as duas camadas**. É por isso que o contraste aparece
sem nada mudar de cor: o traço do wireframe continua branco, e quem muda é o
chão atrás dele. A camada de cima não recebe mouse, senão o desenho roubaria
o hover da área.

As quatro regiões estão em `ZONAS`, no `template.js`, em pixels de palco. As
três primeiras são os `clipPath` do arquivo do designer; a quarta não tem
clip e foi medida pela extensão das próprias linhas tracejadas.

No PDF a capa sai no estado parado, sem campo nenhum — no papel não há
cursor.

**Dois pesos novos.** O template usa Neue Machina Ultralight no sumário e
Ultrabold na capa; os arquivos vieram do MOTION-STATION para
`shared/fonts/`, e o `@font-face` dos dois está em `template.css`, não no
tema — são desta apresentação.

**A pílula da ficha não tem largura fixa.** Na prancheta ela tem 641 px,
medidos para "Brise · 75×25 e 50×25 · Red Cedar". Cada obra tem uma ficha de
tamanho diferente, então aqui ela se ajusta ao texto.

### A identidade de 2027, e o logo escondido

Esta apresentação está vestida com a marca nova **desde o primeiro slide**:
paleta, tipografia e o grafismo de bandas vêm de `identidade.css`, que traduz
o manual (`LESCO-ID-VISUAL-2027.pdf`) e as regras de linguagem do projeto
**MOTION-STATION** (`projetos/lesco/MOTION.md`, onde a marca ganhou
comportamento). A folha entra depois de `theme/tokens.css`; apagar aquela
linha do `<link>` devolve o deck ao tema neutro e nada mais muda.

**O logo não.** Ele é a surpresa do fim da live e só aparece nos dois últimos
slides. Até lá a marca na tela é a de sempre, servida pelo motor como em
qualquer outro deck. Três coisas que vêm junto com essa decisão:

- **O símbolo pode aparecer antes; o logotipo não.** As quatro barras sozinhas
  estão na capa e no canto de cada abertura, como o designer desenhou. O que
  fica guardado é o logotipo completo — símbolo, LESCO e ®.
- **O grafismo não entra por cima de foto.** A faixa em terracota chegou a
  assinar o pé das cinco aberturas de capítulo e saiu de lá: sobre uma fachada
  de madeira ela vira sujeira, e sobre qualquer foto de obra compete com o
  assunto. Nesta apresentação ele aparece num lugar só — a virada antes do
  filme, em tela limpa, com as guias em traço ao fundo.
- **Terracota é acento, não enfeite.** Uma por quadro (§6.4). Ela veio
  substituir o sage como `--accent`, então numeração, filetes e barra de
  progresso já a usam — isso conta como a tal "uma".
- **Tracking afrouxa conforme o corpo cai.** Manchete de seção não leva o
  mesmo tracking da capa: letras espaçadas param de formar a silhueta da
  palavra e o olho soletra. A tabela está no `identidade.css`.

### A revelação

Três slides, nesta ordem: a virada, o filme, a marca.

O filme é `out/lesco-institucional.mp4` do MOTION-STATION — 57 s, 1920 × 1080,
com trilha. Ele tem layout próprio (`revelacao.js`) por dois motivos:

1. **Toca com som e uma vez só.** Todo vídeo do motor entra mudo e em laço,
   e com razão: ilustra o que está sendo dito. Este é o número principal.
2. **Não começa sozinho.** O motor dá play em todo vídeo do slide que entra, e
   o navegador deixa, porque a essa altura já houve interação na página.
   Aqui o play fica trancado até alguém clicar no convite — numa live, o
   filme parte no momento que quem apresenta escolhe, não quando o slide
   aparece.

O slide seguinte é o mesmo quadro em que o filme termina, parado: lockup
terracota sobre o azul da página 6, mesma posição. Passar de um para o outro
não corta nada. **Se o fecho do filme mudar de cor, o `chao` do slide `marca`
muda junto** — é isso que faz a emenda existir.

No PDF o filme vira o quadro de abertura dele, que são as linhas desenhando e
não entrega a marca.

> **Antes de transmitir:** a trilha do filme é "Adore", do I;Cube, e o
> `brand.md` do MOTION-STATION marca a licença de publicação como pendente.
> Para uma live gravada ou retransmitida, confirme a licença.

### A visita 360

Três das cinco obras têm visita 360 publicada em `lesco.com.br/projetos`. O
layout `panorama` traz essas mesmas panorâmicas para dentro do slide: **arraste
com o mouse para girar, role para aproximar**. Ao soltar, a vista continua
andando e vai parando sozinha — sem isso o giro trava no pixel em que o mouse
parou, e o corte seco é o que mais denuncia que aquilo não é um vídeo.

Enquanto ninguém mexe, a vista balança devagar em torno do enquadramento
escolhido — o bastante para a audiência entender que aquilo gira, sem o slide
acabar de frente para uma parede no meio da fala. Quem arrasta assume o
controle; sair do slide e voltar devolve o enquadramento inicial.

As setas continuam passando de slide. Girar é só com o mouse, de propósito: no
meio da live, seta tem que fazer uma coisa só.

```js
{
  layout: 'panorama',
  src: 'img/maringa/pano-fachada.webp',          // equirretangular, 2:1
  poster: 'img/maringa/pano-fachada-poster.webp', // a foto plana
  ambiente: 'Fachada · Maringá, PR',
  yaw: 0,        // de onde a vista começa, em graus
  fov: 78,       // opcional: abertura horizontal
  eyebrow: 'Visita 360',
  title: 'Da calçada'
}
```

### De onde vêm as panorâmicas

Do próprio site, de `lesco.com.br/tours/<obra>/cN.webp` — os arquivos que o
visualizador de lá já serve, 4096 × 2048. Eles são **copiados para `img/`**
desta pasta em vez de carregados pela rede: num palco com Wi-Fi de evento, uma
foto de 1 MB que não chega é um slide que não acontece.

Para acrescentar outro ambiente, abra a página da obra no site, veja qual `cN`
corresponde ao ambiente na tira de miniaturas, e baixe esse arquivo:

```
lesco.com.br/tours/biotique/c5.webp              → Lounge Gourmet
lesco.com.br/tours/residencial-curitiba/c4.webp  → Pátio 1
lesco.com.br/tours/residencial-marcos-marin/c1.webp → Fachada
```

As de Maringá são a exceção: aquela obra está no Drive em resolução cheia
(11904 × 5952, da vistoria do Paraná), e vir de lá rende bem mais detalhe do
que o arquivo já processado do site. As de Biotique e Curitiba não têm
original: 4096 é o que existe.

Toda textura passa por um realce leve antes de entrar — na tela ela é ampliada
cerca de duas vezes, e o realce compensa parte do que a ampliação derrete:

```bash
ffmpeg -i c5.webp -vf "unsharp=5:5:0.9:5:5:0.0,scale=4096:2048" \
  -frames:v 1 -c:v libwebp -quality 88 -preset photo pano-lounge.webp
```

### 4096 × 2048 é teto, não escolha de gosto

**Não aumente a panorâmica achando que melhora.** O canvas 2D desenha rápido
enquanto a foto couber no caminho acelerado do navegador, e esse caminho acaba
por volta de **8,4 megapixels**. Medido nesta máquina, com o mesmo laço de
desenho do deck:

| Textura | Área | fps |
|---|---|---|
| 4096 × 2048 | 8,4 Mpx | **60** |
| 8192 × 1024 | 8,4 Mpx | **60** |
| 5120 × 1707 | 8,7 Mpx | 10 |
| 6144 × 1536 | 9,4 Mpx | 8 |
| 6144 × 3072 | 18,9 Mpx | 13 |

Repare que 8192 de largura roda liso — o que estoura é a **área**. Dava para
ter o dobro de resolução horizontal cortando a faixa vertical, mas aí sobram
±22° para cima e para baixo, e no Corredor Hub do Biotique é justamente o forro
de madeira que se quer olhar. Por isso a panorâmica inteira, a 4096.

O número de recortes por quadro não é o gargalo: 320 fatias × 8 bandas = 2560
`drawImage` por quadro, em canvas de 1920 × 1080, continua a 60 fps.

### Por que canvas, e não WebGL

A foto equirretangular é uma esfera aberta: jogada na tela como está, uma
parede vira onda. Cada quadro é redesenhado coluna por coluna em canvas 2D, com
a altura corrigida por bandas — é o que mantém reto o que é reto.

WebGL seria mais simples de escrever e aguentaria texturas bem maiores, mas em
`file://` o Chrome trata cada arquivo como origem própria e recusa usar a foto
como textura. Testado, não suposto:

```
texImage2D: The image element contains cross-origin data, and may not be loaded.
```

O slide ficaria preto justamente na máquina de quem apresenta, que abre por
duplo clique. `drawImage` não tem essa trava. O raciocínio inteiro está no
cabeçalho de `panorama.js`.

### O `yaw` é o da convenção de todo mundo

Zero é o **meio** da foto equirretangular, como no `v360` do ffmpeg. Vale a
pena escolher o enquadramento de abertura olhando, em vez de chutar: o comando
abaixo monta uma tira com seis vistas da mesma panorâmica, e daí sai o número.

```bash
for y in -150 -100 -50 0 50 100; do
  ffmpeg -y -i pano.webp -vf "v360=e:rectilinear:h_fov=86:v_fov=55:yaw=$y:pitch=-3:w=420:h=244" \
    -frames:v 1 vista-$y.jpg
done
```

O `poster` tem que sair no **mesmo** `yaw` do slide. Se os dois divergirem, a
grade e o PDF mostram um lugar e a projeção mostra outro.

### As fotos de Maringá

Naquela obra a visita foi só com câmera 360, e um slide comum precisa de foto
reta. As fotos planas de Maringá são recortes retificados das panorâmicas da
vistoria, pelo mesmo `v360` acima. Não é truque de edição: é a mesma foto, sem
a curvatura da esfera.

### Os dois produtos de Maringá

A casa tem duas peças, e é isso que o capítulo diz:

| peça | onde |
|---|---|
| Brise **100 × 35** pivotante | a fachada que gira |
| Shield **124 × 15,5** | todo o resto: fachada, paredes do pátio e forro |

**De onde vieram as medidas.** Não do caminho da pasta — ele para em
"material a confirmar". Vieram do Matheus, por escrito, em 10/12/2026. A
regra do projeto é que produto vem do caminho e nunca da foto; aqui o
caminho não diz, então a origem fica registrada no `deck.js` para ninguém
"corrigir" de volta mais tarde. A **cor** continua a confirmar, e aparece
marcada no slide de propósito.

Os dois wireframes saem da pasta `wireframe/`. O do brise é o
**`100x35_1.svg`**, não o `100x35.svg`: são dois desenhos da mesma medida
na biblioteca, e o `_1` é a versão pivotante.

**O par fechado / aberto** é a mesma receita do muxarabi de Curitiba —
`slideshow` com `fusao: 0`, corte seco de 1,5 s — com uma diferença: lá são
quatro posições de um painel correndo no trilho, aqui são dois estados de
uma peça que gira, e não há meio-termo para mostrar. Os dois PNGs vieram do
mesmo tripé; o registro foi conferido por correlação em duas regiões que não
se mexem (a parede de vidro da direita e o canto da piscina) e deu
deslocamento zero nas duas. Se tremessem um pixel, o tremor roubaria a cena.

**Os filmes** seguem a mesma conversão dos do Biotique. Ficaram de fora, e
estão na pasta: `brise abrindo por fora 2` (o fechamento, que é o de fora ao
contrário), `IMG_5436` (panorâmica do pátio, sem o brise se mexendo) e dois
reenquadramentos da câmera 360 além do que virou o slide do revestimento.

Os originais — sete `.MOV` e os PNGs de 10 MB — ficam **fora do
repositório**: além de `*.MOV`, o `.gitignore` agora cobre
`decks/*/video/**/*.png`.

### A diagramação do template (`prancheta.js` / `prancheta.css`)

O design entregou três pranchetas em `template slides diagramação.pdf`, no
palco de 1920 × 1080. Elas **não são um layout novo**: são o jeito de
diagramar os slides que a apresentação já tem. Duas são, ao pé da letra, os
dois `duo` da Decathlon; a terceira é o `cards` do Biotique.

Quatro regras saem delas:

| o quê | medida |
|---|---|
| chão | `#EFEFEF` — vale para **toda** página clara |
| cabeço | nome da obra em 79,4 / 77, Machina 21 px, `#7F7F7F` |
| símbolo | quatro barras em 1823 / 47, 35 × 38 |
| título | Machina Regular 72 px, caixa alta, **sem tracking**, entrelinha 1,2 |
| corpo | Object Sans Thin 35 px, entrelinha 1,2143 |
| foto | bloco com margem, nunca sangrada, em alturas diferentes |

Não há eyebrow na prancheta: o nome da obra aparece uma vez só, no cabeço. Era
o eyebrow que repetia o nome em corpo grande logo abaixo.

`prancheta.js` embrulha o `render` de **duo, cards, half e detail** — como o
`bordas.js` faz — e marca o nó com `data-prancheta` e `data-arranjo`. Quem
desenha é `prancheta.css`. O motor não é tocado.

Os arranjos:

| `data-arranjo` | quando | de onde |
|---|---|---|
| `a` | `duo` com duas fotos | prancheta 1 |
| `b` | `duo` com `sub` | prancheta 2 |
| `tres` | `duo` com três fotos | não há prancheta; vale a regra dela |
| `c` | `cards` | prancheta 3 |
| `foto` / `filme` | `half`, conforme a mídia | derivado da prancheta 2 |
| `prancha` | `detail` | derivado da prancheta 2 |

**O que fica de fora, e por quê.** `photo`, `panorama`, `triptico` e
`slideshow` não entram. São a outra família: a obra na tela inteira, com o
texto por cima. O template não tem nenhuma página assim, e misturar as duas
tiraria o contraste que faz a foto sangrada valer. A ficha, a capa, o sumário
e as aberturas também ficam — são pranchetas do próprio designer.

**Para mudar um bloco de lugar**, mexa no `prancheta.css`: cada arranjo é um
punhado de `left` / `top` / `width` / `height` em pixels de palco. O conteúdo
não muda de lugar, só o desenho.

### Recortar um executivo do AutoCAD em desenho de ficha

`tools/desenho-valeria.py` é a receita, feita para o executivo da porta
frontal de Curitiba:

```powershell
python -I tools/desenho-valeria.py "C:\caminho\executivo.pdf" decks/cases-de-obra/img/curitiba/ficha
```

O que ele resolve, e que vale para o próximo:

- **A página vem girada.** `page.rotation` é 270 e `get_drawings()` devolve
  coordenadas da página **não** girada. O SVG do `get_svg_image()` já sai na
  orientação de leitura — é nele que o corte é feito.
- **Está tudo numa camada só.** Elevação, planta e carimbo dividem o mesmo
  fluxo. Separar por faixa de papel é o único corte que o arquivo permite, e
  dá certo porque entre elas há mais de 20 pt de folga.
- **A caixa de um `path` não se mede parelhando números.** `H` e `V` levam UM
  número, e o pareamento cego inventa pontos fora do desenho — foi assim que a
  primeira versão perdeu metade do hachurado de um painel. O script percorre o
  `d` comando a comando.
- **Um número de cota é um `<use>` sem `x`/`y`.** Quem posiciona é a
  translação da matriz. Sem ler isso, as cotas somem.
- **A tinta vai assada no arquivo.** Os dois desenhos entram por `<img>`, e um
  `<img>` é um documento à parte: `currentColor` ali não enxerga a cor da
  ficha, resolve em preto.
- **O traço é reescalado.** O CAD entrega 2; o quadro reduz o desenho, e sem
  reescalar o traço junto a planta chega em meio pixel e some na projeção.

Na ficha, a banda verde recebe a **elevação** e o quadro do sistema recebe a
**planta**. A caixa da banda é uma fita de 5,45 : 1, do tamanho de uma fachada
de loja; onde a elevação é um bloco — uma porta, um portão — `fachadaBloco: true`
no slide troca a caixa por uma mais alta, encostada na mesma margem direita.

### Recortar uma prancha inteira em slide de desenho

`tools/prancha-pe17.py` é a segunda receita, para a prancha detalhada da
mesma obra — a que vira **slide**, e não quadro de ficha:

```powershell
python -I tools/prancha-pe17.py "C:\caminho\VALERIA_ARQ_PE17-9_P01-R17.pdf" decks/cases-de-obra/img/curitiba/executivo
```

Ela herda tudo da receita acima (a leitura comando a comando do `d`, o traço
reescalado, a tinta assada no arquivo) e resolve mais quatro coisas:

- **O corte é por retângulo, não por faixa.** Esta prancha põe quatro desenhos
  em quadrantes; uma faixa horizontal pegaria dois de uma vez.
- **A conta de caixa não enxerga `transform` de `<g>` pai.** Um glifo dentro de
  um grupo transformado é medido no lugar errado e entra numa região que não é
  a dele. Dois remédios: um `<clipPath>` no retângulo da região, que corta o
  que está visivelmente fora, e — quando a conta errada cai *dentro* da região,
  e aí o clip não resolve — encostar a borda da região no primeiro traço de
  verdade. Foi o caso do `trama`, cuja região começa em 930 porque o desenho só
  começa em 996,9 e entre 905 e 930 passam os glifos de "PORTA EM MUXARABI".
- **A pintura repetida pesa mais que a geometria.** A trama do muxarabi tem 21
  mil peças e cada uma carregava os seis atributos de pintura: dois terços do
  arquivo. `agrupar()` junta elementos **vizinhos** de mesma pintura sob um
  `<g>` — vizinhos, e não todos os de mesma pintura, porque num desenho com
  preenchimento a ordem importa e reordenar encheria a trama de massa. O
  arquivo cai de 3,7 para 2,3 MB.
  ⚠️ Cuidado com o caso da corrida curta: ela não paga o `<g>`, e aí vale a
  linha **original**. Mandar a versão sem pintura para fora de um `<g>` deixa o
  elemento no padrão do SVG, que é preenchimento preto — foi assim que a
  primeira versão pintou os dois slides de preto inteiro.
- **Três cores, não uma.** O desenho na tinta da ficha, a madeira num
  cinza-verde sem cor, e a cota na terracota. A cota é a única cor e existe
  porque a camada de cota precisa se separar da de desenho; em cinza as duas
  viram um emaranhado só.

**O que não entra no recorte**, e é decisão, não esquecimento: o carimbo, com
nome dos proprietários, endereço do lote e registros profissionais; as chamadas
de texto do CAD, ilegíveis em 6 pt reduzidas ao quadro do slide; e os produtos
de terceiros especificados pela arquitetura.

No slide, duas pranchas empilham num invólucro `.l-detail__pranchas`, que a
`prancheta.css` posiciona na mesma caixa de 800 × 820 da prancha única — mas
**sem** o painel claro atrás: com duas proporções diferentes, cada desenho
contido na sua metade deixa sobra, e um painel atrás da sobra vira retângulo
vazio na página.

### Uma visita 360 fora do slide de visita

A caixa de mídia de um `half` aceita uma panorâmica, e não só uma foto:

```js
media: {
  src:  'img/artesano/pano-fachada-poster.webp',   // a foto plana, por baixo
  pano: 'img/artesano/pano-fachada.webp',          // a equirretangular 4096
  panoLargura: 1560, panoAltura: 1520,             // o canvas, no dobro da caixa
  alt: '...'
}
```

Quem monta é a `prancheta.js`, chamando `Pano360.montarEm()` — o mesmo motor
de projeção do layout `panorama`, exposto para isto. Nada em `engine/`. A foto
plana fica por baixo: é ela que aparece enquanto a panorâmica de 4096 px
carrega, e é ela, sozinha, que vai para o PDF.

---

## Criar uma apresentação nova

1. Copie a pasta `decks/instalacao-de-estruturas/` com outro nome.
2. Apague as fotos que não servem e coloque as novas em `img/` dentro dela.
3. Reescreva o `deck.js`. O `index.html` não precisa de nenhuma alteração.
4. Acrescente o nome da pasta em `decks/decks.js`.

A página inicial se atualiza sozinha: título, subtítulo, contagem de slides e a
foto de capa são lidos do próprio `deck.js`, então não existe informação
duplicada para desencontrar.

Se o `deck.js` depender de outro arquivo da mesma pasta — uma tabela de números,
por exemplo —, troque o nome solto por um objeto no registro e diga o que vem
antes. Sem isso a página inicial quebra ao montar o card, que é a única coisa
que ela faz com o conteúdo:

```js
window.DECKS = [
  'instalacao-de-estruturas',
  { id: 'numeros-comerciais-china', antes: ['dados.js'] }
];
```

Uma apresentação pode usar as fotos de outra sem copiá-las, apontando para
`../<outra-pasta>/img/…`. É o que a de números faz: são 342 MB de original de
obra que não precisam existir duas vezes no disco.

---

## Transições

Cada layout já tem a transição que combina com ele, e qualquer slide pode
sobrescrever com `transition`.

| Nome | Efeito | Usada por padrão em |
|---|---|---|
| `curtain` | Cortina vertical, conteúdo sobe atrás | `cover`, `chapter`, `outro` |
| `mask` | Máscara lateral, foto assenta em parallax | `photo`, `detail`, `half` |
| `stagger` | Elementos revelam em cascata | slides de conteúdo |
| `push` | Deslocamento lateral com profundidade | — |
| `fade` | Dissolve simples | — |

Voltar um slide desfaz o movimento em vez de repeti-lo. Quem pediu menos
movimento no sistema operacional recebe fades curtos no lugar das animações.

---

## Estrutura

```
index.html                     página inicial, lista as apresentações
ABRIR APRESENTACOES.cmd        atalho de um clique (Windows)

engine/                        o motor — compartilhado por todas as apresentações
  deck.js                      navegação, transições, pré-carregamento
  layouts.js                   os 13 renderizadores de layout
  stage.css                    palco, cromo, grade, painel de notas
  layouts.css                  os layouts
  transitions.css              as transições

theme/                         identidade visual
  tokens.css                   cores, tipografia, espaçamento, movimento
  fonts.css                    fontes da marca
  hub.css                      estilo da página inicial

shared/
  brand/                       logos e símbolo
  fonts/                       PP Neue Machina e PP Object Sans

decks/
  decks.js                     registro das apresentações
  instalacao-de-estruturas/
    index.html                 só a moldura
    deck.js                    >>> o conteúdo fica aqui <<<
    img/                       as fotos desta apresentação
  numeros-comerciais-china/    revisão comercial, em inglês
    index.html                 a moldura, com os arquivos a mais
    deck.js                    os slides
    dados.js                   >>> os números ficam aqui <<<
    layouts-dados.js           os oito layouts de gráfico
    dados.css                  o estilo deles
    mapa-brasil.js             o desenho dos estados (gerado)
  investimentos-e-direcao/     aprovação de investimentos, para o Lucas
    index.html                 a moldura, com os arquivos a mais
    deck.js                    as 17 telas
    dados.js                   >>> os números ficam aqui, em centavos <<<
    graficos.js                os onze layouts de gráfico e decisão
    graficos.css               o estilo deles
  portfolio-de-obras/          as obras entregues, por produto
    index.html                 a moldura
    deck.js                    o montador — não tem conteúdo
    projetos.js                >>> as obras ficam aqui <<<
    obra.js                    o layout da ficha de obra
    obra.css                   o estilo dele
    img/<obra>/                as peças convertidas
    video/<obra>/              os vídeos convertidos

export/                        PDFs de revisão gerados
tools/serve.js                 servidor local, sem dependências
tools/export-pdf.js            gera o PDF de revisão
tools/mapa-brasil.js           regera o mapa a partir de um GeoJSON
editor/                        a tela do editor — a MESMA na máquina e publicada
  index.html                   a moldura
  editor.js                    tudo: lista, upload, conversão no navegador
  editor.css                   o estilo

api/                           as funções que só existem publicadas na Vercel
  capacidades.js               o que este lugar sabe fazer
  portfolio.js                 ler e gravar, com senha
  _comum.js                    senha, limites e a trava de caminho

tools/editor-portfolio.js      o servidor do editor na sua máquina
                               — o serve.js sobe este aqui no botão do card
tools/portfolio-github.js      gravar no GitHub, num commit só
tools/portfolio-midia.js       conversão de foto e vídeo, com ffmpeg
tools/portfolio-dados.js       ler e escrever projetos.js
_ds/                           design system Lesco, como referência
_source/                       material de origem (PDF, fotos brutas, arquivo original)
```

Para mudar o conteúdo, mexa em `decks/<nome>/deck.js`. Para mudar a aparência de
todas as apresentações de uma vez, mexa em `theme/tokens.css`.

---

## Sobre a paleta

Os neutros quentes conduzem: papel `#FFFFFF` e tinta `#303030`. O verde da marca
entra só como acento — numeração dos capítulos, filete antes dos rótulos, barra
de progresso, um card em destaque. As capas e aberturas de projeto, que antes
eram verdes, agora são grafite, o que deixa as fotos de obra com o protagonismo.

Trocar o acento de toda a apresentação é uma linha em `theme/tokens.css`:

```css
--accent: #96A595;
```

---

## Pré-carregamento das imagens

As fotos são os originais de obra, com vários megabytes cada. O motor mantém uma
fila com prioridade: aquece os três primeiros slides antes de começar, e a cada
navegação joga os quatro slides seguintes para o topo da fila, mais o anterior
(voltar é comum ao responder pergunta). Se mesmo assim uma foto não estiver
pronta na hora da troca, o motor espera no máximo 400 ms e segue — numa live,
atraso é pior do que um quadro imperfeito.

Na prática: dá para começar a apresentar poucos segundos depois de abrir, sem
esperar 342 MB de fotos carregarem.

---

## GitHub e Vercel

O projeto vive em `github.com/gowlarte/lesco-deck-26`, repositório **privado**,
e é publicado pela Vercel a partir da branch `main`. Todo push redeploya.

`_source/` e `export/` ficam de fora do versionamento: o primeiro é material de
origem — PDFs, manual da marca e as fotos de obra em resolução cheia —, o
segundo é saída gerada.

### A barra no fim da URL — leia antes de mexer no `vercel.json`

```json
{ "trailingSlash": true }
```

Essa linha não é enfeite. Sem ela, a Vercel redirecionava
`/decks/<pasta>/index.html` para `/decks/<pasta>`, **sem a barra no fim** — e
sem a barra o navegador resolve todo caminho relativo um nível acima. `deck.js`
virava `/decks/deck.js`, `dados.js` virava `/decks/dados.js`, os dois davam 404,
e o resultado era a live reclamando de `window.DECK` e o deck de números parado
no "Preparando a apresentação".

Local nada disso aparece: `tools/serve.js` não redireciona, e por `file://` o
problema não existe. É falha que só nasce no deploy.

Então: **não troque `trailingSlash` por `cleanUrls`.** `cleanUrls` é
justamente quem tirava a barra. Se um dia o deploy voltar a abrir em branco,
abra o console do navegador e veja se os `.js` da pasta do deck estão vindo 404
— é este bug de volta.

### Proteção

A senha de `trava.js` protege a **tela**, não o **arquivo** (ver *A senha*,
acima). Num site publicado, quem abrir
`.../decks/numeros-comerciais-china/dados.js` lê os números sem passar por ela.
Para fechar isso de verdade, a proteção tem que estar na Vercel, antes do
arquivo sair do servidor: **Password Protection** no plano Pro, com o escopo
**All Deployments** — o escopo padrão deixa o domínio de produção aberto.
