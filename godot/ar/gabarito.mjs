// Gabarito de provas/ar_conta.gd: o jogo no Node diz o céu de cada hora, o ar dos biomas, a tempestade e o caminho das partículas.     node godot/ar/gabarito.mjs
import { abrirJogo, gravar } from '../ferramentas/comum.mjs'; const T = await abrirJogo(), a = x => T.avalia(x), { J, R, U } = T, v = x => x?.toArray ? x.toArray() : x, le = () => Object.fromEntries(['uSol', 'uLuz', 'uZen', 'uHor', 'uAmb', 'uPor', 'uSolCor', 'uLuzCor', 'uNoite', 'uNev', 'uBruma', 'uFecha', 'uCob', 'uCorT'].map(k => [k, v(U[k].value)])), r = {};
const ceu = (t, longe = 304) => { a('Render').prototype.ceu.call(Object.assign(R, { malhaLonge: 1, lon: { visible: true }, q: { ...R.q, longe } }), t, 7); U.uFecha.value = U.uCob.value = 0; U.uCorT.value.set(0, 0, 0); };
r.ceu = [0, .02, .1, .25, .47, .5, .53, .6, .75, .97].map(t => { ceu(t); return { t, u: le() }; });
// Partículas: as mesmas, com o mesmo passo, num chão de pedra em y = 10.
J.part = []; J.livre = false; const som = J.m; J.m = { get: (x, y, z) => y < 10 ? a('B').pedra : 0 };
a('part')(0.5, 12, .5, [1, .5, .2], { v: [1, 2, -.5], vida: 1.5, tam: .1 }); a('part')(3.5, 11, .5, [1, 1, 1], { v: [0, .4, 0], vida: 3, g: 0, brilho: 1 }); a('part')(5.5, 10.2, .5, [1, 1, 1], {}); r.part = [];
for (let i = 0; i < 80; i++) { a('particulas')(.02); if (i % 8 === 7) r.part.push(J.part.map(p => [...p.p, ...p.v, p.t])); } J.m = som;
r.media = a('corMedia').slice(0, 5); r.qual = Object.fromEntries(Object.entries(a('QUAL')).map(([k, q]) => [k, { ...q, nuvens: q.nuv, raios: q.vel }]));
// Tempestade: a mesma conta de criarTempo, pelos números que ela deixa no ar. Seis segundos em passos de 0,1.
let relogio = 0; performance.now = () => relogio; Math.random = () => .9999; J.g = { coluna: () => ({ h: 40, bio: 0 }) }; J.m = null; J.j = null; R.ext = { add() {} }; R.r = { domElement: { height: 540 } }; U.uCeuCam.value = .8; J.criativo = true; J.estado = 'jogo'; r.tempo = [];
for (const [tipo, n, i, hora] of [['chuva', 1, 1, .2], ['chuva', 2, .7, .2], ['neve', 3, 1, .1], ['areia', 3, .5, .3], ['areia', 2, 1, .75]]) { J.clima = { i, n, tipo, chove: true, t: 1e9 }; const passo = a('criarTempo')(); for (let k = 0; k < 60; k++) { relogio += 100; ceu(hora); passo(); } r.tempo.push({ tipo, n, i, hora, u: le() }); }
gravar('provas/ar/conta.json', JSON.stringify(r)); console.log('gabarito:', r.ceu.length, 'horas,', r.part.length, 'instantes de partícula,', r.tempo.length, 'tempestades'); process.exit(0);
