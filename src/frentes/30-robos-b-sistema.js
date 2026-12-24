/* ====================== ROBÔS: SISTEMA COMUM ====================== */
// Um robô é um objeto do mundo, ligado a uma estação, com dono, bateria, inventário, área e baú. Cada tipo é uma entrada
// em RO_TIPOS (30-robos-c-tarefas.js): aqui ficam só movimento, energia, estados, salvamento e a ligação com o jogo.
// Os itens trocam de mãos num instante só, no fim da tarefa (RO_ACOES[a].fim): salvar no meio não duplica nem perde nada.
const RO = { lista: [], mudas: new Set(), tiros: [], mira: null, mostra: null, t: 0, tD: 0 };
const RO_MAX = 6, RO_BAT = 100, RO_CARGA = 9, RO_PASSO = .12, RO_PISO = 3 / 16; // robôs ligados por dono, bateria, carga por segundo, gasto por bloco andado, altura da mesa da estação
// nome, frase da tela, cor do visor ('' é a do tipo), rosto e se é um problema para o dono resolver.
const RO_ESTADOS = {
  trabalhando: ['Trabalhando', '', '', 'feliz'], esperando: ['Esperando', 'Nada para fazer agora.', '', 'calmo'], guarda: ['De guarda', 'Cuida do que chegar a até 12 blocos da estação.', '', 'calmo'], seguindo: ['Acompanhando', '', '', 'feliz'], lutando: ['Em combate', '', '#ff5a4a', 'bravo'],
  voltando: ['Voltando', 'A caminho da estação.', '#6fc4ff', 'calmo'], carregando: ['Carregando', 'Puxando energia pela estação.', '#6fe0a0', 'dorme'], reparando: ['Em reparo', 'Volta ao trabalho quando a carcaça estiver boa.', '#6fe0a0', 'dorme'], desligado: ['Desligado', 'Ligue para voltar ao trabalho.', '#8c93ab', 'dorme'],
  pronto: ['Serviço pronto', 'Terminou tudo o que foi pedido nesta área.', '#6fe0a0', 'feliz'],
  sem_bateria: ['Sem bateria', 'Parou no caminho. Use uma célula no robô ou recolha.', '#ff4d5e', 'fraco', 1], sem_energia: ['Estação sem energia', 'Ponha um gerador a até 4 blocos ou uma célula na estação.', '#ff4d5e', 'fraco', 1],
  sem_semente: ['Sem semente', 'Ponha sementes no robô ou no baú dele.', '#ffb03a', 'triste', 1], sem_muda: ['Sem muda', 'Ponha mudas no robô ou no baú dele para replantar.', '#ffb03a', 'triste', 1], sem_material: ['Sem material', 'Ponha o material no robô ou no baú dele.', '#ffb03a', 'triste', 1],
  bau_cheio: ['Baú cheio', 'Abra espaço no baú para ele continuar.', '#ffb03a', 'espanto', 1], sem_bau: ['Sem baú', 'Escolha um baú para ele guardar o que junta.', '#ffb03a', 'triste', 1], bloqueado: ['Bloqueado', 'Não achou caminho. Abra uma passagem de um bloco.', '#ff4d5e', 'tonto', 1], sem_agua: ['Sem água funda', 'A área precisa pegar um lago, com pelo menos 2 blocos de fundo.', '#ffb03a', 'triste', 1], sem_comida: ['Sem ração', 'Ponha o que estes animais comem no robô ou no baú dele.', '#ffb03a', 'triste', 1],
  sem_origem: ['Sem origem', 'Escolha de onde tirar os itens.', '#ffb03a', 'triste', 1], sem_destino: ['Sem destino', 'Escolha para onde levar os itens.', '#ffb03a', 'triste', 1], destino_cheio: ['Destino cheio', 'Abra espaço no destino para ele descarregar.', '#ffb03a', 'espanto', 1], sem_area: ['Sem área', 'Marque onde ele deve trabalhar.', '#ffb03a', 'triste', 1],
};
const RO_em = k => RO.lista.find(r => r.k === k), RO_dono = r => J.j; // um jogador por enquanto: com rede, só esta função muda
const RO_donoAqui = 'local', RO_ligados = dono => RO.lista.filter(r => r.lig && r.dono === dono).length;
const RO_vivo = r => (r._ = { pensa: sorte(.2, 1), evita: new Map(), rota: null, i: 0 }, r);
// O tipo do robô, já com a especialização dele. Sem nenhuma, é o próprio RO_TIPOS.
const RO_feitos = {}, RO_T = r => { const T = RO_TIPOS[r.t], e = OF_ESP[r.t]?.[r.esp]; return e ? RO_feitos[r.t + r.esp] ??= Object.assign(Object.create(T), e.muda, { esp: e, tempo: e.tempo, gasto: e.gasto, sem: e.sem, op: { ...T.op, ...e.op } }) : T; };
const RO_doca = r => [r.e[0] + .5, r.e[1] + RO_PISO, r.e[2] + .5], RO_naDoca = r => Math.hypot(r.p[0] - r.e[0] - .5, r.p[1] - r.e[1] - RO_PISO, r.p[2] - r.e[2] - .5) < .12;
const RO_criar = (t, e, o) => { const T = RO_T({ t, ...o }), r = RO_vivo({ t, k: e.join(), e: [...e], p: [0, 0, 0], yaw: 0, bat: 50, vida: T.vida || 0, slots: Array(T.slots).fill(null), cel: [null], area: null, bau: null, de: null, para: null, lig: true, op: { ...T.op }, dono: RO_donoAqui, est: 'esperando', tarefa: null, falta: [], agua: 0, ...o }); r.p = RO_doca(r); RO.lista.push(r); J.mudou = true; return r; };
// Som com distância: quem está longe não ouve o robô trabalhar.
function RO_som(p, f) { const o = J.j.p, v = 1 - Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) / 20; if (v > 0) f(v * v); }
function RO_estado(r, est) {
  if (r.est === est) return; const era = RO_ESTADOS[r.est]?.[4], agora = RO_ESTADOS[est][4], g = RO_TIPOS[r.t].tom || 1; r.est = est; r._.desde = RO.t; J.mudou = true;
  if (agora) RO_som(r.p, v => { Som.tom(420 * g, 300 * g, .16, .2 * v, 'square'); Som.tom(300 * g, 220 * g, .22, .2 * v, 'square', .17); });
  else if (est === 'carregando') RO_som(r.p, v => Som.tom(360 * g, 760 * g, .3, .14 * v, 'triangle')); else if (era || est === 'lutando') RO_som(r.p, v => { Som.tom(620 * g, 900 * g, .09, .15 * v, 'triangle'); Som.tom(900 * g, 1240 * g, .12, .15 * v, 'triangle', .1); });
}

/* ---------- mundo carregado ---------- */
const RO_chunk = (x, z) => !!J.m.chunk(Math.floor(x) >> 4, Math.floor(z) >> 4);
// Fora do que está carregado tudo parece rocha: o robô para, como o gerador e a plantação, até a estação, a área e o baú voltarem.
function RO_ativo(r) {
  if (!RO_chunk(r.p[0], r.p[2])) return false; if (RO_TIPOS[r.t].acompanha) return true;
  const a = r.area;
  for (const k of [r.bau, r.de, r.para]) if (k) { const b = k.split(','); if (!RO_chunk(b[0], b[2])) return false; }
  return RO_chunk(r.e[0], r.e[2]) && (!a || RO_chunk(a.x0, a.z0) && RO_chunk(a.x1, a.z0) && RO_chunk(a.x0, a.z1) && RO_chunk(a.x1, a.z1) && RO_chunk((a.x0 + a.x1) / 2, (a.z0 + a.z1) / 2));
}
const RO_naArea = (r, x, z) => !!r.area && x >= r.area.x0 && x <= r.area.x1 && z >= r.area.z0 && z <= r.area.z1;
const RO_cruza = (a, b) => a.x0 <= b.x1 && a.x1 >= b.x0 && a.z0 <= b.z1 && a.z1 >= b.z0;
// Área de outro dono é sempre recusada; do mesmo dono, só a de um robô do mesmo tipo.
const RO_ocupada = (r, a) => RO.lista.find(o => o !== r && o.area && (o.dono !== r.dono || o.t === r.t) && RO_cruza(a, o.area));

/* ---------- caminho ---------- */
const RO_topo = (x, y, z) => { const c = colisao[J.m.get(x, y, z)]; let t = 0; for (const q of c) t = Math.max(t, q[4]); return t; };
const RO_livre = (r, x, y, z) => { const id = J.m.get(x, y, z); return id === B.robo_estacao ? x === r.e[0] && y === r.e[1] && z === r.e[2] : !SOLIDO[id] && !NIVEL[id] && !LAVA[id] && !ehFogo(id); };
// A folha da porta ocupa só um lado do bloco: quem anda no sentido dela passa. Aberta ou fechada é isso.
const RO_porta = (x, y, z, dx, dz) => { const p = blocos[J.m.get(x, y, z)].porta; return !!p && (p.eixo === 'x' ? !dz : !dx); };
const RO_passa = (r, x, y, z, dx, dz) => RO_livre(r, x, y, z) || RO_porta(x, y, z, dx, dz);
const RO_pisa = (x, y, z) => { const id = J.m.get(x, y - 1, z); return SOLIDO[id] && RO_topo(x, y - 1, z) <= 1 && !/^espinheiro/.test(blocos[id].k); };
const RO_LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
// Vizinhos de uma célula, para quem voa e para quem anda (sobe um bloco, desce até três).
function RO_vizinhos(r, voa, x, y, z, f) {
  if (voa) { for (const [a, b, c] of Nucleo.DIR) if (RO_passa(r, x + a, y + b, z + c, a, c) && (!blocos[J.m.get(x, y, z)].porta || RO_porta(x, y, z, a, c))) f(x + a, y + b, z + c, 1 + (J.m.get(x + a, y + b, z + c) ? 1.5 : 0)); return; }
  for (const [a, c] of RO_LADOS) {
    const X = x + a, Z = z + c;
    if (a && c) { if (RO_livre(r, X, y, Z) && RO_pisa(X, y, Z) && RO_livre(r, X, y, z) && RO_livre(r, x, y, Z)) f(X, y, Z, 1.42); continue; }
    if (blocos[J.m.get(x, y, z)].porta && !RO_porta(x, y, z, a, c)) continue;
    if (RO_passa(r, X, y, Z, a, c)) { if (X === r.e[0] && Z === r.e[2] && y === r.e[1]) { f(X, y, Z, 1); continue; } for (let d = 0; d <= 3 && RO_passa(r, X, y - d, Z, a, c); d++) if (RO_pisa(X, y - d, Z)) { f(X, y - d, Z, 1 + d * .4); break; } }
    else if (RO_livre(r, x, y + 1, z) && RO_livre(r, X, y + 1, Z) && RO_pisa(X, y + 1, Z)) f(X, y + 1, Z, 1.6);
  }
}
// Busca em grade até a primeira célula que serve. Devolve os pontos do caminho ou null.
const RO_NOS = 3000;
function RO_rota(r, alvo, serve) {
  const voa = RO_TIPOS[r.t].voa, s = [Math.floor(r.p[0]), Math.floor(r.p[1] + .15), Math.floor(r.p[2])], nos = new Map(), heap = [], L = 24;
  const longe = (x, y, z) => Math.hypot(x - alvo[0], y - alvo[1], z - alvo[2]) * 1.25, id = (x, y, z) => (x - s[0] + 64) + (z - s[2] + 64) * 128 + y * 16384;
  const sobe = n => { let i = heap.push(n) - 1; while (i) { const p = i - 1 >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; };
  const tira = () => { const t = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= n.f) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return t; };
  const ini = { x: s[0], y: s[1], z: s[2], g: 0, f: longe(...s), de: null }; nos.set(id(...s), ini); sobe(ini);
  for (let q = 0; heap.length && q < RO_NOS; q++) {
    const n = tira(); if (n.fim) continue; n.fim = true;
    if (serve(n.x, n.y, n.z)) { const l = []; for (let k = n; k; k = k.de) l.push([k.x, k.y, k.z]); return RO_alisar(r, voa, l.reverse()); }
    RO_vizinhos(r, voa, n.x, n.y, n.z, (x, y, z, custo) => {
      if (Math.abs(x - s[0]) > L + 16 || Math.abs(z - s[2]) > L + 16 || Math.abs(y - s[1]) > L) return; const k = id(x, y, z), g = n.g + custo, o = nos.get(k); if (o && o.g <= g) return;
      const m = { x, y, z, g, f: g + longe(x, y, z), de: n }; if (o) o.fim = true; nos.set(k, m); sobe(m);
    });
  }
  return null;
}
// Células viram posições. Quem voa corta caminho em linha reta quando nada está no meio.
function RO_alisar(r, voa, l) {
  const em = ([x, y, z]) => x === r.e[0] && y === r.e[1] && z === r.e[2] ? RO_doca(r) : [x + .5, voa ? y + .3 : y - 1 + RO_topo(x, y - 1, z), z + .5];
  const p = l.map(em); if (!voa || p.length < 3) return p.length > 1 ? p.slice(1) : p;
  const reta = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .3); for (let i = 1; i < n; i++) { const q = a.map((v, k) => v + (b[k] - v) * i / n); for (const [u, w] of [[-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32]]) for (const h of [0, .7]) if (J.m.get(Math.floor(q[0] + u), Math.floor(q[1] + h), Math.floor(q[2] + w))) return false; } return true; };
  const o = []; for (let i = 0; i < p.length - 1;) { let j = p.length - 1; while (j > i + 1 && !reta(p[i], p[j])) j--; o.push(p[j]); i = j; } return o;
}
const RO_virar = (r, x, z, dt) => { const d = voltas(Math.atan2(r.p[0] - x, r.p[2] - z) - r.yaw); r.yaw += d * Math.min(1, dt * 8); };
// Anda pela rota. true: chegou. Se um bloco novo fechou o caminho, a rota cai e é refeita no quadro seguinte.
function RO_andar(r, dt, vel = RO_T(r).vel) {
  const v = r._; let resta = vel * dt, andou = 0;
  while (v.rota && v.i < v.rota.length && resta > 1e-6) {
    const q = v.rota[v.i], d = q.map((x, k) => x - r.p[k]), n = Math.hypot(...d);
    if (n < 1e-4) { v.i++; continue; }
    const c = [Math.floor(q[0]), Math.floor(q[1] + .1), Math.floor(q[2])], aqui = c[0] === Math.floor(r.p[0]) && c[1] === Math.floor(r.p[1] + .1) && c[2] === Math.floor(r.p[2]); if (!aqui && !RO_passa(r, ...c, Math.abs(d[0]) > Math.abs(d[2]) ? 1 : 0, Math.abs(d[0]) > Math.abs(d[2]) ? 0 : 1)) { v.rota = null; break; }
    const p = Math.min(resta, n); for (let k = 0; k < 3; k++) r.p[k] += d[k] / n * p; resta -= p; andou += p; if (Math.hypot(d[0], d[2]) > .05) RO_virar(r, q[0], q[2], dt); if (p >= n) v.i++;
  }
  r.anda = andou / Math.max(dt, 1e-3); r.bat = Math.max(0, r.bat - andou * RO_PASSO); return !!v.rota && v.i >= v.rota.length;
}
const RO_dist = (x, y, z, a) => Math.hypot(x - a[0], y - a[1], z - a[2]);
function RO_ir(r, f, dt) {
  const v = r._, A = RO_ACOES[f.a]; if (A.segue && (v.segueT || 0) < RO.t) { v.segueT = RO.t + .5; const q = A.segue(r, f); if (!q) return 'sumiu'; if (RO_dist(...q, f.p) > 1.2) f.p = q; }
  const alvo = f.p || r.e, k = f.a + alvo;
  if (v.rk !== k || !v.rota) {
    const alc = A.alc || 1.5, cima = A.cima && RO_TIPOS[r.t].voa, longeDaCasa = (x, y, z) => x !== r.e[0] || z !== r.e[2] || y !== r.e[1] || RO_naDoca(r); v.rk = k; v.i = 0;
    // Quem voa trabalha bem em cima do alvo; se houver um teto ali, serve o lado.
    v.rota = A.serve ? RO_rota(r, alvo, (x, y, z) => A.serve(x - alvo[0], y - alvo[1], z - alvo[2]) && longeDaCasa(x, y, z)) : A.casa ? RO_rota(r, alvo, (x, y, z) => x === alvo[0] && y === alvo[1] && z === alvo[2]) : cima && !SOLIDO[J.m.get(alvo[0], alvo[1] + 1, alvo[2])] && RO_rota(r, alvo, (x, y, z) => x === alvo[0] && z === alvo[2] && y === alvo[1] + 1) || [f.folga || 0, 0].reduce((q, folga, i) => q || (i && !f.folga ? null : RO_rota(r, alvo, (x, y, z) => { const d = RO_dist(x, y, z, alvo); return d <= alc && d >= folga && y >= alvo[1] - (cima ? 0 : 1) && longeDaCasa(x, y, z); })), null); // folga: distância mínima preferida, para alvo largo
    if (!v.rota) return 'bloqueado';
  }
  return RO_andar(r, dt) ? 'chegou' : 'indo';
}

/* ---------- itens ---------- */
const RO_cabe = (slots, lista) => { const c = slots.map(s => s && { ...s }); return lista.every(([k, n]) => !guardar(c, novo(k, n))); };
// Quem chama já conferiu com RO_cabe; se ainda assim sobrar, cai no chão em vez de sumir.
const RO_por = (r, lista) => { for (const [k, n] of lista) if (n > 0) { const s = novo(k, n), q = guardar(r.slots, s); if (q) soltar({ ...s, n: q }, r.p); } J.mudou = true; };
const RO_tem = (r, k) => contar(r.slots, k);
function RO_bau(r) { if (!r.bau) return null; const c = J.cont.get(r.bau); if (c?.t === 'bau' && /^bau/.test(blocos[J.m.get(...deChave(r.bau))].k)) return c.slots; r.bau = null; J.mudou = true; return null; }
// O que passa da reserva do ofício: [posição, quantidade].
function RO_sobra(r) { const fica = {}; return r.slots.flatMap((s, i) => { if (!s) return []; const k = baseDe(s.k), q = Math.min(s.n, Math.max(0, (RO_TIPOS[r.t].reserva?.(k, r) || 0) - (fica[k] || 0))); fica[k] = (fica[k] || 0) + q; return s.n > q ? [[i, s.n - q]] : []; }); }
// Tarefa de descarregar, ou o estado que a impede, ou null se não há o que levar.
function RO_descarregar(r) {
  const l = RO_sobra(r); if (!l.length) return null; const b = RO_bau(r); if (!b) return 'sem_bau';
  return l.some(([i]) => guardar(b.map(s => s && { ...s }), { ...r.slots[i], n: 1 }) === 0) ? { a: 'depositar', p: deChave(r.bau) } : 'bau_cheio';
}
const RO_vagas = r => r.slots.filter(s => !s).length;

/* ---------- energia ---------- */
// O gerador com mais energia a até 4 blocos da estação, como o do traje.
function RO_gerador(r) {
  const v = r._; if (RO.t < (v.gerT || 0)) return v.ger; v.gerT = RO.t + 1; v.ger = null; let mais = 0; const [X, Y, Z] = r.e;
  for (let x = X - 4; x <= X + 4; x++) for (let z = Z - 4; z <= Z + 4; z++) for (let y = Y - 2; y <= Y + 2; y++) if (blocos[J.m.get(x, y, z)].gerador) { const k = x + ',' + y + ',' + z, en = geradorEm(k).en; if (en > mais) { mais = en; v.ger = k; } }
  return v.ger;
}
function RO_puxar(r, q) {
  const g = RO_gerador(r), c = g && J.cont.get(g); let veio = 0; if (c?.en > 0 && blocos[J.m.get(...deChave(g))].gerador) { veio = Math.min(q, c.en); c.en -= veio; }
  const s = r.cel[0]; if (veio < q && s?.c > 0) { const p = Math.min(q - veio, s.c); s.c -= p; veio += p; } return veio;
}
const RO_reserva = r => 7 + Math.hypot(r.p[0] - r.e[0], r.p[1] - r.e[1], r.p[2] - r.e[2]) * RO_PASSO * 2; // volta com folga para desvio

/* ---------- a cada quadro ---------- */
const RO_ACOES = {
  voltar: { casa: true, dur: 0, fim() {} },
  depositar: { alc: 1.6, dur: 1.1, gasto: .2, fim(r) { const b = RO_bau(r); if (!b) return; let foi = 0; for (const [i, n] of RO_sobra(r)) { const s = r.slots[i], q = guardar(b, { ...s, n }); foi += n - q; s.n -= n - q; if (!s.n) r.slots[i] = null; } if (foi) RO_som(r.p, v => { Som.tom(180, 110, .09, .22 * v, 'triangle'); Som.chiado(520, .2, .12 * v, 4); }); } },
  // Busca no baú até f.n do insumo f.k.
  abastecer: { alc: 1.6, dur: .9, gasto: .2, fim(r, f) { const b = RO_bau(r); if (!b) return; for (let i = 0, falta = f.n; i < b.length && falta > 0; i++) { const s = b[i]; if (!s || baseDe(s.k) !== f.k) continue; const n = Math.min(falta, s.n), q = n - guardar(r.slots, { ...s, n }); s.n -= q; falta -= q; if (!s.n) b[i] = null; if (q < n) break; } } },
};
const RO_foge = (r, p) => (r._.evita.get(String(p)) || 0) > RO.t; // alvo sem caminho: esperar antes de tentar de novo
function RO_executar(r, dt) {
  const f = r.tarefa, A = RO_ACOES[f.a], v = r._;
  if (!f.f) {
    const q = RO_ir(r, f, dt); if (q !== 'bloqueado') { if (v.preso > 5) RO_estado(r, f.est || 'trabalhando'); v.preso = 0; } if (q === 'indo') return; if (q === 'sumiu') { r.tarefa = null; r.anda = 0; return; }
    if (q === 'bloqueado') { r.tarefa = null; r.anda = 0; v.evita.set(String(f.p || r.e), RO.t + 15); v.pensa = .4; v.preso = (v.preso || 0) + 1;
      // Muitas recusas seguidas: não é aquele alvo, é ele que está preso. Avisa, tenta com calma e, quem cava, é puxado pela estação.
      if (A.casa || f.a === 'depositar' || f.a === 'abastecer' || v.preso > 5) { RO_estado(r, 'bloqueado'); v.pensa = 3; if (RO_TIPOS[r.t].resgata && v.preso > 8 && !RO_naDoca(r)) { v.preso = 0; r.bat = Math.max(0, r.bat - 8); RO_saltar(r, RO_doca(r)); } } return; }
    f.f = 1; f.t = 0; r.anda = 0; const k = RO_T(r).tempo?.[f.a]; if (k) f.dur = (f.dur ?? A.dur) * k; // o ritmo da especialização
  }
  if (f.p) RO_virar(r, f.p[0] + .5, f.p[2] + .5, dt); f.t += dt; A.durante?.(r, f, dt); if (f.t < (f.dur ?? A.dur)) return;
  r.tarefa = null; v.rk = null; r.bat = Math.max(0, r.bat - (f.gasto ?? A.gasto ?? 0) * (RO_T(r).gasto?.[f.a] ?? 1)); A.fim(r, f); J.mudou = true;
}
// Quem anda não fica no ar se tirarem o chão dele. Caiu em água, em lava ou fundo demais: a estação o puxa de volta.
function RO_afunda(r, dt) {
  const [x, y, z] = r.p.map(Math.floor), id = J.m.get(x, y, z), baixo = J.m.get(x, Math.floor(r.p[1] - .05), z); if (NIVEL[id] || LAVA[id] || r.p[1] < 2) { r.tarefa = null; RO_saltar(r, RO_doca(r)); return true; }
  if (SOLIDO[baixo] || r._.rota && r._.i < r._.rota.length) return false; r.p[1] -= dt * 9; r.anda = 0; const c = Math.floor(r.p[1]); if (SOLIDO[J.m.get(x, c, z)]) r.p[1] = c + RO_topo(x, c, z); return true;
}
// Um bloco surgiu nos pés dele (areia que caiu, buraco tapado, terreno que voltou): por pouco, sobe para cima; soterrado, a estação o puxa.
function RO_soterrado(r, dt) {
  const [x, y, z] = r.p.map(Math.floor), id = J.m.get(x, y, z), v = r._, falta = SOLIDO[id] && !blocos[id].porta ? RO_topo(x, y, z) - (r.p[1] - y) : 0; if (falta <= .02) { v.terra = 0; return false; }
  if ((v.terra = (v.terra || 0) + dt) < 1.5) return false; v.terra = 0; v.rota = null; if (falta < .3 && !SOLIDO[J.m.get(x, y + 1, z)]) { r.p[1] += falta; return false; } r.tarefa = null; RO_saltar(r, RO_doca(r)); return true;
}
// O que fazer agora: uma tarefa, ou o nome do estado em que ele fica.
function RO_decidir(r) {
  const T = RO_T(r), v = r._, doca = RO_naDoca(r); if (v.evita.size > 60) v.evita.clear();
  if (r.lig && r.bat < RO_reserva(r)) v.recarga = true;
  const q = !r.lig ? 'desligado' : v.recarga ? 'voltando' : T.precisaArea && !r.area ? 'sem_area' : T.decidir(r);
  if (typeof q !== 'string') return q; if (doca) return q === 'voltando' ? 'carregando' : q;
  return { a: 'voltar', est: RO_ESTADOS[q][4] ? q : 'voltando' };
}
function RO_passo(r, dt) {
  const v = r._, T = RO_T(r); if (!RO_ativo(r)) { r.anda = 0; return; }
  if (RO_chunk(r.e[0], r.e[2]) && J.m.get(...r.e) !== B.robo_estacao) return RO_desfazer(r); if (r.com) return OF_desperta(r, dt); // recém-montado: acorda antes de trabalhar
  const doca = RO_naDoca(r); let veio = 0; if (doca && r.bat < RO_BAT) { veio = RO_puxar(r, Math.min(RO_CARGA * dt, RO_BAT - r.bat)); r.bat += veio; }
  if (v.salto && !T.acompanha) return RO_pular(r, dt); if (!doca && !v.salto && (RO_soterrado(r, dt) || !T.voa && RO_afunda(r, dt))) return;
  if (T.passo?.(r, dt, doca)) return;
  if (r.bat <= 0 && !doca) { r.tarefa = null; v.rota = null; r.anda = 0; RO_estado(r, 'sem_bateria'); if (T.voa && !SOLIDO[J.m.get(Math.floor(r.p[0]), Math.floor(r.p[1] - dt * 3), Math.floor(r.p[2]))]) r.p[1] -= dt * 3; return; } // sem força, o que voa desce até o chão
  if (doca && v.recarga) { r.tarefa = null; if (r.bat >= 90) v.recarga = false; else { r.anda = 0; if (!r.lig) return RO_estado(r, 'desligado'); if ((v.semT = veio > 0 ? 0 : (v.semT || 0) + dt) > 1.5) RO_estado(r, 'sem_energia'); else if (veio > 0) RO_estado(r, 'carregando'); return; } }
  if (r.tarefa) return RO_executar(r, dt);
  r.anda = 0; if ((v.pensa -= dt) > 0) return; const q = RO_decidir(r);
  if (typeof q === 'string') { v.pensa = sorte(1, 1.6); RO_estado(r, q === 'esperando' && veio > 0 && r.bat < 95 ? 'carregando' : q); } else { r.tarefa = q; v.pensa = .12; if (!(v.preso > 5)) RO_estado(r, q.est || 'trabalhando'); }
}

/* ---------- colocar e recolher ---------- */
const RO_itemDe = r => ({ ...novo('robo_' + r.t), c: r.bat, ...(r.nome && { nome: r.nome }), ...(r.esp && { esp: r.esp }), ...(r.com && { dorme: 1 }) }); // a carga vai junto: recolocar não vira energia de graça
const RO_tudo = r => [RO_itemDe(r), ...r.slots, ...r.cel].filter(Boolean);
function RO_tirar(r) { RO.lista.splice(RO.lista.indexOf(r), 1); if (RO.mira?.r === r) RO.mira = null; if (RO.mostra?.r === r) RO.mostra = null; J.mudou = true; if (J.tela?.t === 'robo' && J.tela.k === r.k) fecharTela(); }
// Estação quebrada: robô, bagagem e célula caem ali.
function RO_desfazer(r) { const l = RO_tudo(r), p = r.e.map(v => v + .5); RO_tirar(r); for (const s of l) soltar(s, p); recado(`${RO_TIPOS[r.t].n}: a estação foi desfeita`); }
function RO_recolher(r) { const l = RO_tudo(r); RO_tirar(r); for (const s of l) { const q = guardar(J.j.inv, s); if (q) soltar({ ...s, n: q }, J.j.p); } RO_som(r.p, v => Som.tom(700, 260, .25, .2 * v, 'triangle')); recado(`${RO_TIPOS[r.t].n}: de volta à mochila`); }
// Área inicial: um quadrado em volta da estação, se couber sem invadir outro robô. O baú mais perto já fica escolhido.
function RO_colocar(t, e, s) {
  const T = RO_T({ t, esp: s?.esp }), cheio = RO_ligados(RO_donoAqui) >= RO_MAX, r = RO_criar(t, e, { bat: Math.min(RO_BAT, s?.c ?? 50), yaw: J.j.yaw + Math.PI, lig: !cheio, ...(s?.nome && { nome: s.nome }), ...(s?.esp && { esp: s.esp }), ...(s?.dorme && { com: OF_novoDespertar() }) });
  if (T.precisaArea && !T.semInicio) { const a = { x0: e[0] - 4, x1: e[0] + 4, z0: e[2] - 4, z1: e[2] + 4, y: e[1] }; if (!RO_ocupada(r, a)) r.area = a; }
  let menor = 6; for (const [k, c] of J.cont) { if (c.t !== 'bau') continue; const q = deChave(k), d = RO_dist(...q, e); if (d < menor && RO_marcasDe(T).includes('bau') && /^bau/.test(blocos[J.m.get(...q)].k)) { menor = d; r.bau = k; } }
  recado(cheio ? `Limite de ${RO_MAX} robôs ligados: este ficou desligado` : r.com ? `${T.n} na estação. Ele acorda assim que houver energia` : T.semInicio ? `${T.n} a postos. Marque a área na tela do robô` : RO_marcasDe(T).includes('de') ? `${T.n} a postos. Escolha origem e destino na tela do robô` : r.area && !r.bau ? `${T.n} a postos. Falta escolher o baú, na tela do robô` : `${T.n} a postos. Botão direito para configurar`);
  RO_som(r.p, v => [440, 660, 990].forEach((f, i) => Som.tom(f * (T.tom || 1), f * (T.tom || 1), .14, .18 * v, 'triangle', i * .09))); RO.mostra = r.area && { r, ate: RO.t + 6 }; return r;
}

/* ---------- marcar no mundo: área e baú ---------- */
const RO_LADO = 17, RO_ALCANCE = 16; // maior lado da área e distância da estação
const RO_quadro = (a, b) => ({ x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[2], b[2]), z1: Math.max(a[2], b[2]), y: Math.round((a[1] + b[1]) / 2) + 1 });
function RO_problema(r, a) {
  const T = RO_T(r), lado = T.lado || RO_LADO, min = T.ladoMin || 1; if (RO.mira?.a && Math.min(a.x1 - a.x0, a.z1 - a.z0) + 1 < min) return `A área precisa de pelo menos ${min} × ${min} blocos`; if (a.x1 - a.x0 >= lado || a.z1 - a.z0 >= lado) return `A área vai até ${lado} × ${lado} blocos`;
  if (RO.mira?.a && T.largo && Math.min(a.x1 - a.x0, a.z1 - a.z0) >= T.largo) return `A ponte vai até ${lado} de comprimento e ${T.largo} de largura`;
  if (Math.max(Math.abs(a.x0 - r.e[0]), Math.abs(a.x1 - r.e[0]), Math.abs(a.z0 - r.e[2]), Math.abs(a.z1 - r.e[2])) > RO_ALCANCE || Math.abs(a.y - r.e[1]) > RO_ALCANCE) return `Fique a até ${RO_ALCANCE} blocos da estação`;
  const o = RO_ocupada(r, a); return o ? o.dono !== r.dono ? 'Esta área é de outra pessoa' : `Já há outro robô deste tipo nesta área` : '';
}
function RO_marcar(r, q) { RO.mira = { r, q, a: null, ate: RO.t + 90 }; if (J.tela) fecharTela(); travar(); recado(RO_MARCAS[q][0]); }
// Cada marca: instrução e o que fazer com o bloco clicado. Devolve o recado final, ou '' para continuar marcando.
const RO_MARCAS = {
  area: ['Clique com o direito num canto da área. Mire no céu para cancelar', (r, a, m) => {
    if (!m.a) { m.a = [a.x, a.y, a.z]; Som.tom(500, 760, .08, .15); recado('Agora o canto oposto'); return ''; }
    const q = RO_quadro(m.a, [a.x, a.y, a.z]), erro = RO_problema(r, q); if (erro) { m.a = null; Som.tom(300, 200, .2, .2, 'square'); recado(erro + '. Marque de novo'); return ''; }
    r.area = q; r.falta = []; r.camada = null; RO.mostra = { r, ate: RO.t + 6 }; return `Área marcada: ${q.x1 - q.x0 + 1} × ${q.z1 - q.z0 + 1}`; }],
  de: ['Clique com o direito em quem fornece: baú ou processador. Mire no céu para cancelar', (r, a) => RO_marcarRec(r, a, 'de')],
  para: ['Clique com o direito em quem recebe: baú, processador, fogueira ou gerador. Mire no céu para cancelar', (r, a) => RO_marcarRec(r, a, 'para')],
  bau: ['Clique com o direito no baú. Mire no céu para cancelar', (r, a) => {
    const b = blocos[a.id]; if (!/^bau/.test(b.k)) { recado('Isso não é um baú'); return ''; }
    const c = b.bauG?.cabeca, k = [a.x - (c ? CAMA[b.bauG.d][0] : 0), a.y, a.z - (c ? CAMA[b.bauG.d][1] : 0)], ks = k.join(); if (RO_dist(...k, r.e) > RO_ALCANCE + 8) { recado('Este baú está longe demais da estação'); return ''; }
    if (!J.cont.has(ks)) J.cont.set(ks, { t: 'bau', slots: b.bauG ? Array(48).fill(null) : Nucleo.saque(J.seed, ...k) }); r.bau = ks; r._.evita.clear(); return 'Baú escolhido'; }],
};
function RO_marcou(a) {
  const m = RO.mira; if (!a) { RO.mira = null; recado('Marcação cancelada'); return; }
  const fim = RO_MARCAS[m.q][1](m.r, a, m); if (!fim) return; RO.mira = null; m.r.tarefa = null; m.r._.pensa = 0; J.mudou = true; Som.martelo(); recado(fim);
}
function RO_naMira() {
  const o = olho(), f = frente(); let perto = Math.min(4.6, J.alvo ? J.alvo.t + .6 : 9), quem = null; // a folga deixa clicar no robô pousado na estação
  for (const r of RO.lista) { const h = raioCaixa(o, f, [r.p[0] - .4, r.p[1], r.p[2] - .4, r.p[0] + .4, r.p[1] + .95, r.p[2] + .4]); if (h && h.t < perto) { perto = h.t; quem = r; } } return quem;
}

/* ---------- ligação com o jogo ---------- */
novaFrente({
  nome: 'robos',
  tick(dt) {
    RO.t += dt; for (const r of [...RO.lista]) RO_passo(r, dt); RO_tiros(dt);
    if (RO.mira && RO.t > RO.mira.ate) RO.mira = null; if (J.tela?.t === 'robo') RO_atualizar();
  },
  desenhar(t) { const dt = trava(t - RO.tD, 0, .1); RO.tD = t; for (const r of RO.lista) RO_desenhar(r, t, dt); RO_farol(); RO_desenharTiros(); RO_desenharMarcas(t); },
  usar(a, s) {
    if (RO.mira) { RO_marcou(a); J.golpe = 1; J.usou = 9; return true; } // um clique, uma marca: segurar o botão não repete (o próximo clique zera J.usou)
    if (J.j.agacha) return false; if (OF_usar(a, s)) return true; /* terminal ou mesa da oficina numa estação livre */ const it = s && itens[s.k], r = RO_naMira() || (a?.id === B.robo_estacao && RO_em(chaveDe(a.x, a.y, a.z)));
    if (r) {
      if (s?.k === 'celula' && s.c >= 1 && r.bat < RO_BAT - 1) { const q = Math.min(s.c, RO_BAT - r.bat); s.c -= q; r.bat += q; J.golpe = 1; J.mudou = true; Som.tom(300, 900, .25, .25, 'triangle'); recado(`${RO_TIPOS[r.t].n}: bateria em ${Math.floor(r.bat)}%`); } else abrirTela('robo', r.k);
      return true;
    }
    if (a?.id === B.robo_estacao) { if (it?.robo) { RO_colocar(it.robo, [a.x, a.y, a.z], s); gastarMao(); J.golpe = 1; J.usou = 9; } else recado('Estação livre: use um robô nela'); return true; }
    if (it?.robo) { recado('Use o robô numa estação de robô'); return true; } return false;
  },
  tela(tipo, k) { if (tipo !== 'robo') return false; RO_tela(k); return true; },
  aoMudar(x, y, z, era, id) {
    if (era === B.robo_estacao) { const r = RO_em(chaveDe(x, y, z)); if (r) RO_desfazer(r); }
    if (RO.mudas.size && id !== B.muda_fruta && id !== B.tronco_mar && !blocos[id].muda && !RO_veu(id)) RO.mudas.delete(chaveDe(x, y, z)); // a árvore plantada por robô deixou de ser dele
  },
  guardar: () => ({ v: 1, robos: RO.lista.map(({ _, anda, fase, chao, dor, ...r }) => r), mudas: [...RO.mudas] }),
  abrir(d) {
    const limpo = l => (l || []).map(s => s && itens[s.k] ? s : null); Object.assign(RO, { lista: [], mudas: new Set(d?.mudas || []), tiros: [], mira: null, mostra: null, t: 0 });
    for (const r of d?.robos || []) if (RO_TIPOS[r.t]) RO.lista.push(RO_vivo({ ...r, slots: limpo(r.slots), cel: limpo(r.cel), op: { ...RO_TIPOS[r.t].op, ...r.op }, tarefa: r.tarefa && RO_ACOES[r.tarefa.a] ? { ...r.tarefa } : null, falta: (r.falta || []).map(p => p[3] ? p : [...p, 'muda_fruta']) /* toco de antes das espécies */ }));
  },
});
