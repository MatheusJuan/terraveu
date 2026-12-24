// Teste do núcleo: node teste.cjs
const assert = require('node:assert/strict');
const N = require('./src/nucleo.js');
const { B, H, itens, receitas, FUSAO, QUEIMA } = N;
const ok = (nome, f) => { const t = performance.now(); f(); console.log('ok', nome, (performance.now() - t).toFixed(0) + 'ms'); };

ok('chunk igual em qualquer ordem', () => {
  const a = N.gerador(77), b = N.gerador(77), lista = [[0, 0], [1, 0], [-3, 5], [4, -4]];
  const ra = lista.map(c => a.gerar(...c).b), rb = [...lista].reverse().map(c => b.gerar(...c).b).reverse();
  ra.forEach((x, i) => assert.deepEqual(x, rb[i]));
});

ok('objetos com frente: números antigos intactos, direção e item original', () => {
  // Os mundos salvos guardam o número do bloco: a lista da 1.43.0 não pode mudar de ordem.
  const marca = l => require('node:crypto').createHash('sha1').update(l.join()).digest('hex').slice(0, 12), Ob = require('./src/objetos.js');
  assert.deepEqual([marca(N.blocos.slice(0, 170).map(b => b.k)), marca(N.TEX.slice(0, 121))], ['7278815a4b4a', '095de9cea498']); assert.ok(N.TEX.length <= 256);
  const de = id => { const b = N.blocos[id]; return [b.drop, b.dureza, b.ferr, b.nivel, b.op, b.opac, b.solido, String(b.luz), N.OP[id], N.LUZ1?.[id]]; };
  for (const [k, fim] of [['bancada', ''], ['fornalha', ''], ['fornalha', '_on'], ['bau', ''], ['bau', '_ab'], ['lanterna_abobora', '']]) for (let d = 0; d < 4; d++) {
    const id = B[Ob.nome(k, d, fim)], b = N.blocos[id]; assert.deepEqual(b.vira, { k, d }); assert.deepEqual(de(id), de(B[k + fim])); assert.equal(b.drop, k); assert.ok(d === Ob.PADRAO && !fim || !itens[b.k]);
    assert.ok(b.caixas.every(c => [0, 1, 2].every(e => c[e] >= 0 && c[e + 3] <= 16 && c[e] < c[e + 3])), b.k + ' cabe no bloco');
  }
  assert.equal(Ob.nome('bau', Ob.PADRAO), 'bau');
  // O rosto só aparece na face para onde a lanterna olha.
  for (let d = 0; d < 4; d++) {
    const m = new N.Mundo(), b = new Uint8Array(256 * H); b[8 | 8 << 4 | 5 << 8] = B[Ob.nome('lanterna_abobora', d)];
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) m.entrar(x, z, x || z ? new Uint8Array(256 * H) : b, 6);
    const { p, d: q, n } = N.malhar(m.recorte(m.chunk(0, 0))).sol, area = {};
    for (let i = 0; i < n; i += 4) if (q[i * 4] === N.T.abobora_cara) { const v = e => [0, 1, 2].map(a => p[(i + e) * 3 + a] - p[i * 3 + a]), [A, C] = [v(1), v(3)], f = q[i * 4 + 1] & 7; area[f] = (area[f] || 0) + Math.hypot(...A) * Math.hypot(...C); }
    const grandes = Object.keys(area).filter(f => area[f] > .01); assert.deepEqual(grandes, [String([0, 1, 4, 5][d])]);
  }
});

ok('texturas: cada nome é usado uma vez só', () => {
  // Nome repetido faz a pintura de quem vem depois cobrir a de quem veio antes (o arenito do bloco cobriu a pele do Sandworm na 1.61.0).
  assert.deepEqual(N.TEX.filter((t, i) => N.TEX.indexOf(t) !== i), []);
});
ok('números de bloco: os 256 primeiros são para sempre, e passar deles não muda os mundos salvos', () => {
  // Falhou aqui? Um bloco novo entrou antes dos que já estão em mundos salvos. Ele precisa vir por uma frente com `lote` (src/frentes/LEIA.md).
  const nomes = l => require('node:crypto').createHash('sha1').update(l.map(b => b.k).join()).digest('hex').slice(0, 12), PUBLICADOS = 'e2e3483f2bd6'; assert.equal(nomes(N.blocos.slice(0, 256)), PUBLICADOS);
  // Como a 1.55 e todas as anteriores gravavam: é a referência byte a byte.
  const antigo = J_ed => { const ed = {}; for (const [k, m] of J_ed) { const u = new Uint8Array(m.size * 3); let i = 0; for (const [q, id] of m) { u[i++] = q & 255; u[i++] = q >> 8; u[i++] = id; } ed[k] = N.b64(u); } return { ed }; };
  const r = N.sorteio(9), mundo = teto => new Map(Array.from({ length: 12 }, (_, i) => [N.chave(i - 6, 3 - i), new Map(Array.from({ length: i * 900 }, () => [r() * 256 * H | 0, r() * teto | 0]))])), igual = (a, b) => assert.deepEqual([...a].map(([k, m]) => [k, [...m].sort((x, y) => x[0] - y[0])]), [...b].map(([k, m]) => [k, [...m].sort((x, y) => x[0] - y[0])]));
  const velho = mundo(256), g = N.guardarEd(velho); assert.equal(JSON.stringify(g), JSON.stringify(antigo(velho))); assert.ok(!('edAlto' in g)); igual(N.abrirEd(JSON.parse(JSON.stringify(g))), velho); assert.equal(JSON.stringify(N.guardarEd(N.abrirEd(g))), JSON.stringify(g));
  const largo = mundo(65536); largo.set(N.chave(50, 50), new Map([[7, 256], [8, 65535]])); const l = JSON.parse(JSON.stringify(N.guardarEd(largo))); igual(N.abrirEd(l), largo); assert.equal(l.ed[N.chave(50, 50)], ''); // chunk só com bloco novo continua contando como construído
  // Um jogo com 60 blocos a mais, de duas frentes que chegam fora de ordem.
  const FR = require('./src/frentes.js'), cam = require.resolve('./src/nucleo.js'), cache = require.cache[cam], extra = (nome, lote, n) => ({ nome, lote, blocos: ({ bloco }) => { for (let i = 0; i < n; i++) bloco(nome + i, 'Teste', 'rocha', { luz: [0, 12] }); } }), ult = Math.max(0, ...FR.map(f => f.lote || 0)), novas = [extra('aa_depois', ult + 2, 20), extra('zz_antes', ult + 1, 40)];
  FR.unshift(...novas); delete require.cache[cam]; let G; try { G = require('./src/nucleo.js'); } finally { FR.splice(0, 2); require.cache[cam] = cache; }
  assert.equal(nomes(G.blocos.slice(0, 256)), PUBLICADOS); assert.deepEqual([G.B.zz_antes0, G.B.zz_antes39, G.B.aa_depois0, G.blocos.length], [N.blocos.length, N.blocos.length + 39, N.blocos.length + 40, N.blocos.length + 60]);
  const a = N.gerador(77).gerar(2, -3), b = G.gerador(77).gerar(2, -3); assert.ok(b.b instanceof Uint16Array && a.b.every((v, i) => v === b.b[i]) && a.topo === b.topo);
  const m = new G.Mundo(), gg = G.gerador(77); for (let x = 1; x <= 3; x++) for (let z = -4; z <= -2; z++) { const c = gg.gerar(x, z); m.entrar(x, z, c.b, c.topo); }
  const alto = G.B.aa_depois19, y = b.topo + 4, c = m.chunk(2, -3), faces = () => G.malhar(m.recorte(c)).sol.n, antes = faces(); assert.ok(alto > 255 && m.mudar(40, y, -40, alto)); assert.equal(m.get(40, y, -40), alto); assert.equal(m.luz(41, y, -40, 2), 11);
  assert.ok(G.SOLIDO[alto] && G.OP[alto] && m.recorte(c).b.includes(alto)); assert.equal(faces() - antes, 24); // solto no ar: seis faces
  m.mudar(40, y, -40, 0); assert.equal(m.luz(41, y, -40, 2), 0);
});

ok('cada frente respeita o que já estava construído quando ela chegou, e só isso', () => {
  const visto = [], outra = [], q = { nome: 'q', gerar: c => { outra.push(c.livre(c.x0 + 8, c.z0 + 8, 0)); return 0; } }, f = { nome: 'f', gerar: c => { visto.push([c.cx, c.livre(c.x0 + 8, c.z0 + 8, 0), c.livre(c.x0 + 8, c.z0 + 8, 16)]); return 0; } }, F = require('./src/frentes.js'); F.push(f, q);
  try { const g = N.gerador(5, 3, { f: [N.chave(2, 0)], q: [N.chave(4, 0)] }); for (let cx = 0; cx < 5; cx++) g.gerar(cx, 0); assert.deepEqual(visto, [[0, true, true], [1, true, false], [2, false, false], [3, true, false], [4, true, true]]); assert.deepEqual(outra, [true, true, true, true, false]); } finally { F.splice(F.indexOf(f), 2); }
});
ok('toda textura tem pintura dentro do trecho que roda em Worker', () => {
  const fs = require('node:fs'), ler = c => fs.readFileSync(__dirname + '/src/' + c, 'utf8'), frentes = fim => fs.readdirSync(__dirname + '/src/frentes').sort().filter(f => f.endsWith(fim)).map(f => ler('frentes/' + f)).join('\n'), r = ler('render.js').replace('//@@OBJETOS_TEXTURAS@@', () => ler('objetos-texturas.js')).replace('//@@PLANTAS_TEXTURAS@@', () => ler('plantas-texturas.js')).replace('//@@MINERIO_TEXTURA@@', () => ler('minerio-textura.js')).replace('//@@FRENTES_TEXTURAS@@', () => frentes('.texturas.js')), corte = n => r.indexOf('/* ====================== ' + n);
  const { P, D } = new Function(ler('objetos.js') + ler('plantas.js') + ler('frentes.js').replace('//@@FRENTES_NUCLEO@@', () => frentes('.nucleo.js')) + ler('nucleo.js').replace("typeof module !== 'undefined'", 'false').replace(/if \(typeof module.*$/m, '') + r.slice(corte('TEXTURAS'), corte('SHADERS')) + ';return { P, D };')();
  assert.deepEqual(N.TEX.filter(k => !P[k] && !D[k]), []);
  for (const k of [...require('./src/objetos.js').TEX, 'bancada_topo', 'bancada_lado', 'forno_lado', 'forno_aceso', 'abobora_lado', 'abobora_topo', 'abobora_cara']) for (const u of [.05, .5, .77]) { const o = P[k](u, .4); assert.ok([...o.c, o.h, o.e, o.l || 0].every(Number.isFinite), k); }
});

function mundo(seed, raio, cx = 0, cz = 0) {
  const g = N.gerador(seed), m = new N.Mundo();
  for (let x = -raio; x <= raio; x++) for (let z = -raio; z <= raio; z++) { const c = g.gerar(cx + x, cz + z); m.entrar(cx + x, cz + z, c.b, c.topo); }
  return { g, m };
}
ok('luz volta ao que era depois de pôr e tirar', () => {
  const { g, m } = mundo(5, 1), foto = () => [...m.c.values()].map(c => c.l.map(l => l.slice()));
  const r = N.sorteio(1), antes = foto();
  for (let i = 0; i < 60; i++) {
    const x = r() * 16 | 0, z = r() * 16 | 0, y = i % 2 ? 6 + (r() * 40 | 0) : g.coluna(x, z).h + 1 + (r() * 3 | 0), era = m.get(x, y, z);
    m.mudar(x, y, z, [B.lanterna, B.rocha, B.lume, 0][i % 4]); m.mudar(x, y, z, era);
  }
  assert.deepEqual(foto(), antes);
});
ok('luz por edição bate com a luz calculada do zero', () => {
  const { m } = mundo(9, 1), r = N.sorteio(2);
  for (let i = 0; i < 80; i++) m.mudar(r() * 16 | 0, 20 + (r() * 45 | 0), r() * 16 | 0, [0, 0, B.rocha, B.lanterna][i % 4]);
  const n = new N.Mundo(); for (const c of m.c.values()) n.entrar(c.cx, c.cz, c.b, c.topo);
  for (const c of m.c.values()) for (let k = 0; k < 3; k++) assert.deepEqual(c.l[k], n.chunk(c.cx, c.cz).l[k]);
});
ok('lava escorre menos que a água e não vira fonte', () => {
  const m = new N.Mundo(), b = new Uint8Array(256 * H); b.fill(B.rocha, 0, 256 * 10); m.entrar(0, 0, b, 9);
  m.mudar(7, 10, 7, B.magma);
  for (let v = 0, mexeu = 1; mexeu && v < 60; v++) { mexeu = 0; for (let x = 1; x < 15; x++) for (let z = 1; z < 15; z++) { const n = m.fluirLava(x, 10, z); if (n >= 0) { m.mudar(x, 10, z, n); mexeu = 1; } } }
  assert.equal(N.LAVA[m.get(8, 10, 7)], 6); assert.equal(N.LAVA[m.get(10, 10, 7)], 2); assert.equal(N.LAVA[m.get(11, 10, 7)], 0);
  m.mudar(7, 10, 7, 0);
  for (let v = 0; v < 60; v++) for (let x = 1; x < 15; x++) for (let z = 1; z < 15; z++) { const n = m.fluirLava(x, 10, z); if (n >= 0) m.mudar(x, 10, z, n); }
  assert.equal(N.LAVA[m.get(8, 10, 7)], 0);
});
ok('fundo de lagos e mares tem algas, coral e lodo', () => {
  const g = N.gerador(5), achou = new Set(); let secos = 0;
  for (let cx = -40; cx <= 40 && achou.size < 4; cx += 2) for (let cz = -40; cz <= 40; cz += 2) { if (g.coluna(cx * 16 + 8, cz * 16 + 8).h > N.MAR - 4) continue; const { b } = g.gerar(cx, cz); for (let i = 0; i < b.length; i++) { const id = b[i]; if (id === B.alga || id === B.coral || id === B.capim_mar) { achou.add(id); if (b[i + 256] === 0) secos++; } if (id === B.lodo) achou.add(id); } }
  assert.equal(achou.size, 4); assert.equal(secos, 0);
  const h = N.horizonte(g, 0, 0, 304, 90); assert.ok(h.sol.n > 4000 && h.sol.n % 4 === 0);
});
ok('cenários do menu usam texturas que existem', () => {
  const fs = require('node:fs'), P = __dirname + '/cenarios/', l = fs.readdirSync(P).filter(f => f.endsWith('.bin')); assert.equal(l.length, 7);
  for (const f of l) {
    const u = require('node:zlib').inflateSync(fs.readFileSync(P + f)), tam = u.readUInt32LE(0), c = JSON.parse(u.subarray(4, 4 + tam)), n = c.longe + c.chunks.reduce((s, k) => s + k[3] + k[4] + k[5] + k[7], 0);
    for (const k of c.tex) assert.ok(k in N.T, `${f} usa a textura ${k}, que não existe mais: rode node cenarios.cjs e monte de novo`); assert.equal(u.length, 4 + tam + c.formas * 42 + n * 25);
  }
});
ok('malha sem erro e com faces', () => { const { m } = mundo(5, 1), g = N.malhar(m.recorte(m.chunk(0, 0))); assert.ok(g.sol.n > 500 && g.sol.n % 4 === 0); });

ok('água escorre e seca', () => {
  const m = new N.Mundo(), b = new Uint8Array(256 * H); b.fill(B.rocha, 0, 256 * 10); m.entrar(0, 0, b, 9);
  const assenta = () => { for (let v = 0, mexeu = 1; mexeu && v < 60; v++) { mexeu = 0; for (let y = 10; y < 13; y++) for (let x = 1; x < 15; x++) for (let z = 1; z < 15; z++) { const n = m.fluir(x, y, z); if (n >= 0) { m.mudar(x, y, z, n); mexeu = 1; } } } };
  m.mudar(8, 10, 8, N.AGUA); assenta(); assert.equal(N.NIVEL[m.get(10, 10, 8)], 6); assert.equal(m.get(8, 11, 8), 0);
  m.mudar(8, 10, 8, 0); assenta(); assert.equal(m.get(9, 10, 8), 0); assert.equal(m.get(10, 10, 8), 0);
});

ok('cliques no inventário não criam nem somem item', () => {
  const r = N.sorteio(3), chaves = ['pedra', 'carvao', 'pic_ferro', 'bagas']; let inv = Array(32).fill(null), cur = null;
  for (let i = 0; i < 14; i++) N.guardar(inv, N.novo(chaves[i % 4], itens[chaves[i % 4]].max > 1 ? 1 + (r() * 50 | 0) : 1));
  const total = () => chaves.map(k => N.contar([...inv, cur], k)), antes = total();
  for (let i = 0; i < 20000; i++) cur = N.clicar(inv, r() * 32 | 0, cur, r() < .5, r() < .1 ? () => false : undefined);
  assert.deepEqual(total(), antes); assert.ok(inv.every(s => !s || (s.n > 0 && s.n <= itens[s.k].max)));
});
ok('fornalha funde e gasta combustível', () => {
  const f = { slots: [N.novo('ferro_bruto', 3), N.novo('carvao', 1), null], fogo: 0, total: 0, prog: 0, xp: 0 };
  for (let i = 0; i < 300; i++) N.tickFornalha(f, .1); assert.deepEqual(f.slots, [null, null, { k: 'ferro', n: 3 }]); assert.equal(f.xp, 6);
});

ok('hortas selvagens aparecem no mapa, sobre terra arada', () => {
  const g = N.gerador(2024), achadas = {}; let soltas = 0;
  for (let cx = -12; cx < 12; cx++) for (let cz = -12; cz < 12; cz++) { const { b } = g.gerar(cx, cz); for (let i = 256; i < b.length; i++) { const cu = N.blocos[b[i]].cultura; if (!cu) continue; achadas[cu.c] = (achadas[cu.c] || 0) + 1; if (b[i - 256] !== B.arada) soltas++; } }
  assert.equal(soltas, 0); assert.equal(Object.keys(achadas).length, 5, JSON.stringify(achadas));
});

ok('todo item é alcançável a partir das mãos vazias', () => {
  const tem = new Set(['felpa', 'couro', 'carne_crua', 'essencia', 'semente', 'espiga', 'lasca', 'peixe_cru', 'coroa_veu', 'barro', 'rocha_musgo', 'lodo', 'casco', 'casco_luz', 'tabua_musgo', 'viga_musgo', 'tronco_mar_musgo', 'tronco_rubro_musgo', 'cenoura', 'batata', 'abobora', 'algodao', 'semente_abobora', 'semente_algodao', 'muda_fruta', 'maca', 'muda_lumeira', 'muda_chorao', 'muda_cristalino', 'muda_bulbeira', 'geleia_lume']); let nv = 0;
  for (const k in itens) { const o = itens[k].achado; if (o !== undefined) assert.ok(typeof o === 'string' && o.length > 3, `${k}: achado precisa dizer de onde o item vem`); if (itens[k].base || o) tem.add(k); } // saem da colheita ou das versões comuns
  const natural = 'relva relva_ouro terra rocha areia cascalho arv_lumeira arv_chorao arv_cristalino arv_bulbeira v_carvao v_cobre v_ferro v_prisma v_diamante flor_ambar flor_lilas cogumelo cogu_pao cogu_amargo trevo junco samambaia tufo_gelo capim_seco grama_praia musgo_lume arbusto espinheiro cristal corda viga basalto limo rocha_toxica musgo_toxico lodo_toxico escoria cristalao_c pendente_c cristalao_v pendente_v cristalao_a pendente_a trilho_x trilho_z vagonete caixote cinza brasa_flor sol_seco estrela_gelo flor_fel flor_abissal arv_lume caule_lume'.split(' ');
  const mod = N.modulosNovos(); let fab = 0; const paga = usa => Object.keys(usa).every(k => tem.has(k));
  for (let v = 0; v < 20; v++) {
    const pic = N.ferramenta(mod, 'pic').nivel;
    for (const k of natural) { const b = N.blocos[B[k]]; if (b.drop && b.nivel <= pic) tem.add(b.drop); }
    for (const r of receitas) if ((r.em === 'mao' || tem.has('bancada') || (tem.has('fabricador') && r.estagio <= fab)) && paga(r.usa)) tem.add(r.k);
    for (const [a, [s]] of Object.entries(FUSAO)) if (tem.has(a) && (fab >= 2 || tem.has('fornalha') || (tem.has('fogueira') && N.aceitaForno({ fogueira: true }, a)))) tem.add(s);
    if (tem.has('fabricador') && N.REPAROS[fab] && paga(N.REPAROS[fab].usa)) fab++;
    for (const m in mod) { const p = N.MELHORIA[mod[m] + 1]; if (p && p.estagio <= fab && paga(p.usa)) mod[m]++; }
  }
  assert.equal(fab, 3); assert.deepEqual(Object.values(mod), [5, 5, 5, 5, 5, 5]);
  tem.add('multi');
  const falta = Object.keys(itens).filter(k => !tem.has(k)); assert.deepEqual(falta, []);
  { const f = { mk2: true, slots: [N.novo('cobre_bruto', 2), N.novo('carvao'), null, N.novo('ferro_bruto', 2), null], fogo: 0, total: 0, prog: 0, xp: 0 }, um = { slots: [N.novo('cobre_bruto', 2), N.novo('carvao'), null], fogo: 0, total: 0, prog: 0, xp: 0 };
    const passos = n => { for (let i = 0; i < n; i++) { N.tickFornalha(f, .25); N.tickFornalha(um, .25); } };
    passos(27); assert.deepEqual([f.slots[2]?.n, f.slots[4]?.n, um.slots[2]], [1, 1, null]); passos(40); assert.deepEqual([f.slots[2].k, f.slots[2].n, f.slots[4].k, f.slots[4].n], ['cobre', 2, 'ferro', 2]); }
  { const g = N.novoGerador(); g.slots = [N.novo('carvao', 2), N.novo('celula')]; for (let i = 0; i < 100; i++) N.tickGerador(g, 'carvite', false, .25);
    assert.ok(!g.slots[0] && g.slots[1].c === 100 && g.en === 125, JSON.stringify(g));
    g.en = N.CAP_GERADOR; g.fogo = 0; g.slots = [N.novo('carvao'), null]; N.tickGerador(g, 'carvite', false, 1); assert.equal(g.slots[0].n, 1);
    const s = N.novoGerador(); assert.equal(N.tickGerador(s, 'solar', false, 1), false); N.tickGerador(s, 'solar', true, 1); assert.equal(s.en, 4); }
  for (const r of receitas) for (const k of [r.k, ...Object.keys(r.usa)]) assert.ok(itens[k], k);
  for (const k of Object.keys(QUEIMA)) assert.ok(itens[k], k);
});
ok('multiferramenta: módulos, fogueira e conversão de mundos antigos', () => {
  const mod = N.modulosNovos(); assert.deepEqual(N.ferramenta(mod, 'pic'), { ferr: 'pic', mat: 'madeira', nivel: 1, vel: 1, dano: 2 });
  const inv = [N.novo('pic_ferro'), N.novo('pao', 2), N.novo('mac_pedra')], bau = [N.novo('pic_cobre'), N.novo('esp_prisma')];
  assert.equal(N.converter(mod, [inv, bau]), 4); assert.deepEqual([mod.pic, mod.mac, mod.esp, mod.pa], [4, 2, 5, 1]); assert.deepEqual(inv.map(s => s?.k), ['pic_ferro', 'pao', 'mac_pedra']);
  assert.ok(N.aceitaForno({ fogueira: true }, 'carne_crua') && N.aceitaForno({ fogueira: true }, 'tronco_mar')); assert.ok(!N.aceitaForno({ fogueira: true }, 'ferro_bruto') && N.aceitaForno({ fab: true }, 'ferro_bruto'));
});
ok('ruínas, postos de troca e no máximo 2 baús por mina', () => {
  const g = N.gerador(5), tipos = {}; let perto = [], minas = [];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { perto.push(...g.estruturasPerto(i * 384, j * 384)); minas.push(...g.minasPerto(i * 336, j * 336)); }
  for (const e of new Set(perto)) tipos[e.tipo] = (tipos[e.tipo] || 0) + 1;
  assert.ok(tipos.ruina && tipos.fazendeiro && tipos.minerador, JSON.stringify(tipos));
  for (const m of minas) assert.ok(m.seg.filter(s => s.fim).length <= 2);
  const le = (x, y, z) => g.gerar(x >> 4, z >> 4).b[x & 15 | (z & 15) << 4 | y << 8], r = perto.find(e => e.tipo === 'ruina'), f = perto.find(e => e.tipo === 'minerador');
  assert.equal(le(r.x - 2, r.h + 1, r.z - 2), B.bau); assert.equal(le(f.x, f.h + 1, f.z + 1), B.tabua); assert.equal(le(f.x, f.h + 1, f.z), 0);
});
ok('musgo não vai para o item e a geração usa as variações', () => {
  for (const [k, d] of [['rocha_musgo', 'pedra'], ['tabua_musgo', 'tabua'], ['viga_musgo', 'viga'], ['tronco_mar_musgo', 'tronco_mar']]) assert.equal(N.blocos[B[k]].drop, d);
  assert.equal(N.blocos[B.rocha_musgo].var.length, 4);
});
ok('baú de mina traz coisas de mineiro', () => {
  const todos = []; for (let i = 0; i < 200; i++) todos.push(N.saque(5, i * 7, 15, i * 3).filter(Boolean));
  assert.ok(todos.filter(l => l.some(s => N.itens[s.k].ferr === 'pic')).length > 60); assert.ok(!todos.flat().some(s => s.k === 'semente' || s.k === 'cenoura'));
});
ok('minas existem, com corda, baú e escora', () => {
  const g = N.gerador(5), m = [0, 1, 2, 3].flatMap(i => g.minasPerto(i * 400, 0))[0]; assert.ok(m);
  const s = m.seg.find(s => s.fim), le = (x, y, z) => g.gerar(x >> 4, z >> 4).b[x & 15 | (z & 15) << 4 | y << 8];
  assert.equal(le(m.x, m.h, m.z), B.corda); assert.equal(le(s.x + s.dx * s.n, m.y, s.z + s.dz * s.n), B.bau);
});
ok('mundos antigos mantêm o relevo antigo; os novos têm biomas raros', () => {
  const velho = N.gerador(5, 1), novo = N.gerador(5), achou = new Set(); let antigos = 0;
  for (let x = -2600; x <= 2600; x += 16) for (let z = -2600; z <= 2600; z += 16) { if (velho.coluna(x, z).bio >= 6) antigos++; const b = novo.coluna(x, z).bio; if (b >= 6) achou.add(b); }
  assert.equal(antigos, 0); assert.deepEqual([...achou].sort(), [6, 7]);
});
ok('árvores e plantas grandes sempre nascem sobre bloco firme', () => {
  let total = 0;
  for (const seed of [5, 9]) { const g = N.gerador(seed);
    for (let cx = -30; cx <= 30; cx += 3) for (let cz = -30; cz <= 30; cz += 3) { const { b } = g.gerar(cx, cz);
      for (let i = 256; i < b.length; i++) if (N.blocos[b[i]].arvore) { total++; const j = String(N.blocos[b[i]].arvore).startsWith('teto_') ? i + 256 : i - 256, s = N.blocos[b[j]]; assert.ok(b[j] && s.tipo === 1 && !s.arvore, seed + ': ' + N.blocos[b[i]].k + ' sobre ' + s.k); } } }
  assert.ok(total > 100);
});
{
  const g = N.gerador(11), m = new N.Mundo(), t = { gerar: 0, luz: 0, malha: 0 }, bio = {}; let a;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { a = performance.now(); const c = g.gerar(i, j); t.gerar += performance.now() - a; a = performance.now(); m.entrar(i, j, c.b, c.topo); t.luz += performance.now() - a; }
  let v = 0, vp = 0; for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) { a = performance.now(); const x = N.malhar(m.recorte(m.chunk(i, j))); t.malha += performance.now() - a; v += x.sol.n; vp += x.pla?.n || 0; }
  for (let i = -40; i < 40; i++) for (let j = -40; j < 40; j++) { const b = N.NOME_BIOMA[g.coluna(i * 25, j * 25).bio]; bio[b] = (bio[b] || 0) + 1; }
  console.log('por chunk: gerar', (t.gerar / 81).toFixed(1), 'luz', (t.luz / 81).toFixed(1), 'malha', (t.malha / 49).toFixed(1), 'ms | vértices', v / 49 | 0, 'planta', vp / 49 | 0, '|', bio, 'nascer', g.nascer());
}
