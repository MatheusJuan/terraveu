/* ====================== ROBÔS: OFÍCIOS ====================== */
// Cada tipo: nome, cor, corpo (voa, vel, tom da voz), espaços, o que guarda para si (reserva) e decidir(r): a próxima tarefa ou o estado em que fica.
// Uma tarefa é só { a: ação, p: alvo }: cabe no salvamento e é conferida de novo na conclusão, porque o mundo pode ter mudado.
const RO_TIPOS = {};
// Visita a área coluna a coluna, de cima para baixo. f(x, y, z, id) devolvendo true passa para a próxima coluna.
function RO_varrer(r, alto, baixo, f) { const a = r.area; for (let x = a.x0; x <= a.x1; x++) for (let z = a.z0; z <= a.z1; z++) for (let y = a.y + alto; y >= a.y - baixo; y--) { const id = J.m.get(x, y, z); if (id && f(x, y, z, id)) break; } }
const RO_perto = (r, l) => { let m = null, d = 1e9; for (const p of l) { const q = RO_dist(p[0], p[1], p[2], r.p); if (q < d) { d = q; m = p; } } return m; };
const RO_lascas = (p, cor, n, o = {}) => { for (let i = 0; i < n; i++) part(p[0] + sorte(.2, .8), p[1] + sorte(.1, .7), p[2] + sorte(.2, .8), cor, { v: [sorte(-1, 1), sorte(.6, 2), sorte(-1, 1)], vida: .6, tam: .07, ...o }); };

/* ---------- Semeador ---------- */
const RO_SEMENTES = () => Object.fromEntries(Object.entries(CULTURAS).map(([c, d]) => [d.semente, c]));
// O que a planta madura dá, sem mexer em nada. Mesma conta de colher(), da fazenda, sem as missões e o recado, que são de quem colhe à mão.
function RO_colheita(x, y, z, c) {
  const C_ = CULTURAS[c], adubada = !!blocos[J.m.get(x, y - 1, z)].adubo, q = qualidade((J.plantas.get(chaveDe(x, y, z))?.p || 0) + (adubada ? 2 : 0)), n = C_.qtd[0] + (Math.random() * (C_.qtd[1] - C_.qtd[0] + 1) | 0) + q;
  return [[C_.fruto + SUFIXO[q], n], ...(C_.semente !== C_.fruto ? [[C_.semente, 1 + (q === 2 ? 1 : 0)]] : q === 2 ? [[C_.fruto, 1]] : [])];
}
const RO_TANQUE = 12;
// Água mais perto da estação, conferida de tempos em tempos.
function RO_agua(r) {
  const v = r._; if (RO.t < (v.aguaT || 0)) return v.agua; v.aguaT = RO.t + 12; v.agua = null; let d = 15; const [X, Y, Z] = r.e;
  for (let x = X - 14; x <= X + 14; x++) for (let z = Z - 14; z <= Z + 14; z++) for (let y = Y + 3; y >= Y - 6; y--) if (NIVEL[J.m.get(x, y, z)]) { const q = Math.hypot(x - X, z - Z); if (q < d && !SOLIDO[J.m.get(x, y + 1, z)]) { d = q; v.agua = [x, y, z]; } break; } return v.agua;
}
RO_TIPOS.semeador = {
  n: 'Semeador', cor: '#7ff0cf', voa: true, vel: 2.6, tom: 1.25, slots: 9, precisaArea: true, op: { cultura: '' },
  reserva: k => RO_SEMENTES()[k] ? 16 : 0,
  decidir(r) {
    const prontas = [], vazias = [], verdes = []; let foge = false;
    RO_varrer(r, 4, 4, (x, y, z, id) => {
      const b = blocos[id]; if (b.cultura) { RO_foge(r, [x, y, z]) ? foge = true : (b.cultura.e === 3 ? prontas : verdes).push([x, y, z]); return true; }
      if (b.arada && !J.m.get(x, y + 1, z)) { RO_foge(r, [x, y + 1, z]) ? foge = true : vazias.push([x, y + 1, z]); return true; } return SOLIDO[id];
    });
    // Numa horta grande sempre há algo maduro: a cada oito tarefas a rega passa na frente.
    const v_ = r._, rega = () => { v_.semRega = 0; if (RO_T(r).tanque === 0) return null; const s = RO_perto(r, verdes.filter(([x, y, z]) => !molhado(x, y - 1, z))); if (!s) return null; if (r.agua > 0) return { a: 'regar', p: s }; const f = RO_agua(r); return f && !RO_foge(r, f) ? { a: 'encher', p: f } : null; };
    if ((v_.semRega = (v_.semRega || 0) + 1) > 8) { const q = rega(); if (q) return q; }
    const p = RO_perto(r, prontas); if (p) return RO_vagas(r) < 2 && !RO_cabe(r.slots, RO_colheita(...p, blocos[J.m.get(...p)].cultura.c)) ? RO_descarregar(r) || 'bau_cheio' : { a: 'colher', p };
    const v = RO_perto(r, vazias); let falta = false;
    if (v) {
      const S = RO_SEMENTES(), quer = r.op.cultura && CULTURAS[r.op.cultura].semente, tem = quer ? RO_tem(r, quer) && quer : Object.keys(S).filter(k => RO_tem(r, k)).sort((a, b) => RO_tem(r, b) - RO_tem(r, a))[0];
      if (tem) return { a: 'plantar', p: v, k: tem };
      const b = RO_bau(r), k = b && (quer ? contar(b, quer) && quer : Object.keys(S).find(k => contar(b, k))); if (k && RO_vagas(r)) return { a: 'abastecer', p: deChave(r.bau), k, n: 16 }; falta = true;
    }
    return rega() || RO_descarregar(r) || (falta ? 'sem_semente' : foge ? 'bloqueado' : 'esperando');
  },
  ficha: r => RO_T(r).tanque === 0 ? [] : [['Tanque', r.agua / (RO_T(r).tanque || RO_TANQUE), `${r.agua} de ${RO_T(r).tanque || RO_TANQUE} regas${r.agua || RO_agua(r) ? '' : ' · sem água por perto'}`]],
  opcoes: r => [['cultura', 'Plantar', [['', 'O que tiver'], ...Object.entries(CULTURAS).map(([c, d]) => [c, d.n])]]],
};
Object.assign(RO_ACOES, {
  colher: { cima: true, dur: 1.1, gasto: .6, fim(r, { p: [x, y, z] }) {
    const cu = blocos[J.m.get(x, y, z)].cultura; if (cu?.e !== 3) return; const l = RO_colheita(x, y, z, cu.c); if (!RO_cabe(r.slots, l)) return;
    const solo = J.m.get(x, y - 1, z), k = chaveDe(x, y, z); if (blocos[solo].adubo) por(x, y - 1, z, terraDe(molhado(x, y - 1, z), false), false);
    por(x, y, z, 0, false); J.plantas.delete(k); J.cresce.delete(k); RO_por(r, l); RO_lascas([x, y, z], [.9, .75, .3], 6); RO_som(r.p, v => Som.chiado(3200, .16, .3 * v));
  } },
  plantar: { cima: true, dur: .9, gasto: .5, fim(r, { p: [x, y, z], k }) {
    const c = RO_SEMENTES()[k]; if (!c || J.m.get(x, y, z) || !ehArada(J.m.get(x, y - 1, z)) || !RO_tem(r, k)) return; tirar(r.slots, k, 1);
    por(x, y, z, B[CULTURAS[c].bloco + '0'], false); const q = chaveDe(x, y, z), solo = chaveDe(x, y - 1, z); J.plantas.delete(q); J.cresce.set(q, 50); J.solo.set(solo, J.solo.get(solo) || 0); RO_som(r.p, v => Som.chiado(800, .12, .35 * v));
  } },
  regar: { cima: true, dur: 1.3, gasto: .5, durante(r, { p: [x, , z] }, dt) { const q = RO_T(r).rega || 1; if (Math.random() < dt * 40 * q) part(x + sorte(.4 - q, .6 + q), r.p[1] + .1, z + sorte(.4 - q, .6 + q), [.6, .8, 1], { v: [0, -1.5, 0], g: 8, vida: .45, tam: .05, brilho: .2 }); },
    fim(r, { p: [x, y, z] }) { if (r.agua <= 0) return; r.agua--; const q = RO_T(r).rega || 1; for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) { const id = J.m.get(x + a, y - 1, z + b); if (!ehArada(id)) continue; J.solo.set(chaveDe(x + a, y - 1, z + b), 120); const n = terraDe(true, blocos[id].adubo); if (n !== id) por(x + a, y - 1, z + b, n, false); } RO_som(r.p, v => Som.chiado(2500, .3, .2 * v)); } },
  encher: { cima: true, dur: 1.6, gasto: .3, fim(r, { p }) { if (NIVEL[J.m.get(...p)]) { r.agua = RO_T(r).tanque || RO_TANQUE; r._.semRega = 99; RO_som(r.p, v => Som.chiado(700, .4, .25 * v)); } } },
});

/* ---------- Lenhador ---------- */
// Árvore que pode ser cortada a partir da base do tronco: natural ou plantada por robô. A que o jogador pôs ou plantou fica de pé.
// As do Véu são reconhecidas pelos campos do bloco: arvore e tronco juntos. Só arvore também marca cristal gigante, trilho, vagonete e planta tóxica.
const RO_veu = id => blocos[id].arvore && blocos[id].tronco ? blocos[id].arvore : '';
function RO_arvore(x, y, z) {
  const id = J.m.get(x, y, z), veu = RO_veu(id); if (veu) { const l = itens['muda_' + veu] /* o Lume-gigante não tem muda: fica de pé */ && (!posto(x, y, z) || RO.mudas.has(chaveDe(x, y, z))) && arvoreDoVeu(x, y, z); return l ? { troncos: l, folhas: [], id, veu, muda: 'muda_' + veu } : null; }
  if (RO.mudas.has(chaveDe(x, y, z))) {
    const troncos = [0, 1, 2, 3].map(h => [x, y + h, z]), folhas = []; if (!troncos.every(t => J.m.get(...t) === B.tronco_mar)) return null;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let h = 2; h <= 4; h++) if (Math.abs(a) + Math.abs(b) + Math.abs(h - 3) <= 3 && [B.folha_mar, B.folha_fruta].includes(J.m.get(x + a, y + h, z + b))) folhas.push([x + a, y + h, z + b]);
    return { troncos, folhas, id, muda: 'muda_fruta' }; // no desenho de brotarArvore
  }
  const a = acharArvore(x, y, z, id); return a && a.troncos.length >= 3 ? { ...a, id, muda: 'muda_fruta' } : null; // acharArvore já ignora tronco posto à mão
}
// O que a árvore solta além da madeira. Na antiga, as mesmas chances da folha quebrada à mão; na do Véu, a lista do próprio jogo.
const RO_solta = a => { const n = c => a.folhas.reduce(q => q + (Math.random() < c), 0); return (a.veu ? presentesDe(a.veu) : [['graveto', n(.1)], ['bagas', n(.05)], ['muda_fruta', n(.025)]]).filter(q => q[1]); };
// Solo de verdade: o que se cava com a pá, menos canteiro. Vale para areia, cinza, limo e os chãos de fronteira, sem lista de nomes.
const RO_solo = id => { const b = blocos[id]; return b.ferr === 'pa' && !!Nucleo.OP[id] && !b.arada; }, RO_vazio = (x, y, z) => { const id = J.m.get(x, y, z), b = blocos[id]; return !id || !!b.troca && !NIVEL[id] && !(itens[b.k] && posto(x, y, z)); }; // mato vale como vazio; musgo-lume posto pelo jogador, não
const RO_podePlantar = (x, y, z) => RO_vazio(x, y, z) && RO_solo(J.m.get(x, y - 1, z)), RO_ehMuda = k => k === 'muda_fruta' || !!blocos[itens[k]?.bloco]?.muda;
// A madeira do corte. Com a chave ligada, o Serrador entrega em tábuas, na conta exata da receita de sempre; tronco sem receita de tábua sai como é.
const RO_madeira = (r, a) => { const k = blocos[a.id].drop, n = a.troncos.length, t = RO_T(r).serra && r.op.tabua && receitas.find(q => q.k === 'tabua' && q.usa[k]); return [t ? ['tabua', n / t.usa[k] * t.n] : [k, n]]; };
RO_TIPOS.lenhador = {
  n: 'Lenhador', cor: '#ff9a3c', vel: 2, tom: .7, slots: 9, precisaArea: true, op: { replanta: '1' },
  reserva: k => RO_ehMuda(k) ? 8 : 0,
  decidir(r) {
    const v = r._, bases = []; let foge = false; v.nao ??= new Map();
    if (r.op.replanta && r.falta.length) {
      // Cada toco guarda a espécie dele: [x, y, z, muda]. Vale o mais perto que já tem muda, na bagagem ou no baú.
      r.falta = r.falta.filter(p => RO_podePlantar(p[0], p[1], p[2])); const l = r.falta.filter(p => !RO_foge(r, p.slice(0, 3))), p = RO_perto(r, l.filter(p => RO_tem(r, p[3])));
      if (p) return { a: 'mudar', p: p.slice(0, 3), k: p[3] }; const b = RO_bau(r), q = b && RO_vagas(r) && l.find(p => contar(b, p[3])); if (q) return { a: 'abastecer', p: deChave(r.bau), k: q[3], n: 4 };
    }
    RO_varrer(r, 6, 6, (x, y, z, id) => { if (!RO_veu(id) && (FOLHAS_DE[madeiraDe(id)] === undefined || FOLHAS_DE[madeiraDe(J.m.get(x, y - 1, z))] !== undefined)) return false; const p = [x, y, z]; if ((v.nao.get(String(p)) || 0) > RO.t) return true; RO_foge(r, p) ? foge = true : bases.push(p); return true; });
    while (bases.length) {
      const p = RO_perto(r, bases), a = RO_arvore(...p); bases.splice(bases.indexOf(p), 1); if (!a) { v.nao.set(String(p), RO.t + 30); continue; }
      if (!RO_cabe(r.slots, [...RO_madeira(r, a), ['graveto', 6], ['bagas', 3], [a.muda, 3], ...(a.veu ? [['muda_fruta', 1], ['tronco_mar_musgo', 1], ['tronco_rubro_musgo', 1]] : [])])) return RO_descarregar(r) || 'bau_cheio'; return { a: 'cortar', p, dur: 2 + a.troncos.length * .9, gasto: 2 + a.troncos.length * .5, ...(a.veu === 'bulbeira' && { folga: 1.3 }) }; // o tronco da Bulbeira passa do bloco: ele corta pela quina
    }
    return RO_descarregar(r) || (r.op.replanta && r.falta.length ? 'sem_muda' : foge ? 'bloqueado' : 'esperando');
  },
  ficha: r => [['Tocos para replantar', 0, String(r.falta.length)]],
  opcoes: r => [['replanta', 'Replantar', [['1', 'Sim'], ['', 'Não']]], ...(RO_T(r).serra ? [['tabua', 'Entregar em tábuas', [['', 'Não'], ['1', 'Sim']]]] : [])],
};
Object.assign(RO_ACOES, {
  cortar: { alc: 1.6, durante(r, f, dt) { const v = r._; if ((v.lasca = (v.lasca || 0) - dt) > 0) return; v.lasca = .16; const [x, y, z] = f.p, id = J.m.get(x, y, z); if (!id) return; if (RO_dist(...r.p, J.j.p) < 30) estilhaco(x, y, z, id, 2, [Math.sign(r.p[0] - x - .5), 0, Math.sign(r.p[2] - z - .5)]); RO_som(r.p, q => Som.chiado(900 + Math.random() * 300, .13, .2 * q, 2)); },
    fim(r, { p: [x, y, z] }) {
      const a = RO_arvore(x, y, z); if (!a) return; const l = [...RO_madeira(r, a), ...RO_solta(a)], perto = RO_dist(...r.p, J.j.p) < 48;
      if (!RO_cabe(r.slots, l)) return; const base = Math.min(...a.troncos.map(t => t[1])), chaves = new Set(), pecas = [];
      if (a.veu && perto) { tombarDoVeu(a.troncos, r.p, 0); RO_som(r.p, v => Som.tom(90, 45, 1.1, .3 * v, 'sawtooth')); } // sai inteira, com a cena da queda: o caule que sobrasse seria uma parede invisível
      else for (const [X, Y, Z] of [...a.troncos, ...a.folhas]) { pecas.push([X - x, Y - base, Z - z, J.m.get(X, Y, Z)]); por(X, Y, Z, 0, false); for (const [u, w] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) chaves.add(chave(X + u >> 4, Z + w >> 4)); }
      if (!a.veu && perto) { remalhar(chaves); const dx = x + .5 - r.p[0], dz = z + .5 - r.p[2]; J.quedas.push({ o: [x + .5, base, z + .5], dir: Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dz) || 1], pecas, t: 0, madeira: 0, tronco: madeiraDe(a.id), folhas: 0 }); RO_som(r.p, v => Som.tom(90, 45, 1.1, .3 * v, 'sawtooth')); } // só a cena da queda: a madeira já está com o robô
      RO_por(r, l); if (r.falta.length < 40) r.falta.push([x, base, z, a.muda]); r._.pensa = 1.7; // espera a árvore cair antes de mexer no toco
    } },
  mudar: { alc: 1.6, dur: 1.2, gasto: .6, fim(r, { p: [x, y, z], k }) {
    if (!RO_podePlantar(x, y, z) || !RO_ehMuda(k) || !RO_tem(r, k)) return; tirar(r.slots, k, 1); por(x, y, z, itens[k].bloco, false); J.cresce.set(chaveDe(x, y, z), 240 * (RO_T(r).broto || 1)); RO.mudas.add(chaveDe(x, y, z)); r.falta = r.falta.filter(q => q[0] !== x || q[1] !== y || q[2] !== z); RO_som(r.p, v => Som.chiado(800, .12, .35 * v));
  } },
});

/* ---------- Sentinela ---------- */
const RO_VISTA = 12, RO_TIRO = 7.5, RO_DANO = 2.5; // enxerga, atira e quanto tira: perto de um sexto do dano da lâmina Mk I por segundo
RO_TIPOS.sentinela = {
  n: 'Sentinela', cor: '#59c8ff', vel: 4.4, tom: 1, slots: 0, vida: 24, vista: RO_VISTA, tiro: RO_TIRO, ritmo: 1.2, acompanha: true, op: { modo: 'seguir' },
  decidir: () => 'esperando',
  // Cuida de tudo sozinha, menos da recarga, que é a de todos.
  passo(r, dt, doca) {
    const v = r._, j = RO_dono(r); v.dor = Math.max(0, (v.dor || 0) - dt); r.dor = v.dor;
    if (v.salto) { RO_pular(r, dt); return true; }
    if (r.bat <= 0 && !doca) return false; // sem força ela para onde está, como os outros
    if (doca && r.vida < this.vida) { const q = Math.min(dt * .5, this.vida - r.vida, r.bat); r.vida += q; r.bat -= q * .6; if (r.vida >= this.vida * .7) v.caida = false; else v.caida = true; }
    if (v.caida && doca) { r.tarefa = null; if (r.bat >= RO_reserva(r)) { RO_estado(r, 'reparando'); return true; } v.recarga = true; return false; }
    if (v.recarga || !r.lig) return !doca && RO_recuar(r, dt);
    if (r.bat < 12 && !(doca && r.bat > 90)) { v.recarga = true; return !doca && RO_recuar(r, dt); }
    r.bat = Math.max(0, r.bat - dt * (doca ? 0 : .04)); r.tarefa = null; const guarda = r.op.modo === 'guardar', centro = guarda ? RO_doca(r) : j.p;
    if (!guarda && RO_dist(...r.p, j.p) > 60) { if (!doca) return RO_recuar(r, dt); RO_estado(r, 'esperando'); return true; }
    if ((v.olhaT = (v.olhaT || 0) - dt) <= 0) { v.olhaT = .35; v.mob = RO_hostil(r, centro); }
    let m = v.mob; if (m && (!J.mobs.includes(m) || RO_dist(...m.p, centro) > this.vista + 3)) m = v.mob = null; RO_apanhar(r); if (r.vida <= 0) return true; v.tiroT = (v.tiroT || 0) - dt;
    if (m) {
      const d = RO_dist(...m.p, r.p), ve = d < this.tiro && RO_linha(r, m); RO_estado(r, 'lutando');
      if (ve) { r.anda = 0; v.rota = null; RO_virar(r, m.p[0], m.p[2], dt); if (v.tiroT <= 0) { v.tiroT = this.ritmo; r.bat = Math.max(0, r.bat - .8); v.coice = 1; RO.tiros.push({ r, m, de: [r.p[0], r.p[1] + .62, r.p[2]], t: 0 }); RO_som(r.p, q => { Som.tom(980, 320, .12, .2 * q, 'square'); Som.chiado(2600, .06, .14 * q); }); } return true; }
      return RO_seguir(r, m.p, this.tiro - 2.5, dt, true), true;
    }
    RO_estado(r, guarda ? 'guarda' : 'seguindo'); if (guarda) { if (doca) { r.anda = 0; return true; } return RO_seguir(r, RO_doca(r), 0, dt), true; }
    const [onde, longe] = RO_aoLado(r, j); RO_seguir(r, onde, longe, dt); return true;
  },
  ficha: r => [['Carcaça', r.vida / RO_T(r).vida, `${Math.ceil(r.vida)} de ${RO_T(r).vida}`]],
  opcoes: () => [['modo', 'Tarefa', [['seguir', 'Acompanhar'], ['guardar', 'Guardar a estação']]]],
};
// Hostil mais perto de quem ela protege. Chefe só quando não há outro: ela ajuda, não segura a luta.
function RO_hostil(r, c) { if (J.criativo) return null; let m = null, d = RO_T(r).vista; for (const o of J.mobs) { if (!o.d.mau || o.oculto) continue; /* camuflada: ela não denuncia */ const q = RO_dist(...o.p, c) + (o.d.chefe ? 6 : 0); if (q < d) { d = q; m = o; } } return m; }
const RO_linha = (r, m) => { const o = [r.p[0], r.p[1] + .6, r.p[2]], q = [m.p[0] - o[0], m.p[1] + m.h * .5 - o[1], m.p[2] - o[2]], n = Math.hypot(...q) || 1; return !mirar(o, q.map(v => v / n), n - .3); };
// Tiro que acerta: metade do XP se for o golpe final, e quase nada contra chefe.
function RO_acertar(r, m) {
  if (!J.mobs.includes(m)) return; const d = RO_DANO * (m.d.chefe ? .4 : 1), a = Math.atan2(m.p[0] - r.p[0], m.p[2] - r.p[2]); if (m.vida - d <= 0) m.d = Object.create(m.d, { xp: { value: Math.floor(m.d.xp / 2) } }); ferirMob(m, d, Math.sin(a) * 2, Math.cos(a) * 2);
}
function RO_tiros(dt) { RO.tiros = RO.tiros.filter(s => { s.t += dt / .16; if (s.t < 1) return true; if (RO.lista.includes(s.r)) RO_acertar(s.r, s.m); RO_lascas([s.m.p[0] - .5, s.m.p[1] + .2, s.m.p[2] - .5], [.4, 1.6, 2.6], 4, { brilho: 1.2, vida: .3 }); return false; }); }
// Hostis só procuram o jogador: quem encosta nela, ou acerta nela um estilhaço, a machuca. O golpe gasto nela não vai no dono, menos o do chefe.
function RO_apanhar(r) {
  for (const m of J.mobs) if (m.d.mau && m.d.dano && m.espera <= 0 && Math.hypot(m.p[0] - r.p[0], m.p[2] - r.p[2]) < m.l + .8 && Math.abs(m.p[1] - r.p[1]) < 1.6) { if (m.d.chefe) { if ((r._.chefeT || 0) > RO.t) continue; r._.chefeT = RO.t + 1.2; } else m.espera = 1; m.bote = 1; RO_ferir(r, m.d.dano); }
  for (const p of J.proj) if (!p.meu && RO_dist(...p.p, [r.p[0], r.p[1] + .4, r.p[2]]) < .65) { p.vida = 0; RO_ferir(r, p.dano); }
}
function RO_ferir(r, d) {
  const v = r._; if (v.dor > .25 || v.salto) return; r.vida -= d; v.dor = .45; RO_som(r.p, q => { Som.chiado(1800, .14, .35 * q, 3); Som.tom(300, 160, .14, .22 * q, 'square'); }); RO_lascas([r.p[0] - .5, r.p[1], r.p[2] - .5], [2.2, 1.4, .4], 6, { brilho: 1 });
  if (r.vida > 0) return; r.vida = 0; for (let i = 0; i < 14; i++) part(r.p[0] + sorte(-.3, .3), r.p[1] + sorte(.7), r.p[2] + sorte(-.3, .3), [.35, .36, .42], { v: [sorte(-.6, .6), sorte(.6, 1.6), sorte(-.6, .6)], g: 0, vida: 1.3, tam: .2 }); v.caida = true; v.mob = null; r.p = RO_doca(r); v.rota = null; r.anda = 0; RO_estado(r, 'reparando'); recado('A Sentinela caiu e voltou para a estação');
}
// Um quadro do pulo.
function RO_pular(r, dt) { const v = r._, s = v.salto; s.t += dt / s.dur; const k = Math.min(1, s.t); r.p = s.de.map((q, i) => q + (s.ate[i] - q) * k + (i === 1 ? Math.sin(k * Math.PI) * s.alto : 0)); r.anda = 0; RO_virar(r, s.ate[0], s.ate[2], dt); if (Math.random() < dt * 40) part(r.p[0] + sorte(-.1, .1), r.p[1], r.p[2] + sorte(-.1, .1), [.5, 1.6, 2.4], { v: [0, -2, 0], g: 0, vida: .3, tam: .09, brilho: 1.2 }); if (k >= 1) { v.salto = null; r.chao = true; } else r.chao = false; }
// Pulo a jato, para alcançar o dono ou voltar: evita que ela se perca ou fique presa.
function RO_saltar(r, ate) { const d = RO_dist(...ate, r.p), v = r._; v.salto = { de: [...r.p], ate, t: 0, dur: .5 + Math.min(1.6, d * .05), alto: 1.6 + Math.min(6, d * .16) }; v.rota = null; r.bat = Math.max(0, r.bat - 1.5); RO_som(r.p, q => { Som.chiado(900, .5, .3 * q, 1, 'lowpass'); Som.tom(140, 520, .35, .14 * q, 'sawtooth'); }); }
function RO_recuar(r, dt) {
  const v = r._; if (!v.aRota || v.rk !== 'casa') { v.rk = 'casa'; v.i = 0; v.aRota = true; v.rota = RO_chunk(r.e[0], r.e[2]) && RO_dist(...r.p, r.e) < 20 ? RO_rota(r, r.e, (x, y, z) => x === r.e[0] && y === r.e[1] && z === r.e[2]) : null; }
  RO_estado(r, r.lig ? 'voltando' : 'desligado'); if (!v.rota) { v.aRota = false; v.rk = null; RO_saltar(r, RO_doca(r)); return true; } if (RO_andar(r, dt)) { v.aRota = false; v.rk = null; } return true;
}
// Chega perto de um ponto que se move. longe: até onde basta chegar.
function RO_seguir(r, p, longe, dt, luta) {
  const v = r._, d = Math.hypot(p[0] - r.p[0], p[1] - r.p[1], p[2] - r.p[2]); if (v.rk !== 'segue') { v.rk = 'segue'; v.rota = null; }
  if (d <= Math.max(longe, .15) || (!luta && longe && d < longe + 1.4 && !v.rota)) { v.rota = null; r.anda = 0; if (d < longe) RO_virar(r, p[0], p[2], dt * .4); return; }
  if ((!v.rota || RO_dist(...p, v.ate) > 1.8) && (v.rotaT || 0) < RO.t) {
    v.rotaT = RO.t + .5; v.ate = [...p]; v.i = 0; const a = p.map((q, i) => Math.floor(q + (i === 1 ? .1 : 0)));
    v.rota = d < 16 ? RO_rota(r, a, longe ? (x, y, z) => RO_dist(x, y, z, a) <= longe && (x !== a[0] || z !== a[2]) : (x, y, z) => x === a[0] && y === a[1] && z === a[2]) : null;
    if (!v.rota && !luta) { v.semCaminho = (v.semCaminho || 0) + 1; if (d > 5 && v.semCaminho > 1) { const q = RO_pouso(p); if (q) { v.semCaminho = 0; return RO_saltar(r, q); } } } else v.semCaminho = 0;
  }
  if (v.rota) RO_andar(r, dt, RO_TIPOS[r.t].vel * (d > 3.5 ? 1.45 : 1)); else r.anda = 0;
}
// Lugar ao lado do dono, pelo rumo em que ele anda: atrás ela ficaria escondida. Olhar em volta parado não a faz correr.
function RO_aoLado(r, j) {
  const v = r._, n = Math.hypot(j.v?.[0] || 0, j.v?.[2] || 0); if (n > 1) v.rumo = [j.v[0] / n, j.v[2] / n]; if (!v.rumo) return [j.p, 2.4]; const vai = n > 1 ? 2 : .4; // com o dono andando, mira adiante para não ficar para trás
  for (const s of [v.lado || 1, -(v.lado || 1)]) { const q = [j.p[0] - v.rumo[1] * s * 1.7 + v.rumo[0] * vai, j.p[1], j.p[2] + v.rumo[0] * s * 1.7 + v.rumo[1] * vai], c = q.map((k, i) => Math.floor(k + (i === 1 ? .1 : 0))); if (RO_livre(r, ...c) && RO_pisa(...c)) { v.lado = s; return [q, 0]; } } return [j.p, 2.4];
}
// Chão livre perto de um ponto, para pousar o pulo.
function RO_pouso(p) { const [X, Y, Z] = p.map(Math.floor); for (let R_ = 2; R_ <= 4; R_++) for (let a = 0; a < 8; a++) for (const dy of [0, 1, -1, 2, -2]) { const x = X + Math.round(Math.cos(a * .785) * R_), z = Z + Math.round(Math.sin(a * .785) * R_), y = Y + dy, id = J.m.get(x, y, z); if (!SOLIDO[id] && !NIVEL[id] && !LAVA[id] && !SOLIDO[J.m.get(x, y + 1, z)] && RO_pisa(x, y, z)) return [x + .5, y - 1 + RO_topo(x, y - 1, z), z + .5]; } return null; }
