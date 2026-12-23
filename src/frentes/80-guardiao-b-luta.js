/* ====================== GUARDIÃO DO VÉU: A LUTA ====================== */
// Usa o sistema de chefes de 20-chefes-*: um por vez, barra, salvar no meio e recompensa que não se perde nem se paga duas vezes. O modelo e as poses são os aprovados:
// a luta só escreve os campos que eles já liam. golpeT: agulha que sobe e solta; espera e bote: o soco da manopla.
const GU_FR = Frentes.find(f => f.nome === 'guardiao'), GU = { obs: null, busca: 0, toques: 0, tToque: 0, avisou: null }, GU_DIAS = 5, GU_NEON = [1.1, .5, 2.4]; // o roxo claro das magias, nas faíscas de quando ele está aberto
// As contas da geração, com a lista de lugares protegidos desta frente: jogo e terreno nunca discordam de onde fica a ruína.
let GU_ctx = null; const GU_contexto = () => GU_ctx?.coluna === J.g.coluna ? GU_ctx : GU_ctx = { ...CH_contexto(), livre: (guarda => (x, z, raio) => { for (let a = x - raio >> 4; a <= x + raio >> 4; a++) for (let b = z - raio >> 4; b <= z + raio >> 4; b++) if (guarda.has(chave(a, b))) return false; return true; })(new Set(J.protege.guardiao)) };
const GU_perto = (raio = 1, p = J.j.p) => GU_FR.perto(GU_contexto(), p[0], p[2], raio).sort((a, b) => Math.hypot(a.x - p[0], a.z - p[2]) - Math.hypot(b.x - p[0], b.z - p[2]));
const GU_meio = o => [o.x + .5, o.y + 1, o.z + .5], GU_selo = o => [o.x + o.dx * 21 + .5, o.y + 3, o.z + o.dz * 21 + .5];
// Para os robôs: nada da ruína é minerado. Encadeia com a arena dos outros chefes.
const GU_arenaEm = (x, y, z) => GU_FR.perto(GU_contexto(), x, z).some(o => { const q = GU_FR.noObs(o, x, z); return y > o.y - 6 && y < o.y + 24 && (q.d < 19 || q.u > 0 && q.u < 34 && Math.abs(q.v) < 5); });
{ const antes = CH_arenaEm; CH_arenaEm = (x, y, z) => antes(x, y, z) || GU_arenaEm(x, y, z); }

function GU_acorda(centro, vida) {
  if (CH_outro()) return null; const m = criarMob('guardiao', centro); if (vida) m.vida = vida; return GU_monta(m, centro);
}
function GU_monta(m, centro) {
  const o = GU_perto(1, centro)[0], casa = o && Math.hypot(o.x - centro[0], o.z - centro[2]) < 40 ? o : null, meio = casa ? GU_meio(casa) : [...centro]; CH.m = m; if (casa) m.p = [...meio];
  const c = CH_chefe(m, { estado: 'acorda', t: 0, antes: 0, casa, meio, centro: [...meio], fase: 0, fora: 0, vez: 0, espera: 1.4, golpe: null, lancou: 0, aberto: false, fatal: false, seguidas: 0, longe: 0, pegou: false, s: Math.floor(sorte(1, 9000)), coroa: null, ferir: d => GU_fere(m, d), manda: k => { c.ordem = k; }, get pos() { return m.p; } });
  Object.assign(m, { golpeT: 9, chamou: false, espera: -1, bote: 0, anda: 0, yaw: Math.atan2(-(J.j.p[0] - m.p[0]), -(J.j.p[2] - m.p[2])) }); return m;
}
const GU_novo = (c, e, extra) => { c.estado = e; c.t = c.antes = 0; c.pegou = false; Object.assign(c, extra); };
// Fechado por um, dois ou três anéis, conforme a fase. Partidos, ele leva o dobro.
function GU_aneis(m, liga) { const c = m.ch; if (liga && !c.coroa) c.coroa = MG_lanca('coroa', m.p, { dono: m, onde: () => m.p, aneis: c.fase + 1, r: 1.55, alto: 3.1 }); else if (!liga && c.coroa) { MG_encerra(c.coroa); c.coroa = null; MG_som.quebra(CH_alto(m.p)); } }
function GU_fere(m, d) {
  const c = m.ch; if (!c || c.fatal || c.estado === 'acorda' && c.t < 1) return 0;
  if (d > 0) { m.vida -= d * (c.aberto ? 2 : 1); m.dor = .16; const [x, y, z] = m.p; if (c.aberto) { Som.chiado(480, .18, .5, 1.4); Som.tom(190, 80, .24, .4, 'sawtooth'); } else { Som.tom(1250, 640, .12, .22, 'triangle'); Som.chiado(2400, .08, .2, 3); } for (let i = 0; i < (c.aberto ? 9 : 4); i++) part(x + sorte(-.5, .5), y + sorte(1.2, 2.8), z + sorte(-.5, .5), c.aberto ? GU_NEON : C.roxo, { v: [sorte(-3, 3), sorte(1, 4), sorte(-3, 3)], vida: .7, tam: .1, brilho: 1 }); }
  if (m.vida > 0) return 0; m.vida = CH_QUASE; c.fatal = true; GU_novo(c, 'morre'); m.v = [0, 0, 0]; GU_limpa(m); CH.deve = { t: m.t, p: [...m.p] }; recado('O Guardião do Véu caiu'); Som.tom(150, 40, 2, .6, 'sawtooth'); Som.tom(98, 49, 2.4, .4, 'triangle', .2); return 0;
}
// Tira do ar o que ele conjurou e desfaz as criaturas que vieram pelos portais.
function GU_limpa(m) { for (const q of MG.ativas) if (q.dono === m) MG_encerra(q); m.ch.coroa = null; J.mobs = J.mobs.filter(o => { if (o.invocada !== m) return true; for (let i = 0; i < 12; i++) part(o.p[0] + sorte(-.4, .4), o.p[1] + sorte(.8), o.p[2] + sorte(-.4, .4), C.roxo, { v: [sorte(-2, 2), sorte(1, 3), sorte(-2, 2)], vida: .8, tam: .12, brilho: .8 }); return false; }); }
// Durante a luta, hostil comum que chega perto se desfaz, sem XP nem item: quem luta na arena é só o Guardião e o que ele invoca.
const GU_intrusos = c => J.mobs.filter(o => o.d.mau && !o.d.chefe && !o.invocada && !o.de && Math.hypot(o.p[0] - c.meio[0], o.p[2] - c.meio[2]) < GU_RAIO + 8);
const GU_maos = m => [m.p[0] - Math.sin(m.yaw) * .9, m.p[1] + 2.1, m.p[2] - Math.cos(m.yaw) * .9];
// Lança as magias do golpe na hora de cada uma e diz quando a última acaba.
function GU_lanca(m) {
  const c = m.ch, L = GU_GOLPES[c.golpe].magias, j = J.j; while (c.lancou < L.length && c.t >= L[c.lancou][1]) {
    const i = c.lancou++, [tipo] = L[i], [p, o] = GU_poe(tipo, { centro: c.meio, chefe: m.p, alvo: [j.p[0], MG_chao(j.p[0], j.p[2], j.p[1]), j.p[2]], fase: c.fase, s: c.s + i, i });
    if (tipo !== 'feixe') p[1] = MG_chao(p[0], p[2], tipo === 'selo' ? j.p[1] : c.meio[1]); else Object.assign(o, { onde: () => GU_maos(m), mira: () => [j.p[0], j.p[1] + 1, j.p[2]] }); c.magias.push(MG_lanca(tipo, p, { ...o, dono: m, motivo: 'foi desfeito pela magia do Guardião do Véu' }));
  }
  return c.lancou === L.length && c.magias.every(q => { const f = MG_fase(q); return f.n === 'fim' || f.n === 'acabou' || q.tipo === 'portal'; }) && c.t > L.at(-1)[1] + 1.6;
}

function GU_pensa(m, dt) {
  const c = m.ch, j = J.j, fase = GU_faseDe(m.vida / m.d.vida), dx = j.p[0] - m.p[0], dz = j.p[2] - m.p[2], d = Math.hypot(dx, dz) || 1, mira = Math.atan2(-dx, -dz), k = CH_alto(m.p, 40), passou = q => c.antes < q && c.t >= q; c.antes = c.t; c.t += dt; c.aberto = false;
  const gira = (alvo, vel) => { const q = voltas(alvo - m.yaw); m.yaw += trava(q, -vel * dt, vel * dt); return Math.abs(q); }; let anda = 0; m.bote = Math.max(0, (m.bote || 0) - dt * 3.2); m.espera = -1; m.golpeT = m.golpeT > 4 && m.golpeT < 4.6 ? m.golpeT - dt : 9;
  if (fase > c.fase && c.estado !== 'morre') { c.fase = fase; c.vez = 0; GU_aneis(m, false); recado(fase > 1 ? 'O Guardião costura dois feitiços num só' : 'O Guardião abre as rachaduras do Véu'); } // os anéis voltam com um a mais
  // Quem sai do Observatório, morre ou muda para o Calmo encerra a luta, sem castigo e sem prazo.
  const longe = Math.hypot(j.p[0] - c.meio[0], j.p[2] - c.meio[2]), fora = J.estado === 'morto' || !J.dif && !J.criativo || longe > GU_RAIO + 7 || Math.abs(j.p[1] - c.meio[1]) > 14; c.fora = fora ? c.fora + dt : 0; if (c.fora > (J.estado === 'morto' ? 2 : 6) && c.estado !== 'morre' && c.estado !== 'volta') { GU_novo(c, 'volta'); GU_limpa(m); if (J.estado !== 'morto') recado('O Guardião voltou a costurar o Véu'); }

  if (c.estado === 'acorda') { // ergue a agulha, junta os estilhaços e fecha o primeiro anel
    gira(mira, 1.2); m.golpeT = mistura(1, .12, trava(c.t / 2.2)); if (passou(.1)) { [80, 60, 45].forEach((f, i) => Som.tom(f, f * .6, 1.4, .5, 'sawtooth', i * .35)); CH_treme(.6); } if (c.t > 2.4) { m.golpeT = 4.48; GU_aneis(m, true); CH_treme(1); GU_novo(c, 'anda'); }
  } else if (c.estado === 'anda') { // alterna perto e longe, para nenhum canto servir de abrigo
    GU_aneis(m, true); gira(mira, 2.6); const quer = c.vez % 2 ? 3 : 8.5, espera = [1.7, 1.4, 1.2][c.fase]; anda = d > quer + .6 ? 1 : d < quer - 2.5 && quer > 5 ? -.7 : 0; c.longe = d > quer + 1.5 && c.vel < .5 && c.t > .5 ? c.longe + dt : 0; if (fora) anda = 0;
    if (d < 3.7 && c.t > .5 && c.seguidas < 1 && !c.ordem) { c.seguidas++; GU_novo(c, 'soco'); } else if (c.longe > 1.2 || quer < 5 && d > 7 && c.t > espera) GU_novo(c, 'passo', { de: [...m.p], para: null, longe: 0 });
    else if (!fora && (c.ordem || c.t > espera)) { const l = GU_ORDEM[c.fase], g = c.ordem || l[c.vez % l.length]; c.ordem = null; c.vez++; c.seguidas = 0; GU_novo(c, 'conjura', { golpe: g, lancou: 0, magias: [], s: c.s + 17 }); }
  } else if (c.estado === 'passo') { // some num anel e volta em outro; o de chegada aparece um segundo antes
    gira(mira, 3); if (!c.para) { const quer = c.vez % 2 ? 3.4 : 8, a0 = Math.atan2(-dz, -dx); for (let i = 0; i < 24 && !c.para; i++) { const a = a0 + (i % 2 ? 1 : -1) * i * .22, p = [j.p[0] + Math.cos(a) * quer, c.meio[1] + .05, j.p[2] + Math.sin(a) * quer]; if (Math.hypot(p[0] - c.meio[0], p[2] - c.meio[2]) < GU_RAIO - 1.5) { p[1] = MG_chao(p[0], p[2], c.meio[1]) + .05; if (CH_cabe(p, m.l, m.h)) c.para = p; } } c.para ||= [...m.p]; Som.sopro(400, 1600, 1, .3 * k); }
    if (c.t >= 1) { m.p = [...c.para]; m.v = [0, 0, 0]; visual.delete(m); Som.tom(700, 180, .3, .3 * k, 'triangle'); GU_novo(c, 'anda', { t: .6 }); }
  } else if (c.estado === 'soco') { // a manopla sobe e desce: um passo para trás resolve
    const T = .75; if (c.t < T) { m.espera = mistura(.5, .1, trava(c.t / T)); if (c.t < T * .7) gira(mira, 3.4); } else { if (passou(T)) { m.bote = 1; Som.sopro(300, 1300, .25, .5 * k); Som.tom(90, 34, .5, .6 * k, 'triangle'); CH_treme(.6, m.p); } if (c.t < T + .16) { anda = 1.6; if (!c.pegou && d < 3.5 && Math.abs(j.p[1] - m.p[1]) < 2.6 && Math.abs(voltas(mira - m.yaw)) < 1.1) { c.pegou = true; ferir(m.d.dano, 'foi vencido pelo Guardião do Véu', dx / d * 10, dz / d * 10); } } if (c.t > T + .25) c.aberto = true; if (c.t > T + 1.5) GU_novo(c, 'anda', { t: .3 }); if (c.aberto) GU_aneis(m, false); }
  } else if (c.estado === 'conjura') {
    const acabou = GU_lanca(m), viva = c.magias.find(q => { const f = MG_fase(q).n; return q.tipo !== 'portal' && f !== 'golpe' && f !== 'fim' && f !== 'acabou'; }) || c.magias.at(-1), f = viva && MG_fase(viva), presa = c.magias.some(q => q.tipo === 'feixe' && !['nasce', 'alinha'].includes(MG_fase(q).n)); if (!presa) gira(mira, 2.2);
    if (f && f.n !== 'golpe' && f.n !== 'fim' && f.n !== 'acabou') m.golpeT = mistura(1, .12, trava(viva.t / MG_aviso(viva) * 1.15)); else if (f && f.n === 'golpe' && viva.t - MG_aviso(viva) < dt * 1.5) m.golpeT = 4.48; if (acabou) { m.golpeT = Math.min(m.golpeT, 4.48); GU_novo(c, 'aberto', { dura: GU_GOLPES[c.golpe].abre }); }
  } else if (c.estado === 'aberto') { c.aberto = true; GU_aneis(m, false); if (passou(.05)) GU_explica(c); if (c.t > c.dura) GU_novo(c, 'anda'); }
  else if (c.estado === 'volta') { m.golpeT = .12; if (c.t > 1.4) { GU_desfaz(m, 40); return CH_some(m); } }
  else if (c.estado === 'morre') { // ergue a agulha uma última vez, a costura do peito se abre e ele vira luz
    m.golpeT = mistura(1, .12, trava(c.t / 2.4)); if (passou(2.6)) { CH_treme(1.2); Som.sopro(300, 2200, 1.6, .5); } if (c.t > 4.4) { const p = [...m.p]; GU_desfaz(m, 70); CH_some(m); CH_paga('guardiao', p, GU_DIAS); conta('chefes'); recado('O Guardião virou luz. O Véu o remenda de novo em cinco dias'); salvar(); return; }
  }
  if ((c.varre = (c.varre || 0) - dt) <= 0) { c.varre = .5; for (const o of GU_intrusos(c)) { GU_desfaz(o, 14); J.mobs.splice(J.mobs.indexOf(o), 1); } }
  GU_move(m, anda, dt); m.alvoYaw = m.yaw;
}
// O primeiro intervalo de cada luta explica a regra; depois disso, os anéis partidos falam sozinhos.
function GU_explica(c) { if (c.disse) return; c.disse = true; recado('Os anéis se partiram: é a hora de bater'); }
const GU_desfaz = (m, n) => { for (let i = 0; i < n; i++) part(m.p[0] + sorte(-.8, .8), m.p[1] + sorte(3.2), m.p[2] + sorte(-.8, .8), i % 3 ? C.roxo : GU_NEON, { v: [sorte(-1.5, 1.5), sorte(1, 4), sorte(-1.5, 1.5)], g: -1, vida: sorte(.8, 1.8), tam: .13, brilho: 1 }); };
// Anda na direção em que olha, contorna pilar, sobe degrau e cai. anda: fração da velocidade; negativo recua.
function GU_move(m, anda, dt) {
  const c = m.ch, v = m.d.vel * anda, g = m.yaw + (c.desvio > 0 ? c.lado * 1.2 : 0), q = Math.min(1, dt * 7), p0 = [m.p[0], m.p[2]]; c.desvio = Math.max(0, (c.desvio || 0) - dt); m.v[0] += (-Math.sin(g) * v - m.v[0]) * q; m.v[2] += (-Math.cos(g) * v - m.v[2]) * q; m.v[1] = Math.max(-30, m.v[1] - 26 * dt); let bate = false;
  for (const a of [0, 2]) { const era = m.p[a]; if (eixo(m, a, m.v[a] * dt) && !(m.chao && degrau(m, a, era, m.v[a] * dt))) bate = true; } m.chao = false; if (eixo(m, 1, m.v[1] * dt)) { if (m.v[1] < 0) m.chao = true; m.v[1] = 0; } if (bate && anda && !(c.desvio > 0)) { c.lado = -(c.lado || 1); c.desvio = .7; }
  if (Math.hypot(m.p[0] - c.meio[0], m.p[2] - c.meio[2]) > GU_RAIO - .5 && c.casa) { m.p[0] = p0[0]; m.p[2] = p0[1]; } m.anda = c.vel = Math.hypot(m.p[0] - p0[0], m.p[2] - p0[1]) / Math.max(dt, 1e-4); if (m.p[1] < c.meio[1] - 9) { m.p = [...c.meio]; m.v = [0, 0, 0]; }
}
// Ninguém atravessa o corpo.
function GU_toca(m) { const j = J.j, dx = j.p[0] - m.p[0], dz = j.p[2] - m.p[2], d = Math.hypot(dx, dz); if (J.estado === 'morto' || m.ch.fatal || d > 1 || j.p[1] > m.p[1] + 3.2 || j.p[1] + j.h < m.p[1]) return; const f = Math.min(.3, 1 - d); eixo(j, 0, (d > .05 ? dx / d : 1) * f); eixo(j, 2, (d > .05 ? dz / d : 0) * f); }
