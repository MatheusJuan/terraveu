/* ====================== OFICINA: NO MUNDO ====================== */
// Módulos dentro da estação de robô livre. A pesquisa é do mundo inteiro: qualquer terminal mostra a mesma.
const OF = { o: OF_novo(), t: 0, tela: 0 };
const OF_reparoDe = t => receitas.find(r => r.k === 'robo_' + t).estagio, OF_nome = t => RO_TIPOS[t].n;
const OF_sabe = t => J.criativo || OF_feito(OF.o, t); // no modo Construtor tudo é liberado
/* ---------- energia ---------- */
const OF_gerador = k => RO_gerador({ e: deChave(k), _: {} }), OF_celulas = () => J.j.inv.filter(s => s?.k === 'celula' && s.c > 0);
const OF_energia = k => (OF_gerador(k) ? J.cont.get(OF_gerador(k)).en : 0) + OF_celulas().reduce((n, s) => n + s.c, 0);
// Primeiro o gerador a até 4 blocos; o que faltar sai das células da mochila.
function OF_puxa(k, q) { const g = OF_gerador(k), c = g && J.cont.get(g), a = c ? Math.min(q, c.en) : 0; if (a) c.en -= a; q -= a; for (const s of OF_celulas()) { const p = Math.min(q, s.c); s.c -= p; q -= p; } return q < 1e-6; }
/* ---------- pesquisa ---------- */
const OF_listas = () => [J.j.inv, ...bausPerto()]; // a mochila e os baús por perto, como na fabricação
const OF_ver = (k, t) => OF_situacao(OF.o, t, { reparo: estagio(), pede: OF_reparoDe(t), listas: OF_listas(), energia: k ? OF_energia(k) : 0, livre: J.criativo });
function OF_estuda(k, t) {
  if (OF_ver(k, t).estado !== 'livre') return false; const pago = J.criativo ? [] : OF_paga(OF_listas(), OF_PROJETOS[t].usa); if (!J.criativo) OF_puxa(k, OF_PROJETOS[t].en);
  OF_comeca(OF.o, t, pago); J.mudou = true; efeito('diario'); recado(`Estudo do ${OF_nome(t)} começou. Ele segue sozinho, mesmo com você longe`); return true;
}
function OF_devolve(pilhas, p = J.j.p) { for (const s of pilhas) { const q = p === J.j.p ? guardar(J.j.inv, { ...s }) : s.n; if (q) soltar({ ...s, n: q }, p); } }
function OF_usaRegistro(t) {
  const s = J.j.inv.find(s => s?.k === 'registro_automato'); if (!s || !OF_situacao(OF.o, t, { reparo: estagio(), pede: OF_reparoDe(t), listas: [], energia: 0 }).aceitaRegistro) return false;
  tirar(J.j.inv, 'registro_automato', 1); const volta = OF_registra(OF.o, t); OF_devolve(volta); J.mudou = true; efeito('missao'); recado(`Registro usado: projeto do ${OF_nome(t)} pronto${volta.length ? '. O material do estudo voltou' : ''}`); return true;
}
// Quem já tem um robô sabe fazê-lo. Vale o que trabalha, o da mochila e o dos baús.
function OF_heranca() { const l = [...RO.lista.map(r => r.t), ...[J.j.inv, ...[...J.cont.values()].map(c => c.slots || [])].flatMap(q => q.map(s => s && itens[s.k]?.robo).filter(Boolean))]; OF_devolve(OF_herda(OF.o, l)); }
/* ---------- módulos na estação ---------- */
const OF_mod = k => OF.o.modulos[k];
// O módulo que está na mira: vale o corpo desenhado, que passa do bloco da estação.
function OF_naMira() { const o = olho(), f = frente(); let perto = Math.min(4.6, J.alvo ? J.alvo.t + .6 : 9), quem = null; for (const k in OF.o.modulos) { const [x, y, z] = deChave(k), h = raioCaixa(o, f, [x + .12, y, z + .12, x + .88, y + (OF_mod(k).m === 'pesquisa' || OF_mod(k).t ? 1.2 : .5), z + .88]); if (h && h.t < perto) { perto = h.t; quem = k; } } return quem; }
// Primeiro baú de ruína, mina e vila: guarda o saque de sempre mais um registro, e deixa a abertura seguir. Vale para quem abre e para quem quebra.
function OF_bauDeLugar(x, y, z) {
  const k = chaveDe(x, y, z); if (J.cont.has(k) || posto(x, y, z) || !OF_primeiro(OF.o, OF_lugarDe(J.g, x, y, z))) return;
  const slots = Nucleo.saque(J.seed, x, y, z), i = slots.findIndex(s => !s); if (i < 0) soltar(novo('registro_automato'), [x + .5, y + 1, z + .5]); else slots[i] = novo('registro_automato'); J.cont.set(k, { t: 'bau', slots }); J.mudou = true; efeito('diario'); recado('Há um registro de autômato aqui. Leve-o ao terminal de pesquisa');
}
function OF_usar(a, s) {
  if (a && ehBau(a.id)) OF_bauDeLugar(a.x, a.y, a.z);
  const k = OF_naMira() || (a?.id === B.robo_estacao && OF_mod(chaveDe(a.x, a.y, a.z)) ? chaveDe(a.x, a.y, a.z) : null); if (k) { OF_abreModulo(k); return true; }
  const m = s && itens[s.k]?.modulo; if (s?.k === 'registro_automato') { recado('Leve o registro a um terminal de pesquisa'); return true; } if (!m) return false;
  if (a?.id !== B.robo_estacao) { recado('Use o módulo numa estação de robô livre'); return true; } const e = chaveDe(a.x, a.y, a.z); if (RO_em(e)) { recado('Esta estação já é de um robô'); return true; }
  OF.o.modulos[e] = { ...(m === 'montagem' && OF_novaMesa()), m, yaw: Math.round((J.j.yaw + Math.PI) / (Math.PI / 2)) * (Math.PI / 2) }; gastarMao(); J.golpe = 1; J.usou = 9; J.mudou = true; efeito('bancada'); RO_lascas([a.x, a.y + .2, a.z], [.4, 1.8, 1.6], 10, { brilho: 1.2 }); OF_cenas.delete(e); recado(m === 'pesquisa' ? 'Terminal de pesquisa pronto. Botão direito para abrir' : 'Mesa posta. O contorno mostra o que falta para a oficina'); return true;
}
function OF_abreModulo(k) { J.golpe = 1; J.usou = 9; OF_heranca(); if (OF_mod(k).m === 'pesquisa') abrirTela('pesquisa', k); else OF_mexe(k); }
// Tira o módulo e devolve tudo o que estava nele. chao: a estação foi quebrada.
function OF_tiraModulo(k, chao) { const m = OF_mod(k); if (!m) return; const l = [novo('modulo_' + m.m), ...(m.m === 'montagem' ? OF_naMesa(m) : [])]; delete OF.o.modulos[k]; OF_cenas.delete(k); J.mudou = true; if (/pesquisa|montagem/.test(J.tela?.t) && J.tela.k === k) fecharTela(); OF_devolve(l, chao ? deChave(k).map(v => v + .5) : J.j.p); }
// O corpo do módulo é maior que o bloco da estação: empurra de leve quem entra nele.
function OF_empurra() { const j = J.j; for (const k in OF.o.modulos) { if (OF_mod(k).m !== 'pesquisa') continue; const [x, y, z] = deChave(k), dx = j.p[0] - x - .5, dz = j.p[2] - z - .5, d = Math.hypot(dx, dz), R_ = .34 + j.l; if (d >= R_ || j.p[1] > y + 1.1 || j.p[1] + j.h < y) continue; const f = (R_ - d) / (d || 1); eixo(j, 0, (d ? dx : 1) * f); eixo(j, 2, dz * f); } }
function OF_tique(dt) {
  OF.t += dt; const fim = OF_anda(OF.o, dt); if (fim) { J.mudou = true; efeito('missao'); recado(`Projeto pronto: ${OF_nome(fim)}`); } OF_empurra(); for (const k in OF.o.modulos) if (OF_mod(k).m === 'montagem') OF_mesaTique(k, dt); if (J.tela?.t === 'pesquisa') OF_atualizaPesquisa(); if (J.tela?.t === 'montagem') OF_atualizaMontagem();
}
function OF_desenha(t) { const c = R.cam.position, dt = trava(t - (OF.tD ?? t), 0, .1); OF.tD = t; for (const k in OF.o.modulos) { const e = deChave(k), m = OF_mod(k); if (Math.hypot(e[0] - c.x, e[2] - c.z) > 70 || !RO_chunk(e[0], e[2])) continue; if (m.m === 'pesquisa') OF_desenhaTerminal(e, m.yaw, OF.o, t); else OF_desenhaMesa(k, m, t, dt); } }
