// Os modelos aprovados do jogo viram GLB: a malha de cada junta como ela é, um osso por junta e a pose do jogo gravada quadro a quadro.
// Nada é redesenhado: vértice, normal, UV, cor e luz saem da geometria que o jogo manda para a placa.
//   node godot/ferramentas/modelos.mjs [modelo ...]
import { abrirJogo, abre, gravar, emMB, png, TS } from './comum.mjs'; import { Glb } from './glb.mjs'; import fs from 'node:fs'; import { AQUI } from './comum.mjs';
const FICHAS = {}; for (const f of fs.readdirSync(AQUI).filter(f => /^fichas.*\.mjs$/.test(f)).sort()) Object.assign(FICHAS, (await import('./' + f)).FICHAS); // cada frente tem o seu fichas-<frente>.mjs
const T = await abrirJogo(), { THREE } = T, FPS = 30, V3 = THREE.Vector3, M4 = THREE.Matrix4, IDENT = new M4(), LUZ = [15, 0, 0], quais = process.argv.slice(2), cor = abre('texturas/cor.gz'), nrm = abre('texturas/nrm.gz'), px = TS * TS * 4;
const visor = T.avalia('RO_ROSTO'), acende = T.avalia('RO_acender'), corDaBrasa = T.avalia('FX_corDe'), ehBrasa = T.avalia('FX_ehBrasa'), fecha = T.avalia('abrirModelos');
T.avalia('FX').pinta = true; // a Fênix só se posa inteira quando quem pede é o desenho dela

// Caixa das peças soltas do jogo (luzes, linha do Véu), já arredondada pela mesma conta do shader.
const caixas = new Map(); function caixa(r) {
  if (!caixas.has(r)) { const g = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, e = new V3(), v = new V3(), w = new V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); e.copy(v).normalize(); w.fromBufferAttribute(n, i).lerp(e, r).normalize(); v.lerp(e.multiplyScalar(.5 * (1 + .12 * (1 - r))), r); p.setXYZ(i, ...v); n.setXYZ(i, ...w); } caixas.set(r, g.attributes); } return caixas.get(r);
}
// O que o jogo desenha fora das juntas neste quadro: [{ id, M, cor: [r, g, b, luz], g: geometria }].
function soltas(f, F, m, t) {
  if (!f.extras) return []; const { R } = T; fecha(); R.pecasDe.length = 0; R.anota = true; f.extras === 'robo' ? acende(m, F, IDENT, LUZ, t) : F.extra(F.M, IDENT, LUZ); R.anota = false; const l = R.pecasDe.map((p, i) => ({ id: (f.extras === 'robo' ? 'luz' : 'linha') + i, M: p.M, cor: [...p.cor, p.brilho || 0], g: caixa(p.redondo ?? .3) }));
  if (f.extras === 'robo') for (const [k, p] of Object.entries(visor.partes)) { const o = p.malhas[1]; for (let i = 0; i < (o?.count || 0); i++) l.push({ id: 'rosto_' + k, M: new M4().fromArray(o.instanceMatrix.array, i * 16), cor: [...o.geometry.attributes.iC.array.slice(i * 4, i * 4 + 4)], g: p.g.attributes }); } return l;
}

const escalaDeM = M => [0, 4, 8].map(c => Math.hypot(...M.elements.slice(c, c + 3)));
function modelo(k, f) {
  const chave = f.chave || k, pais = {}; let { F, novo, pose } = f.abre?.(T) || {};
  F ||= f.uvDoChefe ? T.avalia('CH_modelo')(chave) : T.prepararModelo(T.ESCULPIDOS[chave]); const por = F.por; F.por = (n, pai, ...a) => { pais[n] = pai; por(n, pai, ...a); };
  novo ||= () => ({ t: chave, d: T.MOB[k], p: [0, 0, 0], v: [0, 0, 0], l: .5, h: 1, yaw: 0, fase: 1.3, anda: 0, chao: true, bote: 0, espera: 0, dor: 0, medo: 0, ...f.mob?.() }); pose ||= (m, t, dt) => F.pose(T.estadoVisual(m, dt, F.ritmo), m, t, F.por, F.M);
  const ritmo = f.ritmo || F.ritmo, clipes = {}, peças = new Map(); // peças: id → geometria e cor do que não é junta
  for (const [nome, c] of Object.entries(f.clipes)) {
    // Ciclo de passo com número inteiro de quadros: a velocidade cede um pouco (menos de 2%) para o fim cair em cima do começo.
    let n = Math.round((c.ciclos ? c.ciclos / ritmo(c.v) : c.dur) * FPS), v = c.v || 0; if (c.ciclos) { let a = c.v * .8, b = c.v * 1.2; for (let i = 0; i < 50; i++) { v = (a + b) / 2; if (ritmo(v) < c.ciclos * FPS / n) a = v; else b = v; } }
    const pre = c.volta ? Math.min(FPS, n >> 2) : 0, aquece = Math.round((c.aquece ?? (c.volta ? 3 : 1)) * FPS), m = novo(), dt = 1 / FPS / 2, quadros = []; let t = 100;
    const roda = tempo => { const quer = c.passo(m, tempo, dt) || 0, vai = c.ciclos ? v : quer; m.anda = vai; m.v[0] = 0; m.v[2] = -vai; m.p[2] -= vai * dt; m.fase += (1 + vai * 1.6) * dt; t += dt; return pose(m, t, dt); };
    for (let i = 0; i < aquece * 2; i++) roda(c.volta ? 0 : -1); let fora = roda(c.volta ? 0 : -1); // golpe: assenta parado antes de começar
    let comeca; for (let q = -pre; q <= n; q++) { if (!q) comeca = t; const Ms = {}; for (const j in F.M) Ms[j] = F.M[j].clone(); for (const s of soltas(f, F, m, t)) { Ms[s.id] = s.M; if (!peças.has(s.id)) peças.set(s.id, s); } quadros[q + pre] = { M: Ms, fora: { ...fora } }; if (q < n) for (let i = 0; i < 2; i++) fora = roda(q / FPS + (i + 1) * dt); }
    clipes[nome] = { n, pre, quadros, v, volta: !!c.volta, comeca };
  }
  F.por = por;
  // Quem aparece quando: junta que nunca aparece não vai; a que às vezes some ganha um osso só para a malha, que encolhe a quase nada.
  const todos = Object.values(clipes).flatMap(c => c.quadros), some = (j, q) => peças.has(j) ? !q.M[j] : !!q.fora[j], desenhadas = [...Object.keys(F.juntas), ...peças.keys()].filter(j => todos.some(q => !some(j, q))), oscila = new Set(desenhadas.filter(j => todos.some(q => some(j, q))));
  const precisa = new Set(); for (const j of desenhadas) for (let q = j; q; q = pais[q]) precisa.add(q); const ossos = []; const poe = j => { if (ossos.includes(j)) return; if (pais[j]) poe(pais[j]); ossos.push(j); }; precisa.forEach(poe);
  const repouso = Object.values(clipes)[0].quadros[Object.values(clipes)[0].pre], ondeEstava = {}; for (const j of ossos) ondeEstava[j] = repouso.M[j] || todos.find(q => q.M[j]).M[j]; // a peça que ainda não apareceu usa o primeiro lugar dela
  // A escala do repouso vai na malha, para as normais saírem certas. Não quando a junta tem filhas e estica só num eixo: aí a conta entortaria as filhas.
  const temFilha = new Set(Object.entries(pais).filter(([j, p]) => p && ossos.includes(j)).map(([, p]) => p)), S0 = Object.fromEntries(ossos.map(j => { const e = escalaDeM(ondeEstava[j]).map(v => Math.max(v, 1e-4)); return [j, temFilha.has(j) && Math.max(...e) - Math.min(...e) > 1e-4 ? [1, 1, 1] : e]; }));

  /* ---------- malha ---------- */
  const grupos = new Map(), nomes = ['raiz', ...ossos, ...[...oscila].map(j => j + '_some')], indice = Object.fromEntries(nomes.map((n, i) => [n, i])), partesDe = {}; let raio = {};
  for (const j of desenhadas) {
    const p = peças.get(j), g = p?.g || F.partes[F.juntas[j]].g.attributes, chefe = !p && f.brasa !== undefined && ehBrasa(j), unica = p?.cor || (chefe ? corDaBrasa(j, f.brasa) : null), e = S0[j], osso = indice[oscila.has(j) ? j + '_some' : j]; partesDe[j] = g.position.count / 3; raio[j] = Math.max(...Array.from({ length: g.position.count }, (_, i) => Math.hypot(...[0, 1, 2].map(a => g.position.array[i * 3 + a] * e[a]))));
    const vira = !p && F.juntas[j].endsWith('~'); // junta de escala -1: o jogo descarta a face de fora e mostra a de dentro, e é por isso que asa e nadadeira acendem contra o sol
    for (let i = 0; i < g.position.count; i += 3) {
      const luz = unica ? unica[3] : g.iC.array[i * 4 + 3], camada = unica ? -1 : g.iT.array[i * 3], tex = camada >= 0 ? T.Nucleo.TEX[camada] : 'lisa', nome = (chefe ? 'brasa' : tex) + (luz >= .25 && !chefe ? '_luz' : ''); if (!grupos.has(nome)) grupos.set(nome, { tex: camada >= 0 ? camada : -1, p: [], n: [], uv: [], c: [], o: [], luz: 0 }); const G = grupos.get(nome);
      for (const q of vira ? [i, i + 2, i + 1] : [i, i + 1, i + 2]) { const nn = [0, 1, 2].map(a => g.normal.array[q * 3 + a] / e[a]), l = Math.hypot(...nn); G.p.push(...[0, 1, 2].map(a => g.position.array[q * 3 + a] * e[a])); G.n.push(...nn.map(v => v / l)); G.uv.push(g.uv ? g.uv.array[q * 2] : .5, g.uv ? g.uv.array[q * 2 + 1] : .5); G.c.push(...(unica ? unica.slice(0, 3) : g.iC.array.slice(q * 4, q * 4 + 3)), luz); G.o.push(osso); }
      G.luz = Math.max(G.luz, luz);
    }
  }
  const glb = new Glb(), prim = [], materiais = [];
  for (const [nome, G] of grupos) {
    const n = G.o.length, um = Float32Array.from(G.p), jo = new Uint8Array(n * 4), pe = new Float32Array(n * 4), rg = new Float32Array(n * 2), ba = new Float32Array(n * 2), cr = new Float32Array(n * 4); if (nomes.length > 256) throw new Error('mais de 256 ossos');
    G.o.forEach((o, i) => { jo[i * 4] = o; pe[i * 4] = 1; const c = G.c.slice(i * 4, i * 4 + 4); rg.set([c[0], c[1]], i * 2); ba.set([c[2], c[3]], i * 2); cr.set([c[0], c[1], c[2], 1], i * 4); });
    const mat = { name: nome, pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 1 }, extras: { textura: G.tex >= 0 ? T.Nucleo.TEX[G.tex] : null, luz: +G.luz.toFixed(3) } };
    if (G.tex >= 0) { const nt = T.Nucleo.TEX[G.tex], c = cor.subarray(G.tex * px, (G.tex + 1) * px), q = nrm.subarray(G.tex * px, (G.tex + 1) * px), orm = new Uint8Array(px); for (let i = 0; i < px; i += 4) orm.set([q[i + 3], 255 - q[i + 2], 0, 255], i); mat.pbrMetallicRoughness.baseColorTexture = { index: glb.textura(nt, png(TS, TS, c)) }; mat.pbrMetallicRoughness.metallicRoughnessTexture = { index: glb.textura(nt + '_orm', png(TS, TS, orm)) }; } // vermelho: luz própria; verde: 1 - brilho
    if (G.luz >= .25) { const s = [0, 1, 2].map(e => { let t = 0; for (let i = e; i < G.c.length; i += 4) t += G.c[i]; return Math.min(1, t / n * Math.min(1.5, G.luz)); }); mat.emissiveFactor = s; }
    glb.j.materials.push(mat); materiais.push({ nome, textura: mat.extras.textura, triangulos: n / 3, luz: mat.extras.luz });
    prim.push({ attributes: { POSITION: glb.dado(um, 'VEC3', { limites: true, target: 34962 }), NORMAL: glb.dado(Float32Array.from(G.n), 'VEC3', { target: 34962 }), TEXCOORD_0: glb.dado(Float32Array.from(G.uv), 'VEC2', { target: 34962 }), TEXCOORD_1: glb.dado(new Float32Array(n * 2), 'VEC2', { target: 34962 }), TEXCOORD_2: glb.dado(rg, 'VEC2', { target: 34962 }), TEXCOORD_3: glb.dado(ba, 'VEC2', { target: 34962 }), COLOR_0: glb.dado(cr, 'VEC4', { target: 34962 }), JOINTS_0: glb.dado(jo, 'VEC4', { target: 34962 }), WEIGHTS_0: glb.dado(pe, 'VEC4', { target: 34962 }) }, material: glb.j.materials.length - 1, mode: 4 });
  }

  /* ---------- ossos e animação ---------- */
  const inv = new M4(), L = new M4(), dir = Object.fromEntries(ossos.map(j => [j, new M4().makeScale(...S0[j].map(e => 1 / e))])), P = new V3(), Q = new THREE.Quaternion(), S = new V3(), paiDe = j => pais[j] || null;
  // Matrizes de um quadro → posição, giro e escala de cada osso, no espaço do pai. A do pai já desconta a escala que foi para a malha dele.
  const locais = q => { const G = {}, r = {}; for (const j of ossos) { G[j] = new M4().multiplyMatrices(q.M[j] || ondeEstava[j], dir[j]); L.copy(G[j]); if (paiDe(j)) L.premultiply(inv.copy(G[paiDe(j)]).invert()); L.decompose(P, Q, S); r[j] = [...P, ...Q, ...S]; } for (const j of oscila) { const e = some(j, q) ? 1e-4 : 1; r[j + '_some'] = [0, 0, 0, 0, 0, 0, 1, e, e, e]; } return { r, G }; };
  const meio = (a, b, w) => { const o = {}, q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(); for (const j in a) { q1.fromArray(a[j], 3).slerp(q2.fromArray(b[j], 3), w); o[j] = a[j].map((v, i) => i > 2 && i < 7 ? 0 : j.endsWith('_some') ? v : v + (b[j][i] - v) * w); o[j].splice(3, 4, ...q1); } return o; };
  const inicio = locais(repouso).r, erro = {}, anim = {}; let pior = 0;
  for (const [nome, c] of Object.entries(clipes)) {
    const l = c.quadros.map(locais); let e = 0; const A = new M4(), B = new M4(), gl = {};
    for (const { r, G } of l) for (const j of ossos) { A.compose(P.fromArray(r[j], 0), Q.fromArray(r[j], 3), S.fromArray(r[j], 7)); gl[j] = paiDe(j) ? new M4().multiplyMatrices(gl[paiDe(j)], A) : A.clone(); if (partesDe[j]) { const d = gl[j].elements.map((v, i) => v - G[j].elements[i]); e = Math.max(e, Math.hypot(d[12], d[13], d[14]) + raio[j] * Math.max(...[0, 4, 8].map(i => Math.hypot(d[i], d[i + 1], d[i + 2])))); } }
    erro[nome] = e; pior = Math.max(pior, e); const f_ = []; for (let i = 0; i <= c.n; i++) { const w = c.pre ? Math.max(0, i - (c.n - c.pre)) / c.pre : 0; f_.push(w ? meio(l[i + c.pre].r, l[i + c.pre - c.n].r, w) : l[i + c.pre].r); }
    for (const j in f_[0]) for (let i = 1; i < f_.length; i++) if ([3, 4, 5, 6].reduce((s, q) => s + f_[i][j][q] * f_[i - 1][j][q], 0) < 0) for (let q = 3; q < 7; q++) f_[i][j][q] *= -1; anim[nome] = f_;
  }
  const nos = nomes.map(n => { const r = inicio[n]; return glb.no({ name: n, ...(r && { translation: r.slice(0, 3), rotation: r.slice(3, 7), scale: r.slice(7) }) }); });
  for (const n of nomes.slice(1)) { const pai = n.endsWith('_some') ? n.slice(0, -5) : paiDe(n) || 'raiz', o = glb.j.nodes[nos[indice[pai]]]; (o.children ||= []).push(nos[indice[n]]); }
  glb.j.skins.push({ name: k, joints: nos, skeleton: nos[0] }); glb.j.meshes.push({ name: k, primitives: prim }); glb.j.scenes[0].nodes.push(glb.no({ name: k, children: [nos[0], glb.no({ name: 'corpo_de_' + k, mesh: 0, skin: 0 })] }));
  // Trilha só para o que se mexe em algum clipe; quem se mexe num ganha trilha em todos, para a troca de clipe não deixar resto.
  const CANAL = [['translation', 0, 3, 'VEC3'], ['rotation', 3, 7, 'VEC4'], ['scale', 7, 10, 'VEC3']], mexe = {}; for (const n of nomes.slice(1)) mexe[n] = CANAL.map(([, a, b]) => Object.values(anim).some(f_ => f_.some(q => { for (let i = a; i < b; i++) if (Math.abs(q[n][i] - inicio[n][i]) > 1e-5) return true; return false; })));
  const tempos = {}; for (const [nome, f_] of Object.entries(anim)) {
    const a = { name: nome, channels: [], samplers: [] }, input = tempos[f_.length] ??= glb.dado(Float32Array.from(f_, (_, i) => i / FPS), 'SCALAR', { limites: true });
    for (const n of nomes.slice(1)) CANAL.forEach(([path, x, y, tipo], ci) => { if (!mexe[n][ci]) return; const d = new Float32Array(f_.length * (y - x)); f_.forEach((q, i) => d.set(q[n].slice(x, y), i * (y - x))); a.samplers.push({ input, output: glb.dado(d, tipo), interpolation: n.endsWith('_some') ? 'STEP' : 'LINEAR' }); a.channels.push({ sampler: a.samplers.length - 1, target: { node: nos[indice[n]], path } }); }); glb.j.animations.push(a);
  }
  /* ---------- manifesto e gabarito ---------- */
  const b = [[9, 9, 9], [-9, -9, -9]]; for (const j of desenhadas) if (!some(j, repouso)) { const g = (peças.get(j)?.g || F.partes[F.juntas[j]].g.attributes).position, v = new V3(); for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i).applyMatrix4(ondeEstava[j]); [v.x, v.y, v.z].forEach((q, e) => { b[0][e] = Math.min(b[0][e], q); b[1][e] = Math.max(b[1][e], q); }); } }
  const r3 = l => l.map(v => +v.toFixed(5)), bytes = glb.bytes(), tris = Object.values(partesDe).reduce((a, v) => a + v, 0);
  const man = { modelo: k, nome: f.nome, fonte: f.fonte, frente: '-z', chao: 'y = 0', altura: f.altura, caixa: b.map(r3), triangulos: tris, ossos: nomes.length, quadrosPorSegundo: FPS, erroMaximoMm: +(pior * 1000).toFixed(4), materiais,
    juntas: nomes.slice(1).map(n => ({ nome: n, pai: glb.j.nodes.findIndex(o => o.children?.includes(nos[indice[n]])) >= 0 ? n.endsWith('_some') ? n.slice(0, -5) : paiDe(n) || 'raiz' : null, pivo: r3(new V3().setFromMatrixPosition(ondeEstava[n.replace(/_some$/, '')]).toArray()), triangulos: partesDe[n.replace(/_some$/, '')] || 0 })), escondidas: Object.keys(F.juntas).filter(j => !desenhadas.includes(j)),
    clipes: Object.entries(clipes).map(([nome, c]) => ({ nome, segundos: +(c.n / FPS).toFixed(4), volta: c.volta, velocidade: +c.v.toFixed(4), relogio: +c.comeca.toFixed(5), emendaSegundos: +(c.pre / FPS).toFixed(3), erroMm: +(erro[nome] * 1000).toFixed(4) })), ...(f.brasa !== undefined && { brasa: { calor: f.brasa, nota: 'no jogo a cor muda com o calor; aqui ela é fixa' } }) };
  // Onde cada junta tem de estar em cinco instantes de cada clipe: o teste do Godot confere contra isto.
  const prova = Object.fromEntries(Object.entries(anim).map(([nome, f_]) => { const G = i => { const g = {}; for (const j of ossos) { const A = new M4().compose(P.fromArray(f_[i][j], 0), Q.fromArray(f_[i][j], 3), S.fromArray(f_[i][j], 7)); g[j] = paiDe(j) ? A.premultiply(g[paiDe(j)]) : A; } return Object.fromEntries(Object.entries(g).filter(([j]) => partesDe[j]).map(([j, M]) => [j, r3(M.elements.filter((_, e) => e % 4 < 3))])); }; return [nome, [0, .2, .45, .7, 1].map(x => Math.round(x * (f_.length - 1))).map(i => ({ t: i / FPS, juntas: G(i) }))]; }));
  gravar(`modelos/${k}.glb`, bytes); gravar(`modelos/${k}.json`, JSON.stringify(man, null, 1)); gravar(`provas/${k}.json`, JSON.stringify(prova));
  console.log(`${k.padEnd(9)} ${emMB(bytes.length)}  ${tris} triângulos  ${nomes.length} ossos  ${materiais.length} materiais  clipes: ${man.clipes.map(c => `${c.nome} ${c.segundos}s`).join(', ')}  erro máximo ${man.erroMaximoMm} mm`);
}
for (const [k, f] of Object.entries(FICHAS)) if (!quais.length || quais.includes(k)) modelo(k, f);
process.exit(0);
