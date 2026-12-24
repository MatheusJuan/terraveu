/* ====================== ROBÔS: OFÍCIOS DA 2ª LEVA ====================== */
// Mesmas regras da 1ª: a tarefa cabe no salvamento, tudo é conferido de novo na conclusão e o item só muda de mãos ali.
const RO_ops = l => l.map(([v, n]) => [String(v), n]);

/* ---------- Escavador ---------- */
// Cava por camadas e deixa um degrau por camada, em espiral na beirada: sempre dá para subir andando.
const RO_ROCHA = /^(rocha|basalto|v_|escoria|musgo_toxico|gelo$)/, RO_NIVEL = 3; // Broca Mk III: o adamante fica para o jogador
const RO_natural = id => RO_solo(id) || RO_ROCHA.test(blocos[id].k);
function RO_cavavel(r, x, y, z) {
  const id = J.m.get(x, y, z); if (!id || y < 3) return false; const b = blocos[id], cima = J.m.get(x, y + 1, z);
  if (!RO_natural(id) || !(b.dureza < 90) || b.nivel > RO_NIVEL || posto(x, y, z)) return false; if (Math.abs(x - r.e[0]) < 2 && Math.abs(z - r.e[2]) < 2) return false; // o chão da própria estação
  if (cima && (blocos[cima].arvore || SOLIDO[cima] && !RO_natural(cima) || posto(x, y + 1, z))) return false; // sustenta árvore, trilho, cristal ou construção
  const baixo = blocos[J.m.get(x, y - 1, z)]; if (baixo.arvore && !baixo.tronco) return false; // cristal pendurado no teto
  if (CAMA.some(([a, c]) => { const d = blocos[J.m.get(x - a, y, z - c)].tocha; return d !== undefined && CAMA[d][0] === a && CAMA[d][1] === c; })) return false; // segura uma tocha de parede
  for (const d of Nucleo.DIR) { const q = J.m.get(x + d[0], y + d[1], z + d[2]); if (NIVEL[q] || LAVA[q]) return false; } return !(typeof CH_arenaEm === 'function' && CH_arenaEm(x, y, z)); // parede de água ou lava fica de pé
}
// Beirada da área em ordem, começando pelo canto mais perto da estação.
function RO_beira(r) {
  const a = r.area, k = JSON.stringify(a), v = r._; if (v.beiraK === k) return v.beira; const l = []; for (let x = a.x0; x <= a.x1; x++) l.push([x, a.z0]); for (let z = a.z0 + 1; z <= a.z1; z++) l.push([a.x1, z]); for (let x = a.x1 - 1; x >= a.x0; x--) l.push([x, a.z1]); for (let z = a.z1 - 1; z > a.z0; z--) l.push([a.x0, z]);
  let m = 0, d = 1e9; l.forEach(([x, z], i) => { const q = Math.hypot(x - r.e[0], z - r.e[2]); if (q < d) { d = q; m = i; } }); v.beiraK = k; return v.beira = [...l.slice(m), ...l.slice(0, m)];
}
const RO_degrau = (r, x, z, n) => { if (n < 0) return false; const l = RO_beira(r), q = l[n % l.length]; return q[0] === x && q[1] === z; };
// O que o bloco rende. A Peneira só guarda minério, e cada segundo veio dá um a mais.
const RO_rende = (r, id) => { const k = blocos[id].drop, p = RO_T(r).peneira; return !k || p && !/^v_/.test(blocos[id].k) ? [] : [[k, p && r.veios % 2 ? 2 : 1]]; };
RO_TIPOS.escavador = {
  n: 'Escavador', cor: '#ffd23f', vel: 1.5, tom: .6, slots: 9, precisaArea: true, lado: 9, ladoMin: 3, semInicio: true, resgata: true, op: { fundo: '8' },
  frases: { pronto: 'Chegou ao fundo pedido. Marque outra área ou aumente a profundidade.', trabalhando: 'Cava por camadas e deixa uma escada na beirada.' },
  decidir(r) {
    const a = r.area, fundo = +r.op.fundo; let foge = false;
    for (let n = r.camada ?? -3; n < fundo; n++) {
      const y = a.y - 1 - n, l = []; if (y < 3) break; for (let x = a.x0; x <= a.x1; x++) for (let z = a.z0; z <= a.z1; z++) if (!RO_degrau(r, x, z, n) && RO_cavavel(r, x, y, z)) { if (RO_foge(r, [x, y, z])) foge = true; else l.push([x, y, z]); }
      const p = RO_perto(r, l); if (!p) continue; r.camada = n; const b = blocos[J.m.get(...p)];
      if (!RO_cabe(r.slots, RO_rende(r, J.m.get(...p)))) return RO_descarregar(r) || 'bau_cheio'; return { a: 'minerar', p, dur: .6 + b.dureza * 1.1, gasto: .4 + b.dureza * .3 };
    }
    return RO_descarregar(r) || (foge ? 'bloqueado' : 'pronto');
  },
  ficha: r => { const n = Math.max(0, Math.min(+r.op.fundo, r.est === 'pronto' ? +r.op.fundo : r.camada ?? 0)); return [['Profundidade', n / +r.op.fundo, `${n} de ${r.op.fundo}`]]; },
  opcoes: () => [['fundo', 'Cavar até', RO_ops([[4, '4 blocos'], [8, '8 blocos'], [16, '16 blocos'], [24, '24 blocos']])]],
};
Object.assign(RO_ACOES, {
  // Nunca em cima do bloco que vai tirar.
  minerar: { serve: (x, y, z) => (x || z) && Math.hypot(x, y, z) <= 1.75 && y >= -1 && y <= 1, durante(r, f, dt) { const v = r._; if ((v.lasca = (v.lasca || 0) - dt) > 0) return; v.lasca = .2; const id = J.m.get(...f.p); if (!id) return; if (RO_dist(...r.p, J.j.p) < 24) estilhaco(...f.p, id, 2); RO_som(r.p, q => { Som.chiado(420 + Math.random() * 160, .16, .22 * q, 2); }); },
    fim(r, { p: [x, y, z] }) { if (!RO_cavavel(r, x, y, z)) return; const id = J.m.get(x, y, z), l = RO_rende(r, id); if (!RO_cabe(r.slots, l)) return; if (/^v_/.test(blocos[id].k)) r.veios = (r.veios || 0) + 1; por(x, y, z, 0, false); RO_por(r, l); RO_som(r.p, q => Som.chiado(240, .16, .35 * q, 1, 'lowpass')); } },
});

/* ---------- Carregador ---------- */
// Um recipiente de verdade, conferido pelo bloco: { tipo, slots, c, nome }. Vale para baú, processador, fogueira, fabricador e gerador.
function RO_rec(k) {
  if (!k) return null; const id = J.m.get(...deChave(k)), b = blocos[id], c = J.cont.get(k), nome = b.vira ? blocos[B[b.vira.k]]?.n : b.n; if (!c?.slots) return null;
  if (c.t === 'bau') return /^bau/.test(b.k) ? { tipo: 'bau', slots: c.slots, c, nome } : null; if (b.gerador) return { tipo: 'ger', slots: c.slots, c, nome, item: Nucleo.GERADOR[b.gerador].item }; return c.t === 'forno' && (ehProcessador(b.k) || ehFogo(id) || b.k === 'fabricador') ? { tipo: 'forno', slots: c.slots, c, nome } : null;
}
// Põe o que couber e devolve o que sobrou. Cada coisa no lugar dela: material na entrada, combustível no fogo.
function RO_meter(q, s) {
  if (q.tipo === 'bau') return guardar(q.slots, s); if (q.tipo === 'ger') return s.k === q.item ? guardar(q.slots, s, 0, 1) : s.n; let n = s.n;
  if (Nucleo.aceitaForno(q.c, s.k)) { for (const i of q.c.mk2 ? [0, 3] : [0]) if (n && (!q.slots[i] || q.slots[i].k === s.k)) n = guardar(q.slots, { ...s, n }, i, i + 1); } else if (Nucleo.QUEIMA[s.k]) n = guardar(q.slots, s, 1, 2); return n;
}
const RO_saidas = q => q.tipo === 'bau' ? q.slots.map((_, i) => i) : q.tipo === 'forno' ? [2, 4].filter(i => i < q.slots.length) : [];
const RO_copia = q => ({ ...q, slots: q.slots.map(s => s && { ...s }) });
// O que dá para levar de um para o outro agora: [posição, quantidade], já contando o espaço do destino e o do robô.
function RO_frete(r, de, para, leva) { const d = RO_copia(para), meu = r.slots.map(s => s && { ...s }), l = []; for (const i of RO_saidas(de)) { const s = de.slots[i]; if (!s || leva?.length && !leva.includes(s.k)) continue; let n = s.n - RO_meter(RO_copia(d), { ...s }); if (n > 0) n -= guardar(meu.map(q => q && { ...q }), { ...s, n }); if (n > 0) { RO_meter(d, { ...s, n }); guardar(meu, { ...s, n }); l.push([i, n]); } } return l; }
function RO_marcarRec(r, a, qual) {
  const b = blocos[a.id], c = b.bauG?.cabeca, p = [a.x - (c ? CAMA[b.bauG.d][0] : 0), a.y, a.z - (c ? CAMA[b.bauG.d][1] : 0)], k = p.join(), nao = t => { recado(t); return ''; };
  if (RO_dist(...p, r.e) > RO_ALCANCE + 8) return nao('Está longe demais da estação'); if (qual === 'de' && b.gerador) return nao('Do gerador não sai item');
  if (!J.cont.has(k)) { if (/^bau/.test(b.k)) J.cont.set(k, { t: 'bau', slots: b.bauG ? Array(48).fill(null) : Nucleo.saque(J.seed, ...p) }); else if (b.gerador) geradorEm(k); else if (ehProcessador(b.k) || ehFogo(a.id)) J.cont.set(k, { t: 'forno', ...(ehFogo(a.id) && { fogueira: true }), ...(/^refinador/.test(b.k) && { mk2: true, prog2: 0 }), slots: Array(/^refinador/.test(b.k) ? 5 : 3).fill(null), fogo: 0, total: 0, prog: 0, xp: 0 }); }
  if (!RO_rec(k)) return nao(b.k === 'fabricador' ? 'Abra a refinaria do fabricador uma vez antes' : 'Isso não guarda itens'); if (r[qual === 'de' ? 'para' : 'de'] === k) return nao('Origem e destino precisam ser diferentes');
  r[qual] = k; r._.evita.clear(); if (qual === 'de') r.op.leva = []; return qual === 'de' ? 'Origem escolhida' : 'Destino escolhido';
}
RO_TIPOS.carregador = {
  n: 'Carregador', cor: '#c3a0ff', vel: 3, tom: .85, slots: 6, marcas: ['de', 'para'], op: { leva: [], volta: '1' },
  frases: { esperando: 'Nada para levar agora.', trabalhando: 'Leva da origem para o destino.' },
  decidir(r) {
    const de = RO_rec(r.de), para = RO_rec(r.para); if (!de) return 'sem_origem'; if (!para) return 'sem_destino'; const pd = deChave(r.de), pp = deChave(r.para);
    if (r.slots.some(Boolean)) { const volta = r.rumo === 'volta', d = RO_copia(volta ? de : para); return r.slots.some(s => s && RO_meter(d, { ...s }) < s.n) ? { a: 'entregar', p: volta ? pd : pp } : 'destino_cheio'; }
    // Ida e volta: o que ficou pronto no processador volta para a origem, quando junta um tanto ou quando ele para.
    if (r.op.volta && para.tipo === 'forno' && de.tipo === 'bau') { const l = RO_frete(r, para, de), n = l.reduce((s, q) => s + q[1], 0); if (n >= 8 || n && !(para.c.fogo > 0)) return { a: 'pegar', p: pp, volta: 1 }; }
    if (RO_frete(r, de, para, r.op.leva).length) return { a: 'pegar', p: pd }; return 'esperando';
  },
  opcoes(r) { const de = RO_rec(r.de), l = de ? [...new Set([...r.op.leva, ...RO_saidas(de).map(i => de.slots[i]?.k).filter(Boolean)])].slice(0, 9) : []; return [['leva', 'O que levar', [['', 'Tudo'], ...l.map(k => [k, itens[k].n])]], ...(RO_rec(r.para)?.tipo === 'forno' ? [['volta', 'Trazer o que ficar pronto', [['1', 'Sim'], ['', 'Não']]]] : [])]; },
};
Object.assign(RO_ACOES, {
  pegar: { alc: 1.6, dur: 1, gasto: .2, fim(r, f) { const de = RO_rec(f.volta ? r.para : r.de), para = RO_rec(f.volta ? r.de : r.para); if (!de || !para) return; for (const [i, n] of RO_frete(r, de, para, f.volta ? null : r.op.leva)) { const s = de.slots[i], q = n - guardar(r.slots, { ...s, n }); s.n -= q; if (!s.n) de.slots[i] = null; r.rumo = f.volta ? 'volta' : 'ida'; } RO_som(r.p, v => Som.tom(240, 420, .1, .16 * v, 'triangle')); } },
  entregar: { alc: 1.6, dur: 1, gasto: .2, fim(r) { const d = RO_rec(r.rumo === 'volta' ? r.de : r.para); if (!d) return; r.slots.forEach((s, i) => { if (!s) return; const n = RO_meter(d, { ...s }); if (n) s.n = n; else r.slots[i] = null; }); if (!r.slots.some(Boolean)) r.rumo = null; RO_som(r.p, v => Som.tom(420, 240, .1, .16 * v, 'triangle')); } },
});

/* ---------- Explorador ---------- */
const RO_SONAR = 6, RO_ehVeio = id => /^v_/.test(blocos[id].k), RO_subsolo = (x, y, z) => y < J.g.coluna(x, z).h - 3;
RO_TIPOS.explorador = {
  n: 'Explorador', cor: '#dcff6a', voa: true, vel: 4.2, tom: 1.5, slots: 3, acompanha: true, marcas: [], op: { modo: 'seguir', luz: '1', veio: '', poe: '' },
  decidir: () => 'esperando', frases: { seguindo: 'Ilumina o caminho. No subsolo, o sonar aponta veios a até 6 blocos.', esperando: 'Na estação. Ele sai quando você pedir para acompanhar.' },
  passo(r, dt, doca) {
    const v = r._, j = RO_dono(r); v.eco = Math.max(0, (v.eco || 0) - dt); if (v.salto) { RO_pular(r, dt); return true; } if (r.bat <= 0 && !doca) return false;
    if (v.recarga || !r.lig) return !doca && RO_recuar(r, dt); if (r.bat < 12 && !(doca && r.bat > 90)) { v.recarga = true; return !doca && RO_recuar(r, dt); }
    if (r.op.modo !== 'seguir' || RO_dist(...r.p, j.p) > 60) { if (!doca) return RO_recuar(r, dt); r.anda = 0; RO_estado(r, 'esperando'); return true; }
    r.bat = Math.max(0, r.bat - dt * (r.op.luz ? .13 : .07) * (this.gasta || 1)); r.tarefa = null; RO_estado(r, 'seguindo'); RO_seguir(r, RO_ombro(r, j), 0, dt);
    if ((v.ecoT = (v.ecoT ?? 2) - dt) <= 0) { v.ecoT = 7; RO_sondar(r); } if (r.op.poe) RO_deixarLuz(r); return true;
  },
  ficha: () => [], opcoes: () => [['modo', 'Tarefa', [['seguir', 'Acompanhar'], ['ficar', 'Ficar na estação']]], ['luz', 'Farol', [['1', 'Aceso'], ['', 'Apagado']]], ['veio', 'Sonar procura', [['', 'Todos'], ...Object.values(blocos).filter(b => /^v_/.test(b.k) && b.nivel <= RO_NIVEL).map(b => [b.k, itens[b.drop].n])]], ['poe', 'Deixar lanternas da bagagem no escuro', [['1', 'Sim'], ['', 'Não']]]],
  extra(r, F, base, luz, t) { for (const e of r._.ecos || []) RO_apontar(r, e, t); },
};
// Voa por cima do ombro do dono; em túnel baixo, vem por onde couber.
function RO_ombro(r, j) {
  const v = r._, n = Math.hypot(j.v?.[0] || 0, j.v?.[2] || 0); if (n > 1) v.rumo = [j.v[0] / n, j.v[2] / n]; const [a, b] = v.rumo || [0, -1], vai = n > 1 ? 1.4 : .5;
  for (const [l, f, h] of [[1.1, vai, 1.5], [-1.1, vai, 1.5], [.9, -1, 1.2], [0, -1.4, 1.1], [0, 1.6, 1], [1.1, 0, .2], [-1.1, 0, .2]]) { const q = [j.p[0] - b * l + a * f, j.p[1] + h, j.p[2] + a * l + b * f], c = q.map(Math.floor); if (!J.m.get(...c)) return q; } return r.p;
}
// Sonar: até três veios perto, só no subsolo. O adamante não aparece: esse se acha no olho.
function RO_sondar(r) {
  const [X, Y, Z] = r.p.map(Math.floor), l = [], S = RO_T(r).sonar ?? RO_SONAR; r._.ecos = []; if (!S || !RO_subsolo(X, Y, Z)) return;
  for (let x = -S; x <= S; x++) for (let y = -S; y <= S; y++) for (let z = -S; z <= S; z++) { const d = Math.hypot(x, y, z); if (d > S) continue; const id = J.m.get(X + x, Y + y, Z + z); if (RO_ehVeio(id) && blocos[id].nivel <= RO_NIVEL && (!r.op.veio || blocos[id].k === r.op.veio)) l.push([d, X + x, Y + y, Z + z, id]); }
  l.sort((a, b) => a[0] - b[0]); for (const [, x, y, z, id] of l) if (r._.ecos.length < 3 && r._.ecos.every(e => RO_dist(...e.p, [x, y, z]) > 2)) r._.ecos.push({ p: [x, y, z], id, ate: RO.t + 6 });
  if (r._.ecos.length) { r._.eco = 1.4; RO_som(r.p, v => { Som.tom(1500, 1480, .12, .13 * v); Som.tom(2200, 2180, .16, .1 * v, 'sine', .16); }); }
}
// Fio de pontos até a parede, na cor do minério, e uma mira onde ele entra na rocha.
function RO_apontar(r, e, t) {
  if (RO.t > e.ate || J.m.get(...e.p) !== e.id) return; const de = [r.p[0], r.p[1] + .42, r.p[2]], d = e.p.map((v, i) => v + .5 - de[i]), n = Math.hypot(...d) || 1, cor = (COR_ITEM[blocos[e.id].drop] || [1, 1, 1]).map(v => v * 1.6 + .15); let fim = n; for (let k = .4; k < n; k += .1) if (Nucleo.OP[J.m.get(...de.map((v, i) => Math.floor(v + d[i] / n * k)))]) { fim = k - .06; break; }
  const p = (k, s, br, g = 0) => { monta(mA, ...de.map((v, i) => v + d[i] / n * k), g, g, g, s, s, s); R.peca(mA, cor, [15, 15, 15], { redondo: .5, brilho: br }); }; for (let k = .45 + t * 1.6 % .4; k < fim - .1; k += .4) p(k, .045, 1.2); p(fim, .15 + Math.sin(t * 7) * .03, 1.6, t * 2);
}
// Lanterna de verdade, da bagagem dele: só no subsolo escuro e em chão firme.
function RO_deixarLuz(r) {
  const v = r._; if ((v.luzT || 0) > RO.t || !RO_tem(r, 'lanterna')) return; v.luzT = RO.t + 1.5; const [x, , z] = r.p.map(Math.floor); let y = Math.floor(r.p[1]); for (let i = 0; i < 4 && !SOLIDO[J.m.get(x, y - 1, z)]; i++) y--;
  if (!RO_subsolo(x, y, z) || J.m.get(x, y, z) || !Nucleo.OP[J.m.get(x, y - 1, z)] || J.m.luz(x, y, z, 1) > 2 || J.m.luz(x, y, z, 0) > 3) return; tirar(r.slots, 'lanterna', 1); por(x, y, z, B.lanterna, false); RO_som(r.p, q => Som.tom(520, 760, .12, .16 * q, 'triangle'));
}
// O farol usa a mesma luz da lanterna na mão, no lugar do robô. Com lanterna na mão, a do jogador continua valendo.
function RO_farol() {
  if (!J.j || naEsquerda()) return; const c = R.cam.position; let m = null, d = 26; for (const r of RO.lista) if (r.t === 'explorador' && r.op.luz && r.bat > 0 && r.lig && r.est === 'seguindo') { const q = RO_dist(...r.p, [c.x, c.y, c.z]); if (q < d) { d = q; m = r; } } if (m) { U.uMao.value = Math.max(U.uMao.value, RO_T(m).farol || 1); U.uMaoP.value.set(m.p[0], m.p[1] + .4, m.p[2]); }
}

/* ---------- Pescador ---------- */
const RO_ISCAS = ['semente', 'bagas', 'carne_crua'];
RO_TIPOS.pescador = {
  n: 'Pescador', cor: '#ff9ecb', voa: true, vel: 2.2, tom: 1.1, slots: 6, precisaArea: true, op: {},
  reserva: k => RO_ISCAS.includes(k) ? 24 : 0, frases: { sem_material: 'Falta isca: ponha sementes, bagas ou carne crua no robô ou no baú dele.', trabalhando: 'Uma isca por peixe. Com chuva eles mordem antes.' },
  decidir(r) {
    if (!RO_cabe(r.slots, [['peixe_cru', 1], ['peixe_cru_boa', 1], ['peixe_cru_perfeita', 1]])) return RO_descarregar(r) || 'bau_cheio'; const a = r.area, l = []; let foge = false;
    for (let x = a.x0; x <= a.x1; x++) for (let z = a.z0; z <= a.z1; z++) for (let y = a.y + 3; y >= a.y - 5; y--) { const id = J.m.get(x, y, z); if (!id) continue; if (NIVEL[id] && NIVEL[J.m.get(x, y - 1, z)] && !J.m.get(x, y + 1, z)) { if (RO_foge(r, [x, y, z])) foge = true; else l.push([x, y, z]); } break; }
    if (!l.length) return RO_descarregar(r) || (foge ? 'bloqueado' : 'sem_agua'); const isca = RO_ISCAS.find(k => RO_tem(r, k)); if (!isca) { const b = RO_bau(r), k = b && RO_ISCAS.find(k => contar(b, k)); return k && RO_vagas(r) ? { a: 'abastecer', p: deChave(r.bau), k, n: 16 } : RO_descarregar(r) || 'sem_material'; }
    if (r.slots.reduce((n, s) => n + (s && baseDe(s.k) === 'peixe_cru' ? s.n : 0), 0) >= 12) { const q = RO_descarregar(r); if (typeof q === 'object') return q; } return { a: 'pescar', p: pega(l), dur: sorte(20, 36) * (J.clima.i > .5 && tempoEm(r.p[0], r.p[2]) === 'chuva' ? .7 : 1) };
  },
  // Fio da ponta da vara até a boia.
  extra(r, F, base, luz, t) { const f = r.tarefa; if (f?.a !== 'pescar' || !f.f) return; const a = v3(0, .15, -.6).applyMatrix4(F.M.vara).applyMatrix4(base), morde = f.dur - f.t < 1.6, c = v3(f.p[0] + .5 - Math.sin(r.yaw) * .3, f.p[1] + .92 + (morde ? -.1 + Math.sin(t * 26) * .05 : Math.sin(t * 2.4) * .02), f.p[2] + .5 - Math.cos(r.yaw) * .3), d = c.clone().sub(a), L = d.length(); if (L < .05) return; mC.compose(a.clone().addScaledVector(d, .5), qA.setFromUnitVectors(v3(1, 0, 0), d.normalize()), vB.set(L, .012, .012)); R.peca(mC, C.creme, luz, { redondo: .3, brilho: .1 }); for (const [dy, s, cor] of [[0, .1, C.coral], [.05, .065, C.creme]]) { monta(mA, c.x, c.y + dy, c.z, 0, 0, 0, s, s * .8, s); R.peca(mA, cor, luz, { redondo: .8, brilho: .15 }); } },
};
Object.assign(RO_ACOES, { pescar: { cima: true, gasto: 1, durante(r, f, dt) { if (f.dur - f.t < 1.6 && Math.random() < dt * 16) part(f.p[0] + .5 + sorte(-.3, .3), f.p[1] + 1, f.p[2] + .5 + sorte(-.3, .3), [.7, .85, 1], { v: [sorte(-1, 1), sorte(1, 2.4), sorte(-1, 1)], vida: .5, tam: .06, brilho: .3 }); },
  fim(r, { p: [x, y, z] }) { const k = RO_ISCAS.find(k => RO_tem(r, k)); if (!k || !NIVEL[J.m.get(x, y, z)]) return; const q = Math.random(), [boa, otima] = RO_T(r).sorte || [.8, .97], l = [['peixe_cru' + SUFIXO[q < boa ? 0 : q < otima ? 1 : 2], 1]]; if (!RO_cabe(r.slots, l)) return; tirar(r.slots, k, 1); RO_por(r, l); RO_som(r.p, v => { Som.chiado(700, .35, .25 * v); Som.tom(520, 780, .14, .12 * v, 'triangle'); }); } } });

/* ---------- Construtor ---------- */
// Só cubos cheios, dos que o jogador já tem. Nunca troca nem tira o que está lá: preenche o vazio da planta.
const RO_ehTijolo = k => { const b = blocos[itens[k]?.bloco]; return !!b && b.tipo === 1 && b.solido && !b.folha && !b.arada && !b.vira && !b.gerador && !b.arvore && !b.tronco && !b.muda && b.k !== 'caixote'; };
const RO_PLANTAS = { piso: 'Piso', muro: 'Muro', cabana: 'Cabana' }; // a Ponte é do Construtor de pontes: OF_ESP
function RO_planta(r) {
  const a = r.area, v = r._, k = JSON.stringify(a) + r.op.planta; if (v.plantaK === k) return v.planta; const l = [], y0 = a.y, borda = (x, z) => x === a.x0 || x === a.x1 || z === a.z0 || z === a.z1, mx = a.x0 + a.x1 >> 1, mz = a.z0 + a.z1 >> 1;
  // A abertura fica no meio do lado virado para a estação.
  const dx = r.e[0] - (a.x0 + a.x1) / 2, dz = r.e[2] - (a.z0 + a.z1) / 2, vao = Math.abs(dx) > Math.abs(dz) ? [dx > 0 ? a.x1 : a.x0, mz] : [mx, dz > 0 ? a.z1 : a.z0], ehVao = (x, z) => x === vao[0] && z === vao[1], cada = f => { for (let x = a.x0; x <= a.x1; x++) for (let z = a.z0; z <= a.z1; z++) f(x, z); };
  // Ponte: o piso inteiro e, com três de largura ou mais, uma mureta em cada lado comprido.
  if (r.op.planta === 'ponte') { const X = a.x1 - a.x0, Z = a.z1 - a.z0, lado = (x, z) => X >= Z ? z === a.z0 || z === a.z1 : x === a.x0 || x === a.x1; cada((x, z) => l.push([x, y0 - 1, z])); if (Math.min(X, Z) > 1) cada((x, z) => { if (lado(x, z)) l.push([x, y0, z]); }); v.plantaK = k; return v.planta = l; }
  if (r.op.planta !== 'muro') cada((x, z) => l.push([x, y0 - 1, z])); if (r.op.planta !== 'piso') for (let h = 0; h < 3; h++) cada((x, z) => { if (borda(x, z) && !(ehVao(x, z) && (h < 2 || r.op.planta === 'muro'))) l.push([x, y0 + h, z]); }); if (r.op.planta === 'cabana') cada((x, z) => l.push([x, y0 + 3, z]));
  v.plantaK = k; return v.planta = l;
}
const RO_noCaminho = (r, x, y, z) => [J.j, ...J.mobs, ...RO.lista.map(o => ({ p: o.p, l: .35, h: .9 }))].some(e => e.p[0] + e.l > x && e.p[0] - e.l < x + 1 && e.p[1] + e.h > y && e.p[1] < y + 1 && e.p[2] + e.l > z && e.p[2] - e.l < z + 1);
RO_TIPOS.construtor = {
  n: 'Construtor', cor: '#ffb38a', vel: 1.9, tom: .75, slots: 6, precisaArea: true, lado: 11, ladoMin: 3, semInicio: true, op: { planta: 'piso', bloco: '' },
  reserva: k => RO_ehTijolo(k) ? 999 : 0, frases: { pronto: 'A obra está completa.', sem_material: 'Faltam blocos: ponha no robô ou no baú dele.', trabalhando: 'Preenche só o que está vazio. Nada seu é trocado.' },
  decidir(r) {
    const falta = RO_planta(r).filter(p => RO_vazio(...p)); if (!falta.length) return RO_descarregar(r) || 'pronto'; const quer = r.op.bloco, serve = k => quer ? k === quer : RO_ehTijolo(k), tem = r.slots.find(s => s && serve(s.k));
    if (!tem) { const b = RO_bau(r), s = b && b.filter(s => s && serve(s.k)).sort((p, q) => q.n - p.n)[0]; return s && RO_vagas(r) ? { a: 'abastecer', p: deChave(r.bau), k: s.k, n: 30 } : 'sem_material'; }
    const y = Math.min(...falta.map(p => p[1])), l = falta.filter(p => p[1] === y && !RO_foge(r, p)), p = RO_perto(r, l.filter(p => !RO_noCaminho(r, ...p))); if (p) return { a: 'assentar', p, k: tem.k }; return l.length ? { a: 'afastar', p: l[0] } : 'bloqueado';
  },
  ficha(r) { if (!r.area) return []; const l = RO_planta(r), n = l.filter(p => !RO_vazio(...p)).length; return [['Obra', n / l.length, `${n} de ${l.length} blocos`]]; },
  opcoes(r) { const l = [...new Set([...r.slots, ...(RO_bau(r) || [])].filter(s => s && RO_ehTijolo(s.k)).map(s => s.k))].slice(0, 8); return [['planta', 'O que montar', Object.entries(RO_T(r).plantas || RO_PLANTAS)], ['bloco', 'Com qual bloco', [['', 'O que tiver'], ...l.map(k => [k, itens[k].n])]]]; },
};
Object.assign(RO_ACOES, {
  // Alcança até quatro blocos acima do pé, e nunca de dentro do lugar da peça.
  assentar: { serve: (x, y, z) => { const d = Math.hypot(x, z); return d >= 1 && d <= 2.3 && y <= 1 && y >= -4; }, dur: .9, gasto: .35, fim(r, { p, k }) { if (!RO_vazio(...p) || RO_noCaminho(r, ...p) || !r.slots.some(s => s?.k === k) || !RO_ehTijolo(k)) return; const i = r.slots.findIndex(s => s?.k === k); if (!--r.slots[i].n) r.slots[i] = null; por(...p, itens[k].bloco, false); vizinhanca(...p); RO_som(r.p, v => { Som.tom(200, 90, .1, .26 * v, 'triangle'); Som.chiado(2200, .05, .14 * v, 3); }); } },
  // Está em cima do lugar da peça: dá uns passos para fora.
  afastar: { serve: (x, y, z) => Math.hypot(x, z) >= 2 && Math.hypot(x, z) <= 5, dur: .3, fim() {} },
});

/* ---------- Cuidador ---------- */
// Tudo sai dos dados do animal: COMIDA diz o que come, cai diz se dá felpa. Bicho novo entra sozinho.
const RO_noCercado = (r, folga = 0) => J.mobs.filter(m => !m.d.mau && !m.oculto && m.p[0] >= r.area.x0 - folga && m.p[0] < r.area.x1 + 1 + folga && m.p[2] >= r.area.z0 - folga && m.p[2] < r.area.z1 + 1 + folga && Math.abs(m.p[1] - r.area.y) < 5), RO_felpaDe = m => !m.d.voa && m.d.cai.find(([k, , max]) => k === 'felpa' && max > 0), RO_adulto = m => !(m.filhote > 0);
RO_TIPOS.cuidador = {
  n: 'Cuidador', cor: '#ffd59a', vel: 2.3, tom: 1.05, slots: 9, precisaArea: true, op: { cria: '1', lote: '6' },
  reserva: k => Object.values(COMIDA).some(l => l.includes(k)) ? 16 : 0, frases: { esperando: 'Todos cuidados. Ele confere de novo sozinho.', trabalhando: 'Tosa, recolhe e alimenta quem está no cercado.' },
  decidir(r) {
    const v = r._, l = RO_noCercado(r), todos = RO_noCercado(r, 1), perto = q => q.sort((a, b) => RO_dist(...a.p, r.p) - RO_dist(...b.p, r.p))[0], vai = (a, m) => { v.quem = m; return { a, p: m.p.map(Math.floor) }; }, livre = m => !(v.nao?.get(m) > RO.t); v.nao ??= new WeakMap(); let falta = false;
    const la = !RO_T(r).semTosa && perto(l.filter(m => RO_felpaDe(m) && RO_adulto(m) && !(m.pelado > 0) && livre(m))); if (la) return RO_cabe(r.slots, [['felpa', 5]]) ? vai('tosar', la) : RO_descarregar(r) || 'bau_cheio';
    const o = perto(J.solto.filter(o => o.id > 4 && RO_naArea(r, Math.floor(o.p[0]), Math.floor(o.p[2])) && Math.abs(o.p[1] - r.area.y) < 4 && livre(o) && guardar(r.slots.map(s => s && { ...s }), { ...o.s }) < o.s.n)); if (o) return vai('juntar', o);
    if (r.op.cria && !rebanhoCheio()) for (const t of new Set(l.map(m => m.t))) {
      const seus = l.filter(m => m.t === t), come = COMIDA[t]; if (!come || todos.filter(m => m.t === t).length >= r.op.lote * (RO_T(r).lote || 1)) continue; /* o encostado na cerca também conta */ const fome = seus.filter(m => RO_adulto(m) && !(m.amor > 0) && !(m.cria > 0)), amando = seus.some(m => m.amor > 0); if (fome.length + (amando ? 1 : 0) < 2) continue;
      const k = come.find(k => RO_tem(r, k)); if (k) { const m = perto(fome.filter(livre)); if (m) return { ...vai('tratar', m), k }; continue; } const b = RO_bau(r), kb = b && come.find(k => contar(b, k)); if (kb && RO_vagas(r)) return { a: 'abastecer', p: deChave(r.bau), k: kb, n: 12 }; falta = true;
    }
    return RO_descarregar(r) || (falta ? 'sem_comida' : 'esperando');
  },
  ficha: r => [['No cercado', r.area ? RO_noCercado(r).length / 12 : 0, r.area ? `${RO_noCercado(r).length} animais` : '']],
  opcoes: r => [['cria', 'Criar filhotes', [['1', 'Sim'], ['', 'Não']]], ['lote', 'Até quantos de cada', [4, 6, 8, 12].map(n => [String(n), String(n * (RO_T(r).lote || 1))])]],
};
// O alvo anda: a rota segue o animal, e quem fugiu do cercado ou sumiu é deixado para depois.
const RO_doBicho = vivo => ({ alc: 1.8, segue(r, f) { const m = r._.quem; if (!m || !vivo().includes(m) || !RO_naArea(r, Math.floor(m.p[0]), Math.floor(m.p[2]))) return null; f.d ??= RO.t + 14; if (RO.t > f.d) { r._.nao?.set(m, RO.t + 20); return null; } return m.p.map(Math.floor); } });
const RO_junto = (r, m) => m && RO_dist(...m.p, r.p) < 3;
Object.assign(RO_ACOES, {
  tosar: { ...RO_doBicho(() => J.mobs), dur: 1.5, gasto: .6, durante(r, f, dt) { const m = r._.quem; if (!m) return; RO_virar(r, m.p[0], m.p[2], dt); if (Math.random() < dt * 14) part(m.p[0] + sorte(-.3, .3), m.p[1] + m.h * .7, m.p[2] + sorte(-.3, .3), C.creme, { v: [sorte(-.8, .8), sorte(.6, 1.6), sorte(-.8, .8)], vida: .7, tam: .09, g: 4 }); },
    fim(r) { const m = r._.quem, q = m && J.mobs.includes(m) && RO_felpaDe(m); if (!q || !RO_adulto(m) || m.pelado > 0 || !RO_junto(r, m)) return; const a = Math.max(1, q[1]), l = [['felpa', a + (Math.random() * (q[2] - a + 1) | 0)]]; if (!RO_cabe(r.slots, l)) return; m.pelado = RO_T(r).pelado || 200; m.manso = true; RO_por(r, l); RO_som(r.p, v => Som.chiado(3000, .18, .25 * v)); } },
  tratar: { ...RO_doBicho(() => J.mobs), dur: 1.3, gasto: .4, durante(r, f, dt) { const m = r._.quem; if (m) RO_virar(r, m.p[0], m.p[2], dt); },
    fim(r, { k }) { const m = r._.quem; if (!m || !J.mobs.includes(m) || m.amor > 0 || m.cria > 0 || !RO_adulto(m) || !COMIDA[m.t]?.includes(k) || !RO_tem(r, k) || !RO_junto(r, m)) return; tirar(r.slots, k, 1); m.amor = 30; m.manso = true; coracoes(m); RO_som(r.p, v => Som.tom(m.d.voz[0], m.d.voz[1], .25, .2 * v, 'triangle')); } },
  juntar: { ...RO_doBicho(() => J.solto), dur: .6, gasto: .2, fim(r) { const o = r._.quem, i = J.solto.indexOf(o); if (i < 0 || !RO_junto(r, o)) return; const n = guardar(r.slots, o.s); if (n) o.s.n = n; else J.solto.splice(i, 1); RO_som(r.p, v => Som.tom(500, 900, .07, .14 * v)); } },
});
