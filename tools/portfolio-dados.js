/* ---------------------------------------------------------------------------
   Ler e escrever decks/portfolio-de-obras/projetos.js.

   O arquivo é JavaScript, e não JSON, por um motivo: o deck abre por
   file://, com duplo clique, sem servidor nenhum — e por file:// o navegador
   não deixa um `fetch` ler o JSON ao lado. Um `<script>` com
   `window.PORTFOLIO = {...}` passa.

   Então o editor grava JavaScript. Para continuar legível e para o diff do
   Git mostrar só o que mudou de verdade, a gravação é determinística: a
   mesma ordem de campos, uma obra por bloco, uma peça por linha.

   LER é avaliar o arquivo num contexto isolado, com um `window` de mentira.
   É o mesmo que o navegador faz, e evita um parser de JavaScript aqui dentro
   só para recuperar um objeto literal.
   --------------------------------------------------------------------------- */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const CABECALHO = [
  '/* ===========================================================================',
  '   AS OBRAS DO PORTFÓLIO',
  '',
  '   Este é o arquivo que o editor grava. Dá para editar à mão também — é',
  '   JavaScript comum —, mas o editor evita erro de digitação e cuida da',
  '   conversão das fotos:',
  '',
  '       ABRIR EDITOR DO PORTFOLIO.cmd',
  '',
  '   A ORDEM',
  '   `produtos` é a ordem dos capítulos. `obras` é a ordem dentro deles: o',
  '   deck agrupa por produto e respeita a sequência desta lista.',
  '',
  '   O produto vazio é o "Não categorizado": o lugar de espera de quem o',
  '   caminho da pasta não posicionou. `sugestao` é o que a foto aparenta ser,',
  '   anotado na triagem — serve de atalho no editor e não posiciona nada',
  '   sozinho.',
  '',
  '   `observacao` é opcional e é a única informação do slide além das cinco',
  '   de sempre. Serve para comentar a solução aplicada naquela obra. Vazia,',
  '   nada muda: a linha simplesmente não existe no slide.',
  '',
  '   AS PEÇAS',
  '   No máximo três por obra, foto ou vídeo:',
  '',
  '     { src: "img/<obra>/01.webp", alt, w, h }',
  '     { video: "video/<obra>/03.mp4", poster: "img/<obra>/03.webp", alt, w, h }',
  '',
  '   `w` e `h` são do arquivo convertido, e não enfeite: é por eles que o',
  '   layout sabe que a peça está em pé e a mostra inteira, em vez de cortar.',
  '   Peça em pé sem eles entra cortada.',
  '',
  '   `origem` é a pasta no Drive de onde a peça saiu. Não aparece na tela —',
  '   fica nas notas do apresentador (tecla N), para achar o material depois.',
  '   ======================================================================== */',
  ''
].join('\n');

function texto(valor) {
  return JSON.stringify(String(valor == null ? '' : valor));
}

function serializarPeca(p) {
  const partes = [];
  if (p.video) {
    partes.push('video: ' + texto(p.video));
    partes.push('poster: ' + texto(p.poster || ''));
  } else {
    partes.push('src: ' + texto(p.src || ''));
  }
  partes.push('alt: ' + texto(p.alt || ''));
  if (p.focal) partes.push('focal: ' + texto(p.focal));
  if (p.w) partes.push('w: ' + Number(p.w));
  if (p.h) partes.push('h: ' + Number(p.h));
  if (p.segundos) partes.push('segundos: ' + Number(p.segundos));
  return '{ ' + partes.join(', ') + ' }';
}

function serializarObra(o) {
  const l = [];
  l.push('    {');
  l.push('      id: ' + texto(o.id) + ',');
  l.push('      nome: ' + texto(o.nome) + ',');
  l.push('      cidade: ' + texto(o.cidade || '') + ',');
  l.push('      uf: ' + texto(o.uf || '') + ',');
  l.push('      produto: ' + texto(o.produto || '') + ',');
  l.push('      perfil: ' + texto(o.perfil || '') + ',');
  l.push('      cor: ' + texto(o.cor || '') + ',');
  if (o.observacao) l.push('      observacao: ' + texto(o.observacao) + ',');
  if (o.sugestao) l.push('      sugestao: ' + texto(o.sugestao) + ',');
  if (o.nota) l.push('      nota: ' + texto(o.nota) + ',');
  l.push('      origem: ' + texto(o.origem || '') + ',');
  l.push('      pecas: [');
  (o.pecas || []).forEach((p, i, arr) => {
    l.push('        ' + serializarPeca(p) + (i < arr.length - 1 ? ',' : ''));
  });
  l.push('      ]');
  l.push('    }');
  return l.join('\n');
}

function serializar(dados) {
  const l = [];
  l.push(CABECALHO);
  l.push('window.PORTFOLIO = {');
  l.push('');
  l.push('  /* A foto da capa e o rodapé dela. */');
  l.push('  capa: ' + (dados.capa
    ? '{ src: ' + texto(dados.capa.src) + ', focal: ' + texto(dados.capa.focal || '50% 50%') +
      ', overlay: ' + texto(dados.capa.overlay || 'left') + ' }'
    : 'null') + ',');
  l.push('  rodape: ' + texto(dados.rodape || 'Lesco') + ',');
  l.push('');
  l.push('  /* O encerramento. */');
  l.push('  encerramento: {');
  l.push('    left: ' + texto((dados.encerramento || {}).left || '') + ',');
  l.push('    right: ' + texto((dados.encerramento || {}).right || '') + '');
  l.push('  },');
  l.push('');
  l.push('  /* Os capítulos, na ordem em que aparecem. */');
  l.push('  produtos: [');
  (dados.produtos || []).forEach((p, i, arr) => {
    l.push('    { id: ' + texto(p.id) + ', nome: ' + texto(p.nome) + ' }' + (i < arr.length - 1 ? ',' : ''));
  });
  l.push('  ],');
  l.push('');
  l.push('  /* As obras. */');
  l.push('  obras: [');
  (dados.obras || []).forEach((o, i, arr) => {
    l.push(serializarObra(o) + (i < arr.length - 1 ? ',' : ''));
    if (i < arr.length - 1) l.push('');
  });
  l.push('  ]');
  l.push('};');
  l.push('');
  return l.join('\n');
}

/* Avalia o texto de um projetos.js e devolve o objeto que ele define. O
   arquivo vem do disco aqui, mas pode vir do GitHub quando o editor roda
   publicado — por isso esta parte não conhece o disco. */
function avaliar(fonte, nome) {
  const janela = {};
  const contexto = vm.createContext({ window: janela });
  vm.runInContext(fonte, contexto, { filename: nome || 'projetos.js', timeout: 5000 });
  return janela.PORTFOLIO || null;
}

function ler(arquivo) {
  return avaliar(fs.readFileSync(arquivo, 'utf8'), path.basename(arquivo));
}

function gravar(arquivo, dados) {
  fs.writeFileSync(arquivo, serializar(dados), 'utf8');
}

module.exports = { ler, gravar, serializar, avaliar };
