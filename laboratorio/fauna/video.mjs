// Vídeos curtos do jogo real, quadro a quadro, a 30 por segundo. Uso: node laboratorio/fauna/video.mjs <pasta> <clipe>...
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { mundo } from './mundo.mjs';
const [pasta, ...pedidos] = process.argv.slice(2), dormir = ms => new Promise(f => setTimeout(f, ms));
// [bioma, hora, segundos, preparo, a cada quadro (i)]. O jogador anda de verdade; a câmera acompanha a criatura.
const CLIPES = {
  fujao: [1, .2, 9, `const s = Math.sin(j.yaw), c = Math.cos(j.yaw); LIMPA(9, 3); const X = Math.floor(j.p[0] - s * 7), Z = Math.floor(j.p[2] - c * 7), Y = FT.chao(X, Z, Math.floor(j.p[1]) + 5); for (const [a, b] of [[-3, 1], [3, -1], [2, 2], [-2, -2]]) { const y = FT.chao(X + a, Z + b, Y + 4); if (Math.abs(y - Y) < 2) T.por(X + a, y, Z + b, B.cogu_amargo); } const m = T.criarMob('fujao', [X + .5, Y + .001, Z + .5]); Object.assign(m, { tipo: 'cogu_amargo', solta: false, chao: true, yaw: 0, alvoYaw: 0 }); ALVO = m; ALT = .35;`, `if (i > 35 && !m.solta) ANDA(2.6); if (m.solta && i > 0) { V.t = (V.t || 0) + 1; if (V.t > 40) ANDA(3.4); }`],
  cipo: [1, .2, 12, `LIMPA(9, 2); ALVO = FT.chama('cipo', 8.5); ALT = 1.1;`, `if (i > 45 && i < 110) ANDA(3.2); if (i > 270) ANDA(-3.6);`],
  escorpiao: [2, .72, 10, `LIMPA(10, 3); ALVO = FT.chama('escorpiao', 10); ALT = .7;`, `if (i > 200 && i < 215) ANDA(-3);`],
  lobo: [3, .72, 12, `LIMPA(12, 4); for (const [d, l] of [[12, -3], [13, 0], [12.5, 3]]) FT.chama('lobo', d, l); ALVO = J.mobs[1]; ALT = .7;`, `const g = J.mobs.find(o => o.golpe); if (g) ALVO = g; else if (i % 60 === 0) ALVO = J.mobs.reduce((a, o) => Math.hypot(o.p[0] - j.p[0], o.p[2] - j.p[2]) < Math.hypot(a.p[0] - j.p[0], a.p[2] - j.p[2]) ? o : a);`],
  aranha: ['gruta', .2, 11, `ALVO = FT.chama('aranha', 8); ALT = .5;`, ``],
};
const b = await mundo({ porta: +process.env.PORTA || 9601, L: 960, A: 540, dif: 0 });
try {
  await b.js(`(() => { const s = document.createElement('style'); s.textContent = 'body>*:not(#jogo){display:none!important}#jogo{filter:none!important}'; document.head.append(s); T.OP.fov = 66; T.J.dif = 0; })()`);
  for (const k of pedidos.length ? pedidos : Object.keys(CLIPES)) {
    const [bio, hora, seg, preparo, passo] = CLIPES[k], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fauna-video-'));
    await b.js(`(async () => { const { J, Nucleo: N } = T, { B } = N, S = N.SOLIDO; if ('${bio}' === 'gruta') { const g = FA_T.FA_grutas(0, 0, 500).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0], t = g.tuneis[0], n = Math.hypot(t.x - g.x, t.z - g.z); await FT.ir([Math.round(g.x + (t.x - g.x) / n * g.R * .6), g.chao + 1, Math.round(g.z + (t.z - g.z) / n * g.R * .6)]); J.j.yaw = Math.atan2(J.j.p[0] - g.x, J.j.p[2] - g.z); }
      else { await FT.ir(FT.bioma(${bio}, (x, z, c) => [[5, 0], [-5, 0], [0, 5], [0, -5], [9, 0], [-9, 0], [0, 9], [0, -9]].every(([a, d]) => Math.abs(J.g.coluna(x + a, z + d).h - c.h) < 2))); const [x, y, z] = J.j.p; let melhor = [-1e9, 0]; for (let i = 0; i < 24; i++) { const a = i * .2618; let nota = 0; for (let d = 1; d < 15; d++) for (const l of [-2, 0, 2]) { const X = x - Math.sin(a) * d + Math.cos(a) * l, Z = z - Math.cos(a) * d - Math.sin(a) * l; nota -= Math.abs(FT.chao(X, Z, Math.floor(y) + 9) - y) * 3; if (S[J.m.get(Math.floor(X), Math.floor(y + 1.2), Math.floor(Z))]) nota -= 20; } if (nota > melhor[0]) melhor = [nota, a]; } J.j.yaw = melhor[1]; }
      const j = J.j; J.t = ${hora}; J.dif = 0; J.clima.i = 0; J.estado = 'jogo'; J.tela = null; T.quadro(20); FT.limpa(); j.inv[0] = N.novo('esp_ferro'); j.sel = 0; j.vida = 20; window.V = {}; window.ALVO = null; window.ALT = .6;
      window.ANDA = v => { j.v[0] = -Math.sin(j.yaw) * v; j.v[2] = -Math.cos(j.yaw) * v; }; const LIMPA = (d, l) => { for (let q = 0; q < d + 3; q++) for (let a = -l; a <= l; a++) for (let h = -1; h < 3; h++) { const X = Math.floor(j.p[0] - Math.sin(j.yaw) * q + Math.cos(j.yaw) * a), Z = Math.floor(j.p[2] - Math.cos(j.yaw) * q - Math.sin(j.yaw) * a), Y = Math.floor(j.p[1] + .1) + h; if (N.TIPOS[J.m.get(X, Y, Z)] === 2) T.por(X, Y, Z, 0, false); } J.solto.length = 0; }; ${preparo}; T.quadro(3); })()`);
    const total = seg * 30; for (let i = 0; i < total; i++) {
      await b.js(`(() => { const { J, Nucleo: { B } } = T, j = J.j, i = ${i}, m = ALVO; if (J.mobs.length < 4) J.dif = 0; J.mobs = J.mobs.filter(o => o.t === '${k}'); j.vida = Math.max(j.vida, 9); if (J.mobs.includes(m)) { const dx = m.p[0] - j.p[0], dz = m.p[2] - j.p[2], dy = m.p[1] + ALT - j.p[1] - 1.6, ry = Math.atan2(-dx, -dz), rp = Math.atan2(dy, Math.hypot(dx, dz)); let q = ry - j.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); j.yaw += q * .16; j.pit += (Math.max(-.9, rp) - j.pit) * .16; } ${passo}; T.quadro(2, 1 / 60); })()`);
      await b.foto(path.join(tmp, String(i).padStart(4, '0') + '.jpg')); if (i % 40 === 0) await dormir(5); }
    fs.mkdirSync(pasta, { recursive: true }); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(tmp, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', path.join(pasta, k + '.mp4')], { windowsHide: true }); fs.rmSync(tmp, { recursive: true, force: true }); console.log(k + '.mp4 pronto');
  }
  console.log('erros', b.erros);
} finally { await b.fechar(); }
