// O jogo inteiro rodando no Node, sem navegador nem placa de vídeo: o mesmo código montado, com um DOM de mentira.
// Serve às contas, à luta simulada e aos retratos (retrato.mjs). Não prova imagem, som nem desempenho: isso é do navegador.
//   import { jogo } from './nodo.mjs'; const T = await jogo(); T.mundo(2024); await T.perto(x, z); T.simular(60);
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..');

// Responde a qualquer pergunta sem reclamar, mas guarda o que se escreve nele: dá para ler hidden e textContent depois.
function coringa() {
  const dono = {}, eu = new Proxy(function () {}, {
    get(_, k) { if (k in dono) return dono[k]; if (k === Symbol.toPrimitive) return () => ''; if (k === Symbol.iterator) return function* () {}; if (k === 'then') return undefined; if (k === 'textContent' || k === 'innerHTML' || k === 'value') return ''; if (k === 'length' || k === 'width' || k === 'height') return 0; if (k === 'toDataURL') return () => 'data:,'; if (k === 'decode' || k === 'play') return () => Promise.resolve(); if (k === 'getContext') return t => t === '2d' ? coringa() : null; return dono[k] = coringa(); },
    set(_, k, v) { dono[k] = v; return true; }, has: () => true, apply: () => eu, construct: () => coringa(), ownKeys: () => ['prototype'],
  }); return eu;
}

const EXTRA = `
;{ // colado no fim do módulo: enxerga tudo o que é do jogo
  const cena = () => ({ add() {}, remove() {} }), R_ = coringa(); Object.assign(R_, { pec: cena(), ext: cena(), m: { pec: {} }, nomeQ: 'media', q: { dist: 7, longe: 304 }, cam: new THREE.PerspectiveCamera(74, 1.6, .07, 700), noite: 0, dia: 1, dano: 0, expAlvo: 1, nP: 0, zerar() { this.nP = 0; }, pecasDe: [], peca(M, cor, luz, o = {}) { this.nP++; if (this.anota) this.pecasDe.push({ M: M.clone(), cor: [...cor], luz: [...luz], ...o }); } }); R = R_;
  const media = P_ => { const s = [0, 0, 0]; for (let i = 0; i < 64; i++) { const { c } = P_((i % 8 + .5) / 8, ((i >> 3) + .5) / 8); c.forEach((v, k) => s[k] += v * v / 64); } return s; };
  Nucleo.TEX.forEach((k, i) => { corMedia[i] = P[k] ? media(P[k]) : [.3, .3, .3]; }); FRENTES_T = FRENTES;
  Object.assign(globalThis.T, { J, R, U, P, OP, Nucleo, Frentes, FRENTES, MOB, BICHOS, ESCULPIDOS, ITEM3D, THREE, corMedia, prepararModelo, abrirModelos, porParte, estadoVisual, visual, monta, luzEm, criarMob, ferirMob, ferir, usar, atacar, salvar, carregar, mirar, eixo, raioCaixa, olho, frente, mobs, jogador, povoar, chefe, desenharPecas, passo, mistura, suave, trava, acaso, voltas, icones, abrirFrentes, novoJogador, abrirMundo, quebrar, por, soltar, simular: (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) { U.uTempo.value += dt; simular(dt); } },
    // Mundo novo e carregado à mão: quem gera é o mesmo núcleo, sem os Workers.
    mundo(seed = 2024, { dif = 1, criativo = false, gen = 3, protege } = {}) { abrirMundo(seed, gen, protege); Object.assign(J, { id: 'nodo', dif, t: .2, dia: 1, criativo, pronto: true }); J.j = novoJogador([0, 80, 0]); J.clima = { chove: false, i: 0, n: 1, t: 1e9 }; J.estado = 'jogo'; abrirFrentes(); return J; },
    perto(x, z, raio = 5) { const cx = Math.floor(x) >> 4, cz = Math.floor(z) >> 4; for (let a = -raio; a <= raio; a++) for (let b = -raio; b <= raio; b++) if (!J.m.chunk(cx + a, cz + b)) { const c = J.g.gerar(cx + a, cz + b), ed = J.ed.get(chave(cx + a, cz + b)); if (ed) for (const [i, id] of ed) c.b[i] = id; J.m.entrar(cx + a, cz + b, c.b, c.topo); } },
    por_(o) { for (const k in o) globalThis.T[k] = o[k]; },
    avalia: x => eval(x) }); // enxerga qualquer nome do jogo: é por aqui que o exportador do Godot (godot/ferramentas) lê modelos e poses sem mexer em src/
}`;

let feito;
export function jogo() { return feito ||= monta(); }
async function monta() {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'terraveu-nodo-')), saida = path.join(pasta, 'jogo.html'); process.on('exit', () => fs.rmSync(pasta, { recursive: true, force: true }));
  execFileSync(process.execPath, [path.join(RAIZ, 'montar.cjs'), saida], { windowsHide: true }); const html = fs.readFileSync(saida, 'utf8'), pega = (abre, de = html.indexOf(abre) + abre.length) => html.slice(de, html.indexOf('</script', de));
  const seletores = new Map(), doc = coringa(), guarda = new Map();
  Object.assign(doc, { querySelector: s => { if (!seletores.has(s)) seletores.set(s, coringa()); return seletores.get(s); }, getElementById: s => doc.querySelector('#' + s), querySelectorAll: () => [], createElement: () => coringa(), addEventListener() {} });
  const G = { T: {}, coringa, FRENTES_T: null, document: doc, location: { search: '?teste', href: 'http://nodo/' }, localStorage: { getItem: k => guarda.get(k) ?? null, setItem: (k, v) => guarda.set(k, v), removeItem: k => guarda.delete(k) }, addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), Audio: class { constructor() { return coringa(); } }, Image: class {}, Worker: class { postMessage() {} terminate() {} }, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, Path2D: class { constructor() { return coringa(); } }, ResizeObserver: class { observe() {} }, IntersectionObserver: class { observe() {} } };
  for (const [k, v] of Object.entries(G)) Object.defineProperty(globalThis, k, { value: v, writable: true, configurable: true }); globalThis.window = globalThis;
  let abertos = []; for (const k of ['setInterval', 'setTimeout']) { const f = globalThis[k]; globalThis[k] = (...a) => { const t = f(...a); abertos ? abertos.push(t) : t.unref(); return t; }; } // depois de aberto, relógio do jogo não segura o processo
  const erro = console.error; console.error = () => {}; // o Render não tem WebGL aqui: o jogo avisa e segue
  const tres = pathToFileURL(path.join(RAIZ, 'vendor/three.module.min.js')).href, fonte = pega('<script id="nucleo">').replace("typeof module !== 'undefined'", 'false') + pega('<script type="module" id="fonte">').replaceAll("'three'", `'${tres}'`).replaceAll('"three"', `"${tres}"`) + EXTRA, arq = path.join(pasta, 'jogo.mjs');
  fs.writeFileSync(arq, fonte); try { await import(pathToFileURL(arq).href); } finally { console.error = erro; } await new Promise(f => setTimeout(f)); for (const t of abertos) t.unref(); abertos = null; T.seletor = doc.querySelector; T.guarda = guarda; return T;
}
