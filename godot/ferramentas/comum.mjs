// O que as ferramentas do pipeline dividem: pastas, PNG com alfa, arquivos comprimidos e o jogo aberto no Node com as cores certas.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
import { jogo } from '../../laboratorio/fenix/nodo.mjs';
export const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..'), GODOT = path.join(AQUI, '..'), GERADO = path.join(GODOT, 'gerado');
export const EXE = process.env.GODOT || 'C:/Users/Hualter/Documents/Godot_v4.6.3-stable_win64.exe (1)/Godot_v4.6.3-stable_win64_console.exe';
export const TS = 128; // lado de cada textura do jogo
export const gravar = (nome, dados) => { const p = path.join(GERADO, nome); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, dados); return dados.length; };
// Bytes crus em gzip: o Godot abre com PackedByteArray.decompress(tamanho, COMPRESSION_GZIP).
export const compacta = (nome, u8) => gravar(nome, zlib.gzipSync(Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength), { level: 6 }));
export const abre = nome => new Uint8Array(zlib.gunzipSync(fs.readFileSync(path.join(GERADO, nome))));
export const emMB = n => (n / 2 ** 20).toFixed(2) + ' MB';

const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? n >>> 1 ^ 0xedb88320 : n >>> 1; return n >>> 0; });
export function png(w, h, rgba) {
  const parte = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); let c = ~0; for (const v of b) c = c >>> 8 ^ CRC[(c ^ v) & 255]; o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(~c >>> 0, b.length + 4); return o; };
  const ihdr = Buffer.alloc(13), cru = Buffer.alloc((w * 4 + 1) * h); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(cru, y * (w * 4 + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', ihdr), parte('IDAT', zlib.deflateSync(cru)), parte('IEND', Buffer.alloc(0))]);
}

// O jogo no Node, com a cor média verdadeira de cada textura. O laboratório usa uma média aproximada, boa para retrato; aqui ela mudaria a cor dos modelos.
export async function abrirJogo() {
  const T = await jogo(), info = JSON.parse(fs.readFileSync(path.join(GERADO, 'texturas/info.json'), 'utf8')), media = T.avalia('corMedia');
  info.media.forEach((m, k) => { media[k] = m; }); return T;
}
