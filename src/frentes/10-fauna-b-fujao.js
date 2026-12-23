/* ---------- Cogumelo fujão: o torrão que se finge de cogumelo ---------- */
// O disfarce é o próprio bloco do mundo. Quando alguém chega perto, o bloco sai e nasce a criatura, feita com as mesmas caixas no mesmo lugar.
const FA_TERRA = materia('#7a5443', 'terra', { varia: .12 }), FA_TERRA_E = materia('#523730', 'terra', { varia: .12 }), FA_TERRA_C = materia('#a57a5b', 'terra', { varia: .1 }), FA_RAIZ = materia('#d8b78c', 'casca_mar', { varia: .1 }), FA_RAIZ_E = materia('#a98560', 'casca_mar', { varia: .1 });
const FA_COGUS = { cogumelo: [9, 9, 4], cogu_pao: [5, 5, 5], cogu_amargo: [12, 12, 12] }; // caixas de cada um dos três cogumelos do bloco
const FA_POS = { cogumelo: [[7, 7.4], [11.8, 10.4], [5, 11.8]], cogu_pao: [[7.2, 7.6], [11.8, 11], [11.4, 4.4]], cogu_amargo: [[7.4, 8], [11.4, 5.4], [10.6, 11.6]] };
const FA_DEZ = Array.from({ length: 10 }, (_, i) => [Math.sin(i * VOLTA / 10) * .5, -Math.cos(i * VOLTA / 10) * .5]);
const FA_FUJAO = () => {
  const partes = {}; for (const [k, l] of Object.entries(FA_COGUS)) { let i = 0; l.forEach((n, q) => { const [x, z] = FA_POS[k][q]; partes[k + q] = FA_caixas(blocos[B[k]].malha[0].slice(i, i += n), x / 16 - .5, 0, z / 16 - .5); }); }
  const raizinha = (x, z, d) => haste([[x, -.2, z, .05, .05], [x * 1.25, -.27, z * 1.25, .04, .04], [x * 1.45 + d, -.33, z * 1.4, 0, 0]], FA_RAIZ_E, LOSANGO, [0, 0, 1]);
  return { ...partes,
    // A cara é o torrão que estava debaixo da terra: bochechas largas, olhos grandes e raízes soltas.
    torrao: [...loft('y', [[0, -.34, 0, .2, .2], [0, -.3, 0, .36, .34], [0, -.2, 0, .5, .46], [0, -.1, 0, .5, .46], [0, -.035, 0, .42, .4], [0, -.012, 0, .3, .28]], FA_DEZ, (i, k) => i > 3 ? FA_TERRA_E : (i * 3 + k) % 7 === 0 ? FA_TERRA_C : i < 1 ? FA_TERRA_E : FA_TERRA), ...raizinha(.17, .1, .02), ...raizinha(-.16, .12, -.03), ...raizinha(.02, .2, .05), ...raizinha(-.19, -.04, -.02),
      ...[[.21, -.12, -.1], [-.2, -.2, -.1], [.12, -.27, -.15]].flatMap(([x, y, z]) => bloco(x, y, z, .07, .055, .07, FA_TERRA_C, FA_TERRA_C, { b: .015 }))],
    olhos: dois(olhao(.1, 0, 0, .115, .15, [.28, .06, -1])),
    boca: loft('z', [[0, 0, .01, .05, .035], [0, 0, -.008, .06, .04], [0, 0, -.016, .03, .02]], OITAVO, OLHO),
    perna: loft('y', [[0, .05, 0, .075, .075], [0, -.05, 0, .06, .06], [0, -.15, 0, .055, .055], [0, -.19, 0, .07, .07]], OITAVO, FA_RAIZ),
    pe: [...loft('y', [[0, .06, .0, .07, .08], [0, .035, -.02, .115, .16], [0, .0, -.025, .12, .18]], OITAVO, FA_RAIZ_E), ...[-.035, .035].flatMap(x => ponta([x, .025, -.09], [x * 1.3, .008, -.145], .04, .035, FA_RAIZ, [0, 1, 0]))],
    braco: haste([[0, 0, 0, .045, .045], [.09, .01, -.01, .04, .04], [.17, .05, -.02, .03, .03], [.21, .1, -.02, 0, 0]], FA_RAIZ, LOSANGO, [0, 0, 1]),
  };
};
function FA_poseFujao(e, m, t, por) {
  FA_uv(ESCULPIDOS.fujao); const dt = FA_passou(e, t), solto = m.solta ?? true, tipo = m.tipo || 'cogu_pao', ph = e.fase, corre = suave(.3, 2.5, e.v), s = e.s; if (m.brota) e.sobe ??= 0;
  const k = FA_mola(e, 'sobe', solto ? 1 : 0, dt, solto ? 420 : 190, solto ? 17 : 22), susto = seguir(e, 'susto', m.susto > 0 ? 1 : 0, 22, dt), pula = Math.abs(Math.sin(VOLTA * ph)) * .05 * corre, folego = Math.sin(t * 2.6 + s) * .5, y = k * .52 + pula * k + e.ar * .03, vivo = trava(k);
  // Escondido, o corpo inteiro está dentro do bloco do chão e os cogumelos ficam exatamente onde o bloco os desenha.
  const lado = Math.sin(VOLTA * ph) * .12 * corre, amassa = e.pouso * .12 - trava(e.sobeV * .012, -.12, .12); por('torrao', null, 0, y - e.pouso * .05 * vivo, 0, corre * -.1 * vivo, 0, lado * vivo, [1 + amassa * vivo, 1 - amassa * vivo + folego * .012 * vivo, 1 + amassa * vivo]);
  const pisca = piscar(t, s), abre = Math.max(.02, vivo) * (1 + susto * .28 + corre * .08); por('olhos', 'torrao', 0, -.15, -.2, 0, 0, 0, [abre, abre * (susto > .3 ? 1 : pisca), abre]); por('boca', 'torrao', 0, -.255, -.205, 0, 0, 0, [1 + susto * .3, 1 + susto * 1.4 + corre * .8, 1]);
  // Os três cogumelos balançam atrasados, o do meio como um chapéu.
  FA_POS[tipo].forEach(([x0, z0], q) => { const d = Math.hypot(x0 - 8, z0 - 8) || 1, junta = q ? mistura(1, Math.min(1, 2.9 / d), vivo) : 1, x = 8 + (x0 - 8) * junta, z = 8 + (z0 - 8) * junta, a = Math.sin(VOLTA * ph - .9 - q * .5) * (.1 + q * .05) * corre * vivo, b = (-e.sobeV * .02 + (e.ar - e.pouso) * .1) * vivo * (q ? 1.4 : 1); por(tipo + q, 'torrao', x / 16 - .5, q ? -.045 * vivo : 0, z / 16 - .5, trava(b, -.35, .35) + corre * .14 * vivo * (q ? 1 : .4) + (1 - corre) * folego * .025 * vivo, 0, a, [1, 1, 1]); });
  const abana = Math.sin(VOLTA * ph * 2); for (const [l, n] of [[1, 'D'], [-1, 'E']]) {
    por('braco' + n, 'torrao', l * .22, -.17, -.02, 0, l > 0 ? 0 : Math.PI, l * ((.2 + .9 * corre + susto * 1) * vivo - .4) + abana * .35 * corre * l, Math.max(.01, vivo));
    const q = passo(ph + (l > 0 ? 0 : .5), .42, e.passada * .42), py = q.y * .13 * corre + e.ar * .1, z = q.z * corre, vira = q.chao ? 0 : -Math.sin(q.k * Math.PI) * .7 * corre, H = y - .3, L = Math.hypot(H - py - .05, z); // a perna estica do torrão ao pé
    por('perna' + n, null, l * .1, H, 0, Math.atan2(-z, H - py - .05), 0, 0, [1, Math.max(.05, L / .19), 1]); por('pe' + n, null, l * .1, Math.min(py, y - .4), z, vira, l * -.12, 0, Math.max(.05, vivo));
  }
  const fora = {}; if (vivo < .04) for (const j of ['torrao', 'olhos', 'boca', 'bracoD', 'bracoE', 'pernaD', 'pernaE', 'peD', 'peE']) fora[j] = 1; for (const c in FA_COGUS) if (c !== tipo) for (let q = 0; q < 3; q++) fora[c + q] = 1; return fora;
}
ESCULPIDOS.fujao = { malhas: FA_FUJAO, pose: FA_poseFujao, ritmo: v => 2.2 + v * .62, juntas: { torrao: 'torrao', olhos: 'olhos', boca: 'boca', ...FA_juntas(['D', 'E'], 'braco', 'perna', 'pe'), ...Object.fromEntries(Object.keys(FA_COGUS).flatMap(c => [0, 1, 2].map(q => [c + q, c + q]))) } };

const FA_ehCogu = id => id === B.cogumelo || id === B.cogu_pao || id === B.cogu_amargo;
// Um em cada sete cogumelos que nasceram com o mundo é um fujão. Os que alguém plantou nunca são: não dá para multiplicar.
const FA_ehFujao = (x, y, z) => FA_ehCogu(J.m.get(x, y, z)) && acaso(J.seed + 171 + y, x, z) < .15 && !J.ed.get(chave(x >> 4, z >> 4))?.has(x & 15 | (z & 15) << 4 | y << 8);
let FA_colhendo = false;
function FA_brotar(x, y, z) {
  const id = J.m.get(x, y, z), m = criarMob('fujao', [x + .5, y, z + .5]); Object.assign(m, { tipo: blocos[id].k, yaw: -(acaso(3, x, z) * 4 | 0) * FA_ANG, brota: true, chao: true }); m.alvoYaw = m.yaw;
  FA_colhendo = true; por(x, y, z, 0); FA_colhendo = false; estilhaco(x, y - 1, z, J.m.get(x, y - 1, z) || B.terra, 14); FA_saltar(m); return m;
}
function FA_saltar(m) { m.solta = true; m.oculto = false; m.susto = .42; m.medo = 0; m.v[1] = 3.2; m.chao = false; Som.tom(280, 980, .13, .22, 'triangle'); Som.tom(1200, 1750, .16, .14, 'sine', .1); Som.bloco(B.terra, true); }
function FA_iaFujao(m, dt, c) {
  m.tipo ??= c.cy < J.g.coluna(c.cx, c.cz).h - 2 ? 'cogumelo' : J.g.coluna(c.cx, c.cz).bio === Nucleo.BIOMA.RUBRO ? 'cogu_amargo' : 'cogu_pao'; m.oculto = !m.solta;
  if (!m.solta) { if (m.dor > 0 || c.dist < (J.j.agacha ? 1.8 : 3.2)) FA_saltar(m); m.medo = 0; m.alvoYaw = m.yaw; FA_mover(m, dt, 0, c); return true; }
  if (m.susto > 0) { m.susto -= dt; FA_olhar(m, c.dx, c.dz); FA_mover(m, dt, 0, c, { gira: 16 }); if (m.susto <= 0) m.medo = 4; return true; }
  if (c.dist < 11) m.medo = Math.max(m.medo, 1.6); if (m.medo > 0) { if (m.chao && Math.random() < dt * 9) part(m.p[0], m.p[1] + .05, m.p[2], corMedia[Nucleo.T.terra], { v: [sorte(-1, 1), sorte(.6, 1.6), sorte(-1, 1)], vida: .5, tam: .07 }); return false; }
  // Ninguém atrás: volta a se plantar, no meio de um bloco e virado como um cogumelo de verdade.
  const base = J.m.get(c.cx, c.cy - 1, c.cz); if (m.chao && SOLIDO[base] && blocos[base].tipo === 1 && !J.m.get(c.cx, c.cy, c.cz)) { m.solta = false; m.brota = false; m.p = [c.cx + .5, m.p[1], c.cz + .5]; m.v = [0, 0, 0]; m.yaw = m.alvoYaw = Math.round(m.yaw / FA_ANG) * FA_ANG; m.anda = 0; return true; }
  return false;
}
FA_criar('fujao', { n: 'Cogumelo fujão', vida: 5, l: .25, h: .85, vel: 1.9, xp: 2, voz: [900, 1500], cai: [['cogu_pao', 0, 0], ['cogu_amargo', 0, 0], ['cogumelo', 0, 0]], ia: FA_iaFujao, pecas: FA_cores('#a57a5b', '#7a5443', '#d8b78c'),
  aoMorrer: m => soltar(novo(m.tipo || 'cogu_pao', 1 + (Math.random() * 2 | 0)), [m.p[0], m.p[1] + .5, m.p[2]]) }, // cai mostra os três no diário; aqui sai só o dele
  'Parece um cogumelo como os outros, até alguém chegar perto. Aí surgem pernas e ele corre. Agachado dá para chegar bem mais perto.', 'Onde nascem os cogumelos: sombra da Campina, Bosque rubro e cavernas');
// Quem já está com a mão nele ou chega a três blocos. O bloco colhido de uma vez, antes do susto, vira item como qualquer outro.
let FA_relCogu = 0;
function FA_tickCogumelos(dt) {
  if (J.estado !== 'jogo' || !J.j) return; const j = J.j, a = J.alvo; if (a && (J.rato[0] || J.minera) && FA_ehFujao(a.x, a.y, a.z)) { FA_brotar(a.x, a.y, a.z); J.minera = null; J.alvo = null; return; }
  if ((FA_relCogu -= dt) > 0) return; FA_relCogu = .15; const r = j.agacha ? 1.8 : 3.2, [px, py, pz] = j.p.map(Math.floor);
  for (let y = py - 2; y <= py + 2; y++) for (let x = px - 3; x <= px + 3; x++) for (let z = pz - 3; z <= pz + 3; z++) if (FA_ehCogu(J.m.get(x, y, z)) && Math.hypot(x + .5 - j.p[0], y - j.p[1], z + .5 - j.p[2]) < r && FA_ehFujao(x, y, z)) return void FA_brotar(x, y, z);
}
