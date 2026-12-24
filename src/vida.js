/* ====================== MUNDO VIVO ====================== */
// Construção, viagem, clima, bichos do céu e da água, pesca, barco, criação, chefe e missões.
// O montar cola este arquivo dentro do jogo.js, no lugar de //@@VIDA@@.
const ehFogo = id => id === B.fogueira || id === B.fogueira_apagada;
const novoClima = () => ({ chove: false, i: 0, n: 1, t: sorte(300, 700) });
// Três forças: passageira, tempestade e céu fechado.
const sorteiaNivel = () => { const q = Math.random(); return q < .55 ? 1 : q < .84 ? 2 : 3; };
const dirFrente = () => { const f = frente(); return Math.abs(f[0]) > Math.abs(f[2]) ? (f[0] > 0 ? 0 : 1) : f[2] > 0 ? 2 : 3; };
const stats = () => J.j.stats || (J.j.stats = {});
const conta = k => { stats()[k] = (stats()[k] || 0) + 1; };

/* ---------- cercas e tochas acompanham os vizinhos ---------- */
function vizinhanca(x, y, z) {
  for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const X = x + a, Z = z + b, id = J.m.get(X, y, Z), d = blocos[id];
    if (d.cerca) {
      const m = CAMA.reduce((s, [dx, dz], i) => { const v = J.m.get(X + dx, y, Z + dz); return blocos[v].cerca || Nucleo.OP[v] ? s | 1 << i : s; }, 0);
      if (id !== B['cerca' + m]) por(X, y, Z, B['cerca' + m]);
    } else if (d.tocha !== undefined) { const [dx, dz] = CAMA[d.tocha]; if (!SOLIDO[J.m.get(X + dx, y, Z + dz)]) quebrar(X, y, Z, true); }
  }
}
// Sobe sozinho em meio bloco e escada.
function degrau(e, a, antes, d) {
  const t = { ...e, p: [...e.p] }; t.p[a] = antes; if (eixo(t, 1, .55) || eixo(t, a, d)) return false;
  eixo(t, 1, -.55); e.p = t.p; return true;
}

/* ---------- viagem rápida ---------- */
const fogoPerto = () => J.j.fogueiras.find(f => Math.hypot(f.p[0] + .5 - J.j.p[0], f.p[1] - J.j.p[1], f.p[2] + .5 - J.j.p[2]) < 4.5);
function botaoViagem(p, custo) {
  const aqui = fogoPerto(); if (J.criativo) custo = 0; else if (!aqui || String(aqui.p) === String(p)) return '';
  return `<button class="viajar" data-viajar="${p.join()}" data-custo="${custo}" ${J.j.pontos < custo ? 'disabled' : ''}>${custo ? `Viajar · ${custo} ponto${custo > 1 ? 's' : ''}` : 'Ir para lá'}</button>`;
}
const dicaViagem = () => J.criativo ? 'No modo construtor, a viagem é livre.' : fogoPerto() ? `Viajar gasta pontos de talento livres: você tem <b>${J.j.pontos}</b>.` : 'Para viajar, abra o mapa ao lado de uma fogueira.';
function viajar(p, custo) {
  const j = J.j; if (!J.criativo && (!fogoPerto() || j.pontos < custo)) return;
  j.pontos -= custo; conta('viagens'); fecharTela(); travar(); J.pesca = null; J.chegada = p; J.lista = null; J.pronto = false;
  Object.assign(j, { p: [p[0] + .5, p[1] + .2, p[2] + .5], v: [0, 0, 0], pico: p[1], barco: null, inv0: 2 });
  $('#carga').hidden = false; $('#carga p').textContent = 'Viajando'; efeito('viagem');
}
// Com o destino já carregado, procura um chão livre ao lado dele.
function chegar() {
  const [x, y, z] = J.chegada; J.chegada = null;
  for (let r = 1; r <= 4; r++) for (const dy of [0, 1, -1, 2]) for (let a = 0; a < 8; a++) {
    const X = x + Math.round(Math.cos(a * Math.PI / 4) * r), Z = z + Math.round(Math.sin(a * Math.PI / 4) * r), Y = y + dy, p = [X + .5, Y + .01, Z + .5];
    if (SOLIDO[J.m.get(X, Y - 1, Z)] && !NIVEL[J.m.get(X, Y, Z)] && !LAVA[J.m.get(X, Y, Z)] && !ehFogo(J.m.get(X, Y, Z)) && livreEm(p, .3, 1.75)) { J.j.p = p; J.j.pico = p[1]; salvar(); return; }
  }
  J.j.p[1] = y + 1.1; J.j.pico = y + 1.1; salvar();
}
$('#tela').addEventListener('click', e => {
  const b = e.target.closest('[data-viajar]'); if (!b) return;
  if (!b.classList.contains('certeza')) { b.classList.add('certeza'); b.textContent = 'Confirmar viagem'; return; }
  viajar(b.dataset.viajar.split(',').map(Number), +b.dataset.custo);
});

/* ---------- placas ---------- */
function telaPlaca(k) {
  const c = J.cont.get(k);
  $('#tela').innerHTML = `<div class="painel placa"><header class="topo-tela"><h2>Placa</h2><span></span><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header><form id="escrever"><input id="textoPlaca" maxlength="40" autocomplete="off" placeholder="Ex.: Baú de minérios" value="${esc(c.texto)}" aria-label="Texto da placa"><button class="mini">Gravar</button></form></div>`;
  $('#escrever').onsubmit = e => { e.preventDefault(); c.texto = $('#textoPlaca').value.trim(); J.mudou = true; efeito('placa'); fecharTela(); travar(); };
  $('#textoPlaca').focus();
}
const vProj = v3();
function letreiros() {
  const caixa = $('#letreiros'), l = [];
  if (J.j && J.estado === 'jogo') for (const [k, c] of J.cont) {
    if (c.t !== 'placa' || !c.texto) continue; const [x, y, z] = k.split(',').map(Number); if (Math.hypot(x + .5 - J.j.p[0], y - J.j.p[1], z + .5 - J.j.p[2]) > 12) continue;
    vProj.set(x + .5, y + 1.3, z + .5).project(R.cam); if (vProj.z < 1 && Math.abs(vProj.x) < 1 && Math.abs(vProj.y) < 1) l.push([c.texto, (vProj.x + 1) * 50, (1 - vProj.y) * 50]);
  }
  if (J.j && J.estado === 'jogo') for (const [t, x, y, z] of nomesMercadores()) { vProj.set(x, y, z).project(R.cam); if (vProj.z < 1 && Math.abs(vProj.x) < 1 && Math.abs(vProj.y) < 1) l.push([t, (vProj.x + 1) * 50, (1 - vProj.y) * 50]); }
  while (caixa.children.length < l.length) caixa.append(el('span'));
  [...caixa.children].forEach((e, i) => { e.hidden = i >= l.length; if (e.hidden) return; const [t, x, y] = l[i]; if (e.textContent !== t) e.textContent = t; e.style.left = x + '%'; e.style.top = y + '%'; });
}

/* ---------- clima ---------- */
// 3 é a Geada e 4 os Picos (neva); 2 são as Dunas (não chove).
const biomaEm = (x, z) => J.g.coluna(Math.floor(x), Math.floor(z)).bio;
const tempoEm = (x, z) => { if (J.criativo && J.clima.tipo) return J.clima.tipo; const b = biomaEm(x, z); return b === 2 ? 'areia' : b >= 6 ? null : b === 3 || b === 4 ? 'neve' : 'chuva'; };
const exposto = (x, y, z) => { for (let Y = y + 1; Y < Nucleo.H; Y++) if (SOLIDO[J.m.get(x, Y, z)]) return false; return true; };
function clima(dt) {
  const c = J.clima; if (!(J.criativo && c.fixo) && (c.t -= dt) <= 0) { c.chove = !c.chove; if (c.chove) c.n = sorteiaNivel(); c.t = c.chove ? sorte(90, 200) : sorte(300, 700); }
  c.i = trava(c.i + (c.chove ? dt : -dt) / (8 + (c.n || 1) * 5));
  if (c.i < .6 || (J.relFogo = (J.relFogo || 0) - dt) > 0) return; J.relFogo = 2;
  for (const f of J.j.fogueiras) {
    const [x, y, z] = f.p; if (J.m.get(x, y, z) !== B.fogueira || tempoEm(x, z) !== 'chuva' || !exposto(x, y, z)) continue;
    const k = f.p.join(); if (!J.cont.has(k)) J.cont.set(k, { t: 'forno', fogueira: true, slots: [null, null, null], fogo: 0, total: 0, prog: 0, xp: 0 });
    Object.assign(J.cont.get(k), { apagada: true, fogo: 0 }); por(x, y, z, B.fogueira_apagada); efeito('apaga');
    for (let i = 0; i < 8; i++) part(x + sorte(.3, .7), y + .4, z + sorte(.3, .7), [.5, .5, .55], { v: [0, sorte(.6, 1.4), 0], g: 0, vida: 1.4, tam: .14 });
  }
}
// O que cai do céu e o som da chuva (desenharChuva e somChuva) ficam em frentes/40-clima.js.

/* ---------- pássaros ---------- */
const AVES = [C.creme, C.coral, C.anilc];
function desenharAves(t) {
  const j = J.j, cam = R.cam.position; if (R.dia < .35 || (J.clima?.i || 0) > .5 || !J.livre) return;
  const base = j ? j.p : J.centro; if (!base) return;
  if (!J.aveC || Math.hypot(base[0] - J.aveC[0], base[2] - J.aveC[2]) > 80) J.aveC = [...base];
  for (let i = 0; i < 3; i++) J.aveC[i] += (base[i] - J.aveC[i]) * .002;
  for (let b = 0; b < 3; b++) {
    const gira = b % 2 ? -1 : 1, a = gira * t * (.11 + b * .02) + b * 2.2, raio = 18 + b * 9, cx = J.aveC[0] + Math.cos(a) * raio, cz = J.aveC[2] + Math.sin(a) * raio, cy = Math.max(J.aveC[1], Nucleo.MAR) + 24 + b * 5 + Math.sin(t * .3 + b) * 2;
    const yaw = Math.atan2(Math.sin(a) * gira, -Math.cos(a) * gira);
    for (let i = 0; i < 3 + b % 2; i++) {
      const lado = i % 2 ? 1 : -1, atras = Math.ceil(i / 2) * 1.3;
      const x = cx + Math.cos(yaw) * lado * atras + Math.sin(yaw) * atras, z = cz - Math.sin(yaw) * lado * atras + Math.cos(yaw) * atras, y = cy + Math.sin(t * 1.7 + i * 2 + b) * .35;
      if (Math.hypot(x - cam.x, z - cam.z) > 70) continue;
      desenharAve(b, x, y, z, yaw, t, i);
    }
  }
  if (j && J.estado === 'jogo' && Math.random() < .002) { const f = sorte(2200, 3200); efeito('ave'); }
}

/* ---------- peixes ---------- */
// prof: fundura mínima e máxima da coluna d'água; t: largura, altura, comprimento; v: velocidade; n: tamanho do cardume.
// Opcionais: onde({ x, z, prof, gruta }) decide o lugar (sem ele, só água a céu aberto), molde() e pose(f, por) trocam o desenho, pescou() responde quando esse peixe é o mais perto da boia.
const PEIXES = [
  { nome: 'lambari', cor: [.62, .72, .78], rabo: [.9, .72, .25], t: [.07, .11, .24], v: 1.5, n: 6, prof: [2, 7], peso: 5 },
  { nome: 'tilapia', cor: [.34, .42, .30], rabo: [.45, .35, .28], t: [.13, .24, .40], v: .8, n: 3, prof: [2, 9], peso: 4 },
  { nome: 'dourado', cor: [.95, .62, .08], rabo: [.85, .25, .05], t: [.16, .26, .60], v: 1.2, n: 1, prof: [3, 30], peso: 2 },
  { nome: 'palhaco', cor: [.95, .32, .05], faixa: [.95, .95, .9], rabo: [.9, .28, .04], t: [.11, .2, .3], v: .9, n: 3, prof: [3, 30], peso: 3 },
  { nome: 'cirurgiao', cor: [.07, .22, .80], rabo: [.98, .8, .1], t: [.09, .3, .34], v: 1.1, n: 4, prof: [4, 30], peso: 3 },
  { nome: 'listrado', cor: [.9, .82, .35], faixa: [.08, .1, .14], rabo: [.9, .75, .2], t: [.09, .32, .30], v: 1, n: 3, prof: [3, 14], peso: 3 },
  { nome: 'baiacu', cor: [.75, .66, .28], rabo: [.55, .45, .2], t: [.3, .28, .3], v: .45, n: 1, prof: [4, 30], peso: 1, espinhos: true },
  { nome: 'arraia', cor: [.24, .20, .30], rabo: [.18, .15, .22], t: [.9, .07, .6], v: .7, n: 1, prof: [7, 30], peso: 2, chao: true },
  { nome: 'lume', t: [.2, .22, .4], v: .6, n: 5, prof: [2, 30], peso: 5, onde: BI_ondeLume, molde: BI_moldeLume, pose: BI_poseLume, pescou: BI_pescouLume },
];
function especiePara(prof, lugar = {}) {
  const l = PEIXES.filter(e => prof >= e.prof[0] && prof <= e.prof[1] && (e.onde ? e.onde({ ...lugar, prof }) : !lugar.gruta)); if (!l.length) return null;
  let s = sorte(l.reduce((a, e) => a + e.peso, 0)); return l.find(e => (s -= e.peso) < 0) || l[0];
}
// Peixe não vive em queda d'água: no sumidouro a única água nessa altura é a cascata.
const naAgua = (x, y, z) => !!NIVEL[J.m.get(Math.floor(x), Math.floor(y), Math.floor(z))] && !J.g.sumidouro(x, z);
function peixes(dt) {
  const j = J.j, gruta = j.p[1] < Nucleo.MAR - 12 && !J.livre, alto = gruta ? Math.floor(j.p[1]) + 4 : Nucleo.MAR + 2, baixo = gruta ? alto - 16 : Nucleo.MAR - 6; // no fundo da terra a água procurada é a dos lagos dali
  if (J.peixes.length < 34) for (let i = 0; i < 6; i++) {
    const a = sorte(6.28), d = sorte(5, 34), x = j.p[0] + Math.cos(a) * d, z = j.p[2] + Math.sin(a) * d;
    let y = alto; while (y > baixo && !naAgua(x, y, z)) y--;
    if (!naAgua(x, y, z) || !naAgua(x, y - 1, z)) continue;
    let prof = 1; while (prof < 24 && naAgua(x, y - prof, z)) prof++;
    const e = especiePara(prof, { x: Math.floor(x), z: Math.floor(z), gruta }); if (!e) continue;
    const nado = e.chao ? y - prof + 1.25 : y - sorte(.2, Math.max(.4, Math.min(prof - .6, 6))), yaw = sorte(6.28);
    for (let k = 0; k < e.n; k++) { const p = [x + (k && sorte(-1.2, 1.2)), Math.min(y - .1, nado + (k && sorte(-.4, .4))), z + (k && sorte(-1.2, 1.2))]; if (naAgua(...p)) J.peixes.push({ p, e, yaw: yaw + sorte(-.3, .3), fase: sorte(9), tam: sorte(.8, 1.2), vira: sorte(1, 3) }); }
    break;
  }
  J.peixes = J.peixes.filter(f => {
    const [x, y, z] = f.p; if (Math.hypot(x - j.p[0], z - j.p[2]) > 42 || !naAgua(x, y, z)) return false;
    f.vira -= dt; if (f.vira <= 0) { f.vira = sorte(1.5, 4); f.alvo = f.yaw + sorte(-1.6, 1.6); }
    const susto = Math.hypot(x - j.p[0], y - j.p[1], z - j.p[2]) < 2.5, vel = f.e.v * (susto ? 2.8 : 1); if (susto) f.alvo = Math.atan2(j.p[0] - x, j.p[2] - z);
    let dy = (f.alvo ?? f.yaw) - f.yaw; f.yaw += Math.atan2(Math.sin(dy), Math.cos(dy)) * Math.min(1, dt * 4);
    const nx = x - Math.sin(f.yaw) * vel * dt, nz = z - Math.cos(f.yaw) * vel * dt;
    if (naAgua(nx - Math.sin(f.yaw) * .4, y, nz - Math.cos(f.yaw) * .4)) { f.p[0] = nx; f.p[2] = nz; } else { f.alvo = f.yaw + Math.PI + sorte(-.6, .6); f.vira = 1.5; }
    f.fase += dt * (3 + vel * 3); return true;
  });
}

/* ---------- pesca ---------- */
// Primeira água na linha da mira, sem atravessar paredes.
function miraAgua(max = 9) {
  const o = olho(), f = frente();
  for (let d = .6; d < max; d += .2) { const c = o.map((v, i) => Math.floor(v + f[i] * d)), id = J.m.get(...c); if (NIVEL[id]) return c; if (SOLIDO[id]) return null; }
  return null;
}
function pescar() {
  const p = J.pesca;
  if (p) {
    if (p.jogo) return; // durante a briga o botão só controla a barra
    if (p.janela > 0) return fisgar(p);
    J.pesca = null; efeito('escapou'); return;
  }
  const c = miraAgua(); if (!c) return recado('Mire na água para lançar a linha');
  const longe = f => Math.hypot(f.p[0] - c[0], f.p[2] - c[2]), perto = J.peixes.filter(f => longe(f) < 7).sort((a, b) => longe(a) - longe(b))[0];
  J.pesca = { p: [c[0] + .5, c[1] + .9, c[2] + .5], t: sorte(3, 9) * (perto ? .6 : 1) * (J.clima.i > .5 ? .7 : 1), janela: 0, k: J.j.sel, e: perto?.e };
  J.golpe = 1; efeito('lancar');
}
function linha(dt) {
  const p = J.pesca; $('#pescaria').hidden = !p?.jogo || J.estado !== 'jogo'; if (!p) return; const j = J.j;
  if (j.sel !== p.k || !itens[mao()?.k]?.pesca || Math.hypot(p.p[0] - j.p[0], p.p[2] - j.p[2]) > 13) { J.pesca = null; $('#pescaria').hidden = true; return; }
  if (p.jogo) return brigar(p, dt);
  if (p.janela > 0) { if ((p.janela -= dt) <= 0) { p.t = sorte(3, 8); recado('O peixe escapou'); } return; }
  if ((p.t -= dt) <= 0) {
    p.janela = 1.4; recado('Fisgou! Clique com o botão direito'); efeito('fisgou'); 
    for (let i = 0; i < 12; i++) part(p.p[0], p.p[1] + .1, p.p[2], [.7, .85, 1], { v: [sorte(-1.5, 1.5), sorte(1, 3), sorte(-1.5, 1.5)], vida: .7, tam: .07, brilho: .3 });
  }
}
/* A briga: segure o botão do mouse para a barra subir, solte para descer, e mantenha o peixe dentro dela. */
const BARRA_PESCA = .28;
const BRIGAS = [['Peixe manso', 1.6, 1.5], ['Peixe arisco', 2.6, 1], ['Peixe brigão', 3.8, .65]];
function fisgar(p) {
  const r = Math.random(), tipo = r < .5 ? 0 : r < .83 ? 1 : 2;
  p.janela = 0; p.jogo = { tipo, zona: 0, vz: 0, f: .2, alvo: .5, troca: .4, prog: .35, dentro: 0, total: 0 };
  $('#pescaria b').textContent = BRIGAS[tipo][0]; J.golpe = 1; J.minera = null; efeito('cheio');
}
function brigar(p, dt) {
  const g = p.jogo; if (J.estado !== 'jogo') return;
  const [, vel, pausa] = BRIGAS[g.tipo], segura = J.rato[0] || J.rato[2];
  g.vz = (g.vz + (segura ? 2.6 : -2.2) * dt) * Math.max(0, 1 - dt * 2.2); g.zona += g.vz * dt;
  if (g.zona < 0) { g.zona = 0; g.vz = Math.max(0, -g.vz * .3); } else if (g.zona > 1 - BARRA_PESCA) { g.zona = 1 - BARRA_PESCA; g.vz = Math.min(0, -g.vz * .3); }
  if ((g.troca -= dt) <= 0) { g.troca = pausa * sorte(.6, 1.5); g.alvo = sorte(.04, .96); }
  g.f += (g.alvo - g.f) * Math.min(1, dt * vel);
  const dentro = g.f >= g.zona && g.f <= g.zona + BARRA_PESCA; g.total += dt; if (dentro) g.dentro += dt;
  // No primeiro instante o progresso não cai, para dar tempo de reagir.
  g.prog += dentro ? dt * .24 : g.total > .8 ? -dt * .17 : 0;
  const e = $('#pescaria'); e.classList.toggle('dentro', dentro);
  e.style.setProperty('--z', g.zona); e.style.setProperty('--f', g.f); e.style.setProperty('--p', trava(g.prog));
  if ((g.relSom = (g.relSom || 0) - dt) <= 0 && segura) { g.relSom = .55; efeito('molinete'); }
  if (g.prog >= 1) pegar(p); else if (g.prog <= 0) { J.pesca = null; e.hidden = true; recado('O peixe escapou'); efeito('escapou'); }
}
// Quanto mais tempo o peixe ficou dentro da barra, melhor a qualidade.
function pegar(p) {
  const g = p.jogo, r = g.dentro / g.total, q = r >= .85 ? 2 : r >= .68 ? 1 : 0, k = 'peixe_cru' + SUFIXO[q], s = novo(k, 1);
  J.pesca = null; $('#pescaria').hidden = true; if (guardar(J.j.inv, s)) soltar(s, J.j.p);
  conta('peixes'); ganhar(3 + q * 2 + g.tipo); usarFerr(); efeito('pescou'); 
  recado(`Você pescou: ${itens[k].n}`); p.e?.pescou?.(q);
}
function desenharLinha(t) {
  const p = J.pesca; if (!p) return; const y = p.p[1] + (p.janela > 0 ? -.18 + Math.sin(t * 30) * .06 : Math.sin(t * 2.5) * .025), luz = luzEm([p.p[0], p.p[1] + .5, p.p[2]]);
  for (const [dy, a, cor] of [[.02, .16, C.coral], [.13, .1, C.creme]]) { monta(mA, p.p[0], y + dy, p.p[2], 0, 0, 0, a, a * .8, a); R.peca(mA, cor, luz, { redondo: .8, brilho: .2 }); }
  // O fio sai da ponta da vara: fioDaVara.
}

/* ---------- barco ---------- */
const caixaBarco = b => [b.p[0] - .75, b.p[1] - .2, b.p[2] - .75, b.p[0] + .75, b.p[1] + .45, b.p[2] + .75];
function barcoNaMira() {
  const o = olho(), f = frente(); let melhor = -1, t = 4;
  J.barcos.forEach((b, i) => { const h = raioCaixa(o, f, caixaBarco(b)); if (h && h.t < t) { t = h.t; melhor = i; } });
  return melhor;
}
function lancarBarco() {
  const c = miraAgua(5); if (!c || NIVEL[J.m.get(c[0], c[1] + 1, c[2])]) return recado('Coloque o barco na superfície da água');
  J.barcos.push({ p: [c[0] + .5, c[1] + .86, c[2] + .5], yaw: J.j.yaw, v: 0 }); gastarMao(); efeito('remo'); J.golpe = 1;
}
function recolherBarco() {
  const i = barcoNaMira(); if (i < 0 || J.j.barco != null) return false;
  const [b] = J.barcos.splice(i, 1); soltar(novo('barco', 1), [b.p[0], b.p[1] + .4, b.p[2]]); Som.bloco(B.tabua, true); J.golpe = 1; return true;
}
function embarcar(i) { J.j.barco = i; J.tecla.KeyC = false; conta('remou'); efeito('remo'); recado('W e S remam, A e D viram, C desembarca'); }
function desembarcar() {
  const j = J.j, b = J.barcos[j.barco]; j.barco = null; J.tecla.KeyC = false; if (!b) return;
  b.v = 0; const y = Math.floor(b.p[1]);
  for (let r = 1; r <= 4; r++) for (let a = 0; a < 16; a++) for (const dy of [1, 0, 2]) {
    const X = Math.floor(b.p[0] + Math.cos(a * Math.PI / 8) * r), Z = Math.floor(b.p[2] + Math.sin(a * Math.PI / 8) * r), p = [X + .5, y + dy + .01, Z + .5];
    if (SOLIDO[J.m.get(X, y + dy - 1, Z)] && !NIVEL[J.m.get(X, y + dy, Z)] && livreEm(p, .3, 1.75)) { j.p = p; j.pico = p[1]; return; }
  }
  j.p = [b.p[0] + 1, b.p[1], b.p[2]]; j.pico = j.p[1];
}
function navegar(dt) {
  const j = J.j, b = J.barcos[j.barco], k = J.estado === 'jogo' ? J.tecla : {}; if (!b) { j.barco = null; return; }
  if (k.KeyC) return desembarcar();
  const gira = (k.KeyA ? 1 : 0) - (k.KeyD ? 1 : 0), rema = (k.KeyW ? 1 : 0) - (k.KeyS ? .5 : 0);
  b.yaw += gira * dt * 1.8; j.yaw += gira * dt * 1.8; b.v += (rema * 6 - b.v) * Math.min(1, dt * 1.4);
  const fx = -Math.sin(b.yaw), fz = -Math.cos(b.yaw), x = b.p[0] + fx * b.v * dt, z = b.p[2] + fz * b.v * dt, s = Math.sign(b.v) * .8, y = Math.floor(b.p[1]);
  if (naAgua(x + fx * s, y, z + fz * s) && !SOLIDO[J.m.get(Math.floor(x + fx * s), y + 1, Math.floor(z + fz * s))]) { b.p[0] = x; b.p[2] = z; } else b.v = 0;
  j.p = [b.p[0], b.p[1] - .1, b.p[2]]; j.v = [0, 0, 0]; j.pico = j.p[1]; j.chao = true; j.agacha = true; j.ritmo = 0; j.ar = Math.min(arMax(), j.ar + dt * 5); j.inv0 = Math.max(0, (j.inv0 || 0) - dt); J.subm = false;
  if (Math.abs(b.v) > 1.5 && Math.random() < dt * 14) part(b.p[0] - fx * .8 + sorte(-.3, .3), b.p[1] + .05, b.p[2] - fz * .8 + sorte(-.3, .3), [.75, .88, 1], { v: [0, sorte(.4, 1.2), 0], g: 5, vida: .6, tam: .09, brilho: .2 });
  if (rema && (J.relRemo = (J.relRemo || 0) - dt) <= 0) { J.relRemo = .8; efeito('remo'); }
}
const MADEIRA = hex('#8a5f42').map(v => v * v), MADEIRA2 = hex('#b98a5c').map(v => v * v);
const CASCO = [[0, -.1, 0, .8, .14, 1.35, MADEIRA], [.45, .08, 0, .14, .32, 1.35, MADEIRA2], [-.45, .08, 0, .14, .32, 1.35, MADEIRA2], [0, .08, .72, .9, .32, .14, MADEIRA2], [0, .08, -.74, .62, .3, .14, MADEIRA2], [0, .1, -.9, .3, .24, .2, MADEIRA], [0, .08, .28, .78, .07, .22, MADEIRA]];
function desenharBarcos(t) {
  for (const b of J.barcos) {
    const luz = luzEm([b.p[0], b.p[1] + .6, b.p[2]]); monta(mA, b.p[0], b.p[1] + Math.sin(t * 1.8 + b.p[0]) * .03, b.p[2], 0, b.yaw, Math.sin(t * 1.3) * .02, 1, 1, 1);
    for (const [x, y, z, sx, sy, sz, cor] of CASCO) { monta(mB, x, y, z, 0, 0, 0, sx, sy, sz); mB.premultiply(mA); R.peca(mB, cor, luz, { redondo: .15 }); }
  }
}

/* ---------- criação de animais ---------- */
const COMIDA = { bolim: ['espiga', 'semente', 'racao'], galhudo: ['bagas', 'maca', 'racao'], pipoco: ['semente', 'bagas', 'cenoura', 'racao'] };
const guardaMob = m => ({ t: m.t, p: [...m.p], vida: m.vida, filhote: m.filhote, pelado: m.pelado, cria: m.cria });
function crescer(m, filhote) { const k = filhote ? .55 : 1; m.filhote = filhote; m.l = m.d.l * k; m.h = m.d.h * k; }
const escalaDe = m => m.filhote > 0 ? .55 : 1;
const rebanhoCheio = () => J.rebanho.length + J.mobs.filter(m => m.manso).length >= 30;
const coracoes = m => { for (let i = 0; i < 6; i++) part(m.p[0] + sorte(-.4, .4), m.p[1] + m.h + sorte(.3), m.p[2] + sorte(-.4, .4), [2, .35, .6], { v: [0, sorte(.4, 1), 0], g: 0, vida: 1.1, tam: .11, brilho: 1 }); };
function tratar(m) {
  const s = mao(); if (!s || m.d.mau) return false;
  if (itens[s.k].tosa) {
    if (m.t !== 'bolim') recado('Só o Bolim dá felpa'); else if (m.filhote > 0 || m.pelado > 0) recado('A felpa ainda está crescendo');
    else { soltar(novo('felpa', 1 + (Math.random() * 3 | 0)), [m.p[0], m.p[1] + .8, m.p[2]]); m.pelado = 200; m.manso = true; usarFerr(); conta('tosas'); efeito('tosar'); J.golpe = 1; }
    return true;
  }
  if (!COMIDA[m.t]?.includes(baseDe(s.k))) return false;
  if (m.filhote > 0 || m.amor > 0 || m.cria > 0) recado('Ele não quer comer agora');
  else if (rebanhoCheio() && !m.manso) recado('Seu rebanho já está no limite');
  else { m.amor = 30; m.manso = true; gastarMao(); coracoes(m); efeito('carinho'); J.golpe = 1; }
  return true;
}
// Quem está com fome de cria procura o par; os outros seguem a comida na mão.
function atraido(m) {
  if (m.d.mau) return null;
  if (m.amor > 0) { const par = J.mobs.find(o => o !== m && o.t === m.t && o.amor > 0 && Math.hypot(o.p[0] - m.p[0], o.p[2] - m.p[2]) < 9); if (par) return par.p; }
  const s = mao(), j = J.j; return s && COMIDA[m.t]?.includes(baseDe(s.k)) && Math.hypot(j.p[0] - m.p[0], j.p[1] - m.p[1], j.p[2] - m.p[2]) < 10 ? j.p : null;
}
function criacao(dt) {
  for (const m of J.mobs) {
    if (m.amor > 0) m.amor -= dt; if (m.cria > 0) m.cria -= dt; if (m.pelado > 0) m.pelado -= dt;
    if (m.filhote > 0 && (m.filhote -= dt) <= 0) crescer(m, 0);
  }
  for (const m of J.mobs) {
    if (!(m.amor > 0)) continue; const par = J.mobs.find(o => o !== m && o.t === m.t && o.amor > 0 && Math.hypot(o.p[0] - m.p[0], o.p[2] - m.p[2]) < 2.2); if (!par) continue;
    m.amor = par.amor = 0; m.cria = par.cria = 120; const f = criarMob(m.t, [(m.p[0] + par.p[0]) / 2, m.p[1] + .1, (m.p[2] + par.p[2]) / 2]);
    f.manso = true; crescer(f, 240); coracoes(f); conta('crias'); ganhar(3); recado(`Nasceu um filhote de ${m.d.n}`);
  }
  // Animais cuidados não somem: ficam guardados até você voltar.
  J.rebanho = J.rebanho.filter(r => {
    if (Math.hypot(r.p[0] - J.j.p[0], r.p[2] - J.j.p[2]) > 60 || !J.m.chunk(Math.floor(r.p[0]) >> 4, Math.floor(r.p[2]) >> 4)) return true;
    const m = criarMob(r.t, r.p); Object.assign(m, { manso: true, vida: r.vida, pelado: r.pelado, cria: r.cria }); crescer(m, r.filhote || 0); return false;
  });
}

/* ---------- o Guardião do Véu ---------- */
MOB.guardiao = { n: 'Guardião do Véu', mau: true, chefe: true, ia: () => true, aoFerir: (m, d) => GU_fere(m, d), vida: 1900, l: .9, h: 3.3, vel: 2.3, dano: 6, xp: 90, voz: [65, 35], cai: [['coroa_veu', 1, 1], ['essencia', 4, 7], ['prisma', 2, 3]], fumo: C.roxo, pecas: [
  [0, 1.95, 0, 1.3, 1.3, .8, C.noite, .5], [0, 2.0, -.42, .46, .46, .12, C.roxo, .5, 2], [0, 2.95, -.05, .7, .6, .62, C.noitec, .6], [.17, 3.0, -.38, .14, .09, .06, C.brasa, .5, 2.8], [-.17, 3.0, -.38, .14, .09, .06, C.brasa, .5, 2.8],
  ...[1, -1].flatMap(s => [[s * .38, 3.45, 0, .14, .5, .14, C.osso, .5], [s * .56, 3.72, 0, .34, .12, .12, C.osso, .5], [s * .95, 2.3, 0, .46, .46, .56, C.noitec, .4], [s * 1.02, 1.5, -.05, .3, 1.1, .34, C.noite, .5], [s * 1.02, .85, -.1, .42, .4, .46, C.roxo, .4, .9]]),
  [.34, .65, 0, .42, 1.3, .46, C.noite, .4, 0, 'perna', 0], [-.34, .65, 0, .42, 1.3, .46, C.noite, .4, 0, 'perna', 1],
  ...[0, 1, 2, 3, 4].map(i => [0, 2.2, 0, .18, .55, .18, C.roxo, .2, 1.6, 'orbita', i])] };
BICHOS.guardiao = ['Remendava o Véu, e o Véu o remendou. Cada feitiço dele se desenha antes de ferir: saia do desenho. Quando os anéis em volta dele se partem, é a hora de bater.', 'Observatório do Véu, ruína rara de cúpula partida. De noite, um feixe fraco sai dela para o céu. Toque o selo da entrada'];
// Barra do chefe que estiver lutando. Quem chama e conduz cada um é a frente dele: src/frentes/20-chefes* e 80-guardiao*. de: pedaço do corpo de um chefe grande.
function chefe() {
  const m = J.mobs.find(m => m.d.chefe && !m.de), barra = $('#chefe'); barra.hidden = !m; if (!m) return;
  if (barra.firstElementChild.textContent !== m.d.n) barra.firstElementChild.textContent = m.d.n; barra.style.setProperty('--v', trava(m.vida / m.d.vida));
}

/* ---------- missões ---------- */
const temFerrite = j => Object.values(j.mod || {}).some(n => n >= 4);
const MISSOES = [
  ['fogo', 'Faça sua primeira fogueira', j => j.fogueiras.length, [['carne_assada', 3]], 8],
  ['placa', 'Escreva em uma placa', () => [...J.cont.values()].some(c => c.t === 'placa' && c.texto), [['lanterna', 4]], 6],
  ['bichos', 'Anote 3 animais ou criaturas no diário', j => Object.keys(j.diario).length >= 3, [['pao', 3]], 10],
  ['peixe', 'Pesque 3 peixes', () => stats().peixes >= 3, [['peixe_assado', 3]], 15],
  ['barco', 'Navegue em um barco', () => stats().remou, [['corda', 6]], 10],
  ['tosa', 'Colha a felpa de um Bolim', () => stats().tosas, [['semente', 6]], 8],
  ['cria', 'Veja nascer um filhote', () => stats().crias, [['bagas', 8]], 15],
  ['viagem', 'Viaje entre fogueiras', () => stats().viagens, [['carvao', 6]], 10],
  ['ferro', 'Melhore um módulo até Mk IV', temFerrite, [['elixir', 2]], 20],
  ['chefe', 'Vença o Guardião do Véu', () => stats().chefes, [['prisma', 5]], 60],
];
const premio = (itensP, xp) => itensP.map(([k, n]) => `${n} ${itens[k].n}`).join(', ') + ` e ${xp} XP`;
function missoes() {
  const j = J.j, feitas = j.missoes || (j.missoes = {});
  for (const [id, titulo, ok, ganha, xp] of MISSOES) {
    if (feitas[id] || !ok(j)) continue; feitas[id] = 1;
    for (const [k, n] of ganha) { const s = novo(k, n), resta = guardar(j.inv, s); if (resta) soltar({ ...s, n: resta }, j.p); }
    ganhar(xp); recado(`Missão concluída: ${titulo}`); efeito('missao'); J.mudou = true; return;
  }
}
function telaMissoes() {
  if (J.criativo) return '';
  const feitas = J.j.missoes || {};
  return `<h3>Missões <small>${Object.keys(feitas).length} de ${MISSOES.length}</small></h3><div class="missoes">${MISSOES.map(([id, titulo, , ganha, xp]) => `<div class="missao${feitas[id] ? ' feita' : ''}" data-missao="${id}"><b>${feitas[id] ? '✓' : ''}</b><span>${titulo}<small>${premio(ganha, xp)}</small></span></div>`).join('')}</div>`;
}

/* ---------- usar ---------- */
// Tudo o que o botão direito faz e não é pôr bloco. Devolve true se tratou o clique.
function usarVida() {
  const j = J.j, a = J.alvo, s = mao(), it = s && itens[s.k];
  if (j.barco != null) { desembarcar(); return true; }
  if (J.pesca) { pescar(); return true; }
  if (it?.ovo) { if (a) { const m = criarMob(it.ovo, [a.x + a.n[0] + .5, a.y + a.n[1] + .05, a.z + a.n[2] + .5]); m.manso = !m.d.mau; J.golpe = 1; coracoes(m); } return true; }
  if (J.alvoMob) return tratar(J.alvoMob);
  const posto = mercadorNaMira(); if (posto) { const k = registrarPosto(posto); if (!atendem()) { recado('O mercador se recolheu. Volte quando o sol nascer.'); return true; } abrirTela('troca', k); efeito('diario'); return true; }
  const i = barcoNaMira(); if (i >= 0 && !j.agacha) { embarcar(i); return true; }
  if (it?.pesca) { pescar(); return true; }
  if (s?.k === 'barco') { lancarBarco(); return true; }
  if (!a || j.agacha) return false;
  const k = a.x + ',' + a.y + ',' + a.z;
  if (blocos[a.id].letreiro) { if (!J.cont.has(k)) J.cont.set(k, { t: 'placa', texto: '' }); abrirTela('placa', k); return true; }
  if (a.id === B.fogueira_apagada) {
    if (J.clima.i > .5 && exposto(a.x, a.y, a.z) && tempoEm(a.x, a.z) === 'chuva') recado('A chuva não deixa acender. Cubra a fogueira.');
    else { const c = J.cont.get(k); if (c) c.apagada = false; por(a.x, a.y, a.z, B.fogueira); Som.forja(); faiscas(a.x, a.y, a.z, 12); }
    return true;
  }
  return false;
}

/* ---------- a cada quadro ---------- */
function viver(dt) {
  if (J.estado === 'jogo') lembrarPostos(); clima(dt); plantio(dt); peixes(dt); linha(dt); criacao(dt); chefe(); for (const f of FRENTES) f.tick?.(dt);
  if ((J.relMissao = (J.relMissao || 0) - dt) <= 0) { J.relMissao = .5; if (J.estado !== 'morto' && !J.criativo) { missoes(); missoesPlantio(); } }
}
function desenharVida(t) {
  desenharAves(t); desenharChuva(t); if (!J.j) return; desenharPeixes(); desenharBarcos(t); desenharMercadores(t); if (J.estado !== 'menu' && J.estado !== 'morto') desenharLinha(t); for (const f of FRENTES) f.desenhar?.(t);
}

/* ====================== MODO CONSTRUTOR ====================== */
// Blocos que na sobrevivência não viram item, e as criaturas, só existem no catálogo.
for (const k of ['relva', 'relva_ouro', 'relva_neve', 'folha_mar', 'folha_rubra', 'folha_gelo', 'capim', 'gelo', 'cristal', 'arbusto', 'agua', 'magma', 'v_carvao', 'v_cobre', 'v_ferro', 'v_prisma', 'v_diamante'])
  if (!itens[k] && B[k] !== undefined) itens[k] = { k, n: blocos[B[k]].n, max: 60, bloco: B[k], so: true };
for (const k of Object.keys(MOB)) itens['ovo_' + k] = { k: 'ovo_' + k, n: MOB[k].n, max: 60, ovo: k, so: true, info: 'Use no chão para chamar' };
const MOVEIS = /^(degrau_|escada_|cerca|letreiro|porta|catre|bau|placa_vidro|lanterna|corda|fogueira)/;
const MAQUINAS = /^(bancada|fornalha|refinador|fabricador|ger_|celula)/, ROBOS = /^(robo_|modulo_|registro_automato)/;
const NATUREZA = /^(flor_|cogumelo|cogu_(pao|amargo)$|junco|musgo_lume|muda_|espinheiro|capim|arbusto|brasa_flor|sol_seco|estrela_gelo|folha_|samambaia|trevo|tufo_|grama_)/;
const categoria = it => it.ovo ? 'Criaturas' : ROBOS.test(it.k) ? 'Robôs' : MAQUINAS.test(it.k) ? 'Máquinas' : MOVEIS.test(it.k) ? 'Construção' : it.ferr || it.tiro || it.pesca || it.tosa || it.regador || it.aduba || it.k === 'barco' || it.k === 'multi' ? 'Ferramentas' : it.veste !== undefined ? 'Proteção' : it.come ? 'Comida' : NATUREZA.test(it.k) ? 'Natureza' : it.bloco ? 'Blocos' : 'Materiais';
const CATEGORIAS = ['Blocos', 'Natureza', 'Construção', 'Máquinas', 'Robôs', 'Ferramentas', 'Proteção', 'Comida', 'Materiais', 'Criaturas'];
// Dentro da categoria, os parentes ficam juntos: ferramentas por tipo, armaduras por parte, o resto pelo começo do nome.
const parentes = it => it.ferr ? 'f' + it.ferr : it.veste !== undefined ? 'v' + it.veste : ROBOS.test(it.k) ? (it.k.startsWith('robo_') ? '0' : '1') : /^(degrau|escada|bau|ger|muda|tinta|flor|semente|tronco|lanterna)_?/.test(it.k) ? it.k.split('_')[0] : null;
function ordenar(lista) { const onde = new Map(); lista.forEach((it, i) => { const p = parentes(it); if (p !== null && !onde.has(p)) onde.set(p, i); }); return lista.map((it, i) => [it, onde.get(parentes(it)) ?? i, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]); }
let catAtual = 'Blocos', catBusca = '', vistaCri = 'itens', quantos = 1, arrasto = null, semClique = false;
const QUANTIAS = [[1, '1'], [10, '10'], [32, '32'], [999, 'Pilha']];
function kitConstrutor() { ['tabua', 'pedra', 'tijolo', 'vidro', 'lanterna', 'escada_tabua', 'cerca', 'porta'].forEach((k, i) => { if (itens[k]) J.j.inv[i] = novo(k, 1); }); }
const pilhaDe = (k, n) => novo(k, trava(Math.round(n) || 1, 1, itens[k].max));
// n vazio: pega o item sem mexer na quantidade de quem já está na barra.
function darItem(k, n) {
  const j = J.j; let i = j.inv.slice(0, BARRA).findIndex(q => q?.k === k);
  if (i < 0) { i = !j.inv[j.sel] ? j.sel : j.inv.slice(0, BARRA).findIndex(q => !q); if (i < 0) i = j.sel; j.inv[i] = pilhaDe(k, n || 1); }
  else if (n) j.inv[i] = pilhaDe(k, n);
  j.sel = i; J.mudou = true; efeito('barra');
}
function copiarBloco() {
  if (!J.alvo) return; const b = blocos[J.alvo.id], k = [b.k, b.drop].find(k => itens[k]); if (k) darItem(k);
}
function pecasCatalogo() {
  const q = semAcento(catBusca.trim()), lista = ordenar(Object.values(itens).filter(it => !it.q && (q ? semAcento(it.n).includes(q) : categoria(it) === catAtual)));
  $('#catalogo').innerHTML = lista.length ? lista.map(it => `<button class="peca" data-dar="${it.k}" title="${esc(it.n)}"><img src="${icone(it.k)}" alt="" draggable="false"><span>${esc(it.n)}</span></button>`).join('') : '<p class="dica">Nada com esse nome.</p>';
}
function vagasCatalogo() {
  $('#vagas').innerHTML = Array.from({ length: BARRA }, (_, i) => { const s = J.j.inv[i]; return `<button class="peca${i === J.j.sel ? ' on' : ''}" data-vaga="${i}" aria-label="Espaço ${i + 1}"><kbd>${i + 1}</kbd>${s ? `<img src="${icone(s.k)}" alt="${esc(itens[s.k].n)}" draggable="false">${s.n > 1 ? `<b>${s.n}</b>` : ''}` : ''}</button>`; }).join('');
}

/* ---------- movimentação ---------- */
const DESTINOS = [0, 1, 2, 3, 4, 5, 8, 6, 7];
// Procura em anéis cada vez maiores o ponto mais perto do bioma, e entra um pouco nele para não parar na beirada.
function acharBioma(bio) {
  const j = J.j, [px, , pz] = j.p, serve = (x, z) => { const c = J.g.coluna(x, z); return c.bio === bio && !c.lava && !c.brasa ? c : null; };
  for (let r = 0; r <= 7200; r += 28) {
    const n = Math.max(1, Math.ceil(r * 6.2832 / 28));
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.2832, x = Math.floor(px + Math.cos(a) * r), z = Math.floor(pz + Math.sin(a) * r); if (!serve(x, z)) continue;
      for (const d of [56, 40, 24, 12, 0]) { const X = Math.floor(px + Math.cos(a) * (r + d)), Z = Math.floor(pz + Math.sin(a) * (r + d)), c = serve(X, Z); if (c) return [X, Math.max(c.h, Nucleo.MAR) + 1, Z]; }
    }
  }
  return null;
}
function teleportar(bio) {
  const p = acharBioma(bio); if (!p) return recado(`Não achei ${NOME_BIOMA[bio]} por perto neste mundo`);
  const longe = Math.round(Math.hypot(p[0] - J.j.p[0], p[2] - J.j.p[2]));
  viajar(p, 0); recado(`${NOME_BIOMA[bio]}, a ${longe} blocos`);
}
const faixaCri = (k, nome, a, b, passo, v, ver) => `<label class="faixa"><span>${nome}<b>${ver(v)}</b></span><input type="range" data-cri="${k}" min="${a}" max="${b}" step="${passo}" value="${v}"></label>`;
const vezes = v => `${String(+(+v).toFixed(2)).replace('.', ',')}×`;
// A hora do mundo vai de 0 (amanhece) a 1; no relógio, o amanhecer são 6 h.
const relogio = t => { const m = Math.round((t * 24 + 6) * 60) % 1440; return `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const opcoesCri = (k, atual, l) => `<div class="escolhas">${l.map(([v, n]) => `<button data-${k}="${v}" class="${String(v) === String(atual) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
function corpoConstrutor() {
  const c = J.clima, el = $('#corpoCri');
  document.querySelectorAll('[data-vista]').forEach(b => b.classList.toggle('on', b.dataset.vista === vistaCri));
  if (vistaCri === 'mov') {
    el.innerHTML = `<h3>Velocidade</h3>${faixaCri('velCorre', 'Corrida', 1, 3, .25, OP.velCorre, vezes)}${faixaCri('velVoo', 'Voo', 1, 3, .25, OP.velVoo, vezes)}<p class="dica">Voo: dois toques no Espaço liga e desliga, R acelera.</p><h3>Ir ao bioma mais próximo</h3><div class="escolhas destinos">${DESTINOS.map(b => `<button data-bioma="${b}">${NOME_BIOMA[b]}</button>`).join('')}</div>`;
  } else if (vistaCri === 'clima') {
    el.innerHTML = `<h3>Período do dia</h3>${opcoesCri('hora', '', [[.02, 'Amanhecer'], [.1, 'Manhã'], [.25, 'Meio-dia'], [.38, 'Tarde'], [.49, 'Entardecer'], [.62, 'Noite'], [.75, 'Meia-noite']])}${faixaCri('relogio', 'Relógio', 0, .995, .005, +J.t.toFixed(3), relogio)}
      <h3>Velocidade do dia</h3>${opcoesCri('ritmo', c.ritmo ?? 1, [[0, 'Parado'], [.5, 'Lento'], [1, 'Normal'], [4, '4×'], [20, '20×']])}
      <h3>Tempo</h3>${opcoesCri('forca', c.chove ? c.n || 1 : 0, [[0, 'Limpo'], [1, 'Fechando'], [2, 'Tempestade'], [3, 'Céu fechado']])}
      <h3>O que cai do céu</h3>${opcoesCri('queda', c.tipo || '', [['', 'Do bioma'], ['chuva', 'Chuva'], ['neve', 'Neve'], ['areia', 'Areia']])}
      <h3>O tempo muda sozinho?</h3>${opcoesCri('fixo', c.fixo ? 1 : 0, [[0, 'Sim'], [1, 'Não, manter assim']])}`;
  } else {
    el.innerHTML = `<div class="busca"><input id="buscaCat" type="search" placeholder="Buscar em tudo" autocomplete="off" aria-label="Buscar item" value="${esc(catBusca)}"></div><nav class="abas">${CATEGORIAS.map(n => `<button data-cat="${n}" class="${n === catAtual ? 'on' : ''}">${n}</button>`).join('')}</nav>
      <div class="quantia"><span>Quantidade</span>${opcoesCri('quantos', quantos, QUANTIAS)}<input type="number" data-cri="quantos" min="1" max="60" value="${Math.min(quantos, 60)}" aria-label="Quantidade"></div><div id="catalogo"></div>
      <p class="dica"><kbd>Shift</kbd> + clique pega a pilha inteira · arraste para a barra · na barra, <kbd>Shift</kbd> + clique ou arrastar para fora remove</p>`;
    $('#buscaCat').oninput = e => { catBusca = e.target.value; pecasCatalogo(); }; pecasCatalogo();
  }
}
function telaConstrutor() {
  catBusca = ''; arrasto = null; semClique = false;
  $('#tela').innerHTML = `<div class="painel construtor"><header class="topo-tela"><h2>Construtor</h2><span><kbd>E</kbd> fecha</span><button class="mini" data-acao="mapa">Mapa <kbd>M</kbd></button><button class="mini" data-acao="diario">Diário <kbd>J</kbd></button><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header>
    <nav class="abas vistas"><button data-vista="itens">Itens</button><button data-vista="mov">Movimentação</button><button data-vista="clima">Clima</button></nav><div id="corpoCri"></div><h3 class="titulo-barra">Barra rápida <button class="mini" data-limpar>Esvaziar o espaço</button></h3><div id="vagas"></div></div>`;
  corpoConstrutor(); vagasCatalogo();
}
$('#tela').addEventListener('click', e => {
  if (J.tela?.t !== 'criativo') return; const b = e.target.closest('button'); if (!b) return; const d = b.dataset, c = J.clima;
  if (semClique) { semClique = false; return; }
  const marca = () => b.parentElement.querySelectorAll('button').forEach(q => q.classList.toggle('on', q === b));
  if (d.dar) { darItem(d.dar, e.shiftKey ? 999 : quantos); vagasCatalogo(); }
  else if (d.vaga !== undefined) { if (e.shiftKey) { J.j.inv[+d.vaga] = null; J.mudou = true; efeito('mover'); } else J.j.sel = +d.vaga; vagasCatalogo(); }
  else if (d.vista) { vistaCri = d.vista; corpoConstrutor(); efeito('opcao'); }
  else if (d.cat) { catAtual = d.cat; catBusca = $('#buscaCat').value = ''; marca(); pecasCatalogo(); }
  else if (d.limpar !== undefined) { J.j.inv[J.j.sel] = null; J.mudou = true; vagasCatalogo(); }
  else if (d.quantos) { quantos = +d.quantos; $('[data-cri="quantos"]').value = Math.min(quantos, 60); marca(); efeito('opcao'); }
  else if (d.bioma) teleportar(+d.bioma);
  else if (d.hora) { J.t = +d.hora; const r = $('[data-cri="relogio"]'); r.value = J.t; r.parentElement.querySelector('b').textContent = relogio(J.t); J.mudou = true; efeito('opcao'); }
  else if (d.ritmo !== undefined) { c.ritmo = +d.ritmo; marca(); J.mudou = true; efeito('opcao'); }
  else if (d.forca !== undefined) { const n = +d.forca; c.chove = n > 0; if (n) c.n = n; c.t = 600; marca(); J.mudou = true; efeito('opcao'); }
  else if (d.queda !== undefined) { c.tipo = d.queda || null; CL_refazer(); marca(); J.mudou = true; efeito('opcao'); }
  else if (d.fixo !== undefined) { c.fixo = !!+d.fixo; marca(); J.mudou = true; efeito('opcao'); }
});
$('#tela').addEventListener('input', e => {
  const k = e.target.dataset?.cri; if (J.tela?.t !== 'criativo' || !k) return; const v = +e.target.value, b = e.target.parentElement.querySelector('b');
  if (k === 'quantos') { quantos = trava(Math.round(v) || 1, 1, 60); document.querySelectorAll('[data-quantos]').forEach(q => q.classList.toggle('on', +q.dataset.quantos === quantos)); return; }
  if (k === 'relogio') { J.t = v; J.mudou = true; b.textContent = relogio(v); return; }
  OP[k] = v; b.textContent = vezes(v); gravar('opcoes', OP);
});
// Arrastar do catálogo para a barra, trocar de lugar nela, ou tirar arrastando para fora.
$('#tela').addEventListener('mousedown', e => {
  if (J.tela?.t !== 'criativo' || e.button !== 0) return; semClique = false;
  const b = e.target.closest('[data-dar],[data-vaga]'); if (!b) return; e.preventDefault();
  const vaga = b.dataset.vaga === undefined ? null : +b.dataset.vaga, s = vaga === null ? pilhaDe(b.dataset.dar, e.shiftKey ? 999 : quantos) : J.j.inv[vaga];
  if (s) arrasto = { s, vaga, x: e.clientX, y: e.clientY, andou: false };
});
addEventListener('mousemove', e => {
  if (!arrasto || arrasto.andou || Math.hypot(e.clientX - arrasto.x, e.clientY - arrasto.y) < 6) return;
  arrasto.andou = true; pintarEspaco($('#cursor'), arrasto.s);
});
addEventListener('mouseup', e => {
  const a = arrasto; arrasto = null; if (!a?.andou) return; pintarEspaco($('#cursor'), null); if (J.tela?.t !== 'criativo') return;
  semClique = true; setTimeout(() => semClique = false, 0);
  const alvo = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-vaga]'), inv = J.j.inv;
  if (alvo) { const i = +alvo.dataset.vaga; if (a.vaga === null) inv[i] = a.s; else [inv[a.vaga], inv[i]] = [inv[i], inv[a.vaga]]; J.j.sel = i; efeito('mover'); }
  else if (a.vaga !== null) { inv[a.vaga] = null; efeito('mover'); }
  J.mudou = true; vagasCatalogo();
});
