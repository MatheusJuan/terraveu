// Luta da Fênix no Node: leva o jogador à cratera, acorda a ave e joga com o bot. Usada por teste-fenix.mjs; sozinha, imprime uma luta.
//   node laboratorio/fenix/luta.mjs [arma] [dificuldade] [semente do acaso]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { jogo } from './nodo.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
export async function arena({ seed = 2024, dif = 1, arma = 'esp_ferro', acaso = 1, veste = [], protege, gen, qual = 0, criativo = false } = {}) {
  const T = await jogo(); if (!T.botFenix) new Function('T', fs.readFileSync(path.join(AQUI, 'bot.js'), 'utf8'))(T); let s = acaso * 7919 + 1; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; // luta repetível
  T.mundo(seed, { dif, criativo, protege, gen }); const { J, Nucleo: N } = T, l = T.FX_FR.craterasPerto(T.FX_contexto(), 0, 0, 6).filter(c => c.tem)[qual]; T.perto(l.x, l.z, 5); Object.assign(J.j, { inv0: 0 }); J.j.inv[0] = arma === 'multi' ? N.novo('multi') : N.novo(arma, 1); veste.forEach((k, i) => { J.j.veste[i] = k && N.novo(k, 1); });
  T.lugar = l; T.poe = (a, r, dy = .02) => { const x = l.x + .5 + Math.cos(l.giro + a) * r, z = l.z + .5 + Math.sin(l.giro + a) * r, L = T.FX_lugar([l.x + .5, l.y, l.z + .5]); J.j.p = [x, T.FX_chao(L, x, z) + dy, z]; J.j.v = [0, 0, 0]; J.j.pico = J.j.p[1]; };
  T.poe(T.FX_FR.RAMPA, 14); T.simular(40); return T;
}
export const acordar = T => { T.poe(0, 5.3); for (let i = 0; i < 120 && !T.CH.m; i++) T.simular(1); return T.CH.m; };
// Joga até o fim. cada(m, t): espia a luta a cada quadro. Devolve tempo, golpes levados e o que aconteceu.
export function lutar(T, { max = 300, cada, imortal = false } = {}) {
  const { J } = T, r = { t: 0, levou: 0, golpes: {}, mortes: 0, lava: 0, aberto: 0, acertos: 0 }; let vida = J.j.vida, est = ''; while (r.t < max && T.CH.m && J.estado === 'jogo') { const m = T.CH.m, v = m.vida; T.botFenix(1 / 60); T.simular(1); r.t += 1 / 60; if (J.j.vida < vida - .01) { r.levou += vida - J.j.vida; r.golpes[est] = +((r.golpes[est] || 0) + vida - J.j.vida).toFixed(1); } if (imortal) J.j.vida = 20; vida = J.j.vida; est = m.ch?.estado; if (m.ch?.aberto) r.aberto += 1 / 60; if (m.vida < v) r.acertos++; if (T.Nucleo.LAVA[J.m.get(Math.floor(J.j.p[0]), Math.floor(J.j.p[1] + .2), Math.floor(J.j.p[2]))]) r.lava += 1 / 60; cada?.(m, r.t); }
  r.fim = J.estado === 'morto' ? 'morreu' : T.CH.m ? 'tempo' : 'venceu'; r.vida = +J.j.vida.toFixed(1); for (const k of ['t', 'levou', 'lava', 'aberto']) r[k] = +r[k].toFixed(1); return r;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [arma = 'esp_ferro', dif = '1', acaso = '1'] = process.argv.slice(2), T = await arena({ arma, dif: +dif, acaso: +acaso }), m = acordar(T); let e = ''; const linha = []; console.log(JSON.stringify(lutar(T, { cada: (m, t) => { if (m.ch.estado !== e) { e = m.ch.estado; linha.push(`${t.toFixed(1)} ${e} ${m.vida.toFixed(0)}/${T.J.j.vida.toFixed(0)}`); } } }))); console.log(linha.join(' | ')); void m;
}
