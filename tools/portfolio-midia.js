/* ---------------------------------------------------------------------------
   Conversão de mídia do portfólio.

   O que entra: o arquivo original, onde ele estiver — a pasta da obra no
   Drive, em resolução cheia, com 8 MB de foto e meio minuto de vídeo.
   O que sai: a peça já no tamanho da apresentação, dentro de
   decks/portfolio-de-obras/.

       foto   →  img/<obra>/01.webp      WebP, 2560 px no maior lado
       vídeo  →  video/<obra>/03.mp4     H.264, 1920 px no maior lado
                 img/<obra>/03.webp      o poster, que é o que sai no PDF

   É a mesma regra das outras apresentações (ver README, "Estrutura"): o
   original fica onde está, o repositório carrega só a versão da tela.

   Depende do ffmpeg no PATH. Sem ele, nada aqui funciona — e é de propósito
   que não há segunda via: converter foto em JavaScript puro custaria uma
   dependência, e este projeto não tem nenhuma.
   --------------------------------------------------------------------------- */

const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const LARGURA_FOTO = 2560;   // maior lado da foto
const LARGURA_VIDEO = 1920;  // maior lado do vídeo
const QUALIDADE_FOTO = 82;   // 0–100 do libwebp
const CRF_VIDEO = 24;        // menor = melhor e mais pesado

const IMAGENS = ['.jpg', '.jpeg', '.jfif', '.jpe', '.png', '.webp', '.tif', '.tiff', '.bmp', '.gif', '.heic', '.heif'];
const VIDEOS = ['.mp4', '.mov', '.m4v', '.avi', '.mkv', '.webm'];

function tipoDe(arquivo) {
  const ext = path.extname(arquivo).toLowerCase();
  if (IMAGENS.includes(ext)) return 'foto';
  if (VIDEOS.includes(ext)) return 'video';
  return null;
}

/* Nome de pasta e de arquivo a partir do nome da obra: sem acento, sem
   espaço, sem maiúscula. É o mesmo id que projetos.js usa. */
function slug(texto) {
  return String(texto || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'obra';
}

function ffmpeg(args) {
  return new Promise((ok, falha) => {
    execFile('ffmpeg', args, { maxBuffer: 1 << 26 }, (erro, saida, err) => {
      if (erro) {
        const motivo = String(err || erro.message).trim().split('\n').slice(-3).join(' ');
        return falha(new Error(motivo || 'ffmpeg falhou'));
      }
      ok();
    });
  });
}

function ffprobe(args) {
  return new Promise((ok, falha) => {
    execFile('ffprobe', args, { maxBuffer: 1 << 24 }, (erro, saida, err) => {
      if (erro) return falha(new Error(String(err || erro.message).trim()));
      ok(saida.trim());
    });
  });
}

function garantePasta(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

/* Só encolhe: uma foto que já é menor que o alvo passa no tamanho que tem,
   em vez de ser esticada e ficar borrada na projeção. */
function escala(maior) {
  return "scale='if(gt(iw,ih),min(iw," + maior + "),-2)':'if(gt(iw,ih),-2,min(ih," + maior + "))'";
}

/* Uma foto. Devolve { arquivo, largura, altura, bytes }. */
async function converterFoto(origem, destino) {
  garantePasta(path.dirname(destino));
  await ffmpeg([
    '-y', '-v', 'error',
    '-i', origem,
    '-vf', escala(LARGURA_FOTO),
    '-frames:v', '1',
    '-c:v', 'libwebp', '-quality', String(QUALIDADE_FOTO), '-preset', 'photo',
    destino
  ]);
  return await medir(destino);
}

/* Um vídeo, mais o poster. Devolve { arquivo, poster, segundos, bytes }.

   O áudio fica: o deck entra mudo e em laço, e manter a faixa é o que
   permite ligar o som num ponto, durante a apresentação. 96 kb/s não pesa. */
async function converterVideo(origem, destinoVideo, destinoPoster) {
  garantePasta(path.dirname(destinoVideo));
  garantePasta(path.dirname(destinoPoster));

  await ffmpeg([
    '-y', '-v', 'error',
    '-i', origem,
    '-vf', escala(LARGURA_VIDEO),
    '-c:v', 'libx264', '-crf', String(CRF_VIDEO), '-preset', 'medium',
    '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    /* faststart: põe o índice no começo do arquivo, que é o que deixa o
       vídeo começar antes de terminar de carregar. */
    '-movflags', '+faststart',
    '-c:a', 'aac', '-b:a', '96k', '-ac', '2',
    destinoVideo
  ]);

  /* O poster sai de um segundo adiante: o primeiro quadro de vídeo de obra
     costuma ser o da câmera ainda ajustando a exposição. */
  await ffmpeg([
    '-y', '-v', 'error',
    '-ss', '1', '-i', origem,
    '-vf', escala(LARGURA_FOTO),
    '-frames:v', '1',
    '-c:v', 'libwebp', '-quality', String(QUALIDADE_FOTO), '-preset', 'photo',
    destinoPoster
  ]);

  const info = await medir(destinoVideo);
  const poster = await medir(destinoPoster);
  return Object.assign(info, { poster: destinoPoster, posterBytes: poster.bytes });
}

async function medir(arquivo) {
  const bytes = fs.statSync(arquivo).size;
  let largura = null, altura = null, segundos = null;

  try {
    const linha = await ffprobe([
      '-v', 'error',
      '-select_streams', 'v:0',
      '-show_entries', 'stream=width,height:format=duration',
      '-of', 'csv=p=0:s=x',
      arquivo
    ]);
    const partes = linha.split(/[x\n]/).map((s) => s.trim()).filter(Boolean);
    largura = Number(partes[0]) || null;
    altura = Number(partes[1]) || null;
    segundos = partes[2] ? Math.round(Number(partes[2]) * 10) / 10 : null;
  } catch (e) { /* medida é conforto, não requisito */ }

  return { arquivo, bytes, largura, altura, segundos };
}

/* Converte uma peça para a posição `indice` (1, 2 ou 3) de uma obra e
   devolve o objeto já no formato que projetos.js guarda — caminhos
   relativos à pasta da apresentação, que é como o deck os lê. */
async function importarPeca(origem, raizDeck, idObra, indice, alt) {
  const tipo = tipoDe(origem);
  if (!tipo) throw new Error('Formato não reconhecido: ' + path.extname(origem));

  const n = String(indice).padStart(2, '0');
  const relFoto = 'img/' + idObra + '/' + n + '.webp';

  if (tipo === 'foto') {
    const info = await converterFoto(origem, path.join(raizDeck, relFoto));
    return {
      peca: { src: relFoto, alt: alt || '' },
      info: Object.assign({ tipo: 'foto' }, info)
    };
  }

  const relVideo = 'video/' + idObra + '/' + n + '.mp4';
  const info = await converterVideo(
    origem,
    path.join(raizDeck, relVideo),
    path.join(raizDeck, relFoto)
  );

  return {
    peca: { video: relVideo, poster: relFoto, alt: alt || '' },
    info: Object.assign({ tipo: 'video' }, info)
  };
}

/* Apaga os arquivos de uma peça que saiu do portfólio. Silencioso de
   propósito: peça que já não existe não é erro. */
function apagarPeca(raizDeck, peca) {
  if (!peca) return;
  [peca.src, peca.video, peca.poster].filter(Boolean).forEach((rel) => {
    const alvo = path.join(raizDeck, rel);
    try { if (fs.existsSync(alvo)) fs.unlinkSync(alvo); } catch (e) { /* nada */ }
  });
}

module.exports = {
  tipoDe, slug, converterFoto, converterVideo, importarPeca, apagarPeca, medir,
  IMAGENS, VIDEOS, LARGURA_FOTO, LARGURA_VIDEO
};
