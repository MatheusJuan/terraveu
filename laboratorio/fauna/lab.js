/* ====================== LABORATÓRIO DA FAUNA ====================== */
// Entra no lugar da abertura do jogo: mesmo motor, mesmas malhas e mesmas poses. LAB é usado pelas fotos e medidas.
window.T = {}; // os ganchos de teste do jogo se penduram aqui
const BLOCO_LAB = { areia: 'areia', rocha: 'rocha', neve: 'neve', ouro: 'ouro_topo', relva: 'relva_topo', basalto: 'basalto' };
// Estado: [chave, nome, f(m, c, dt)]. f recebe o tempo desde a troca e devolve a velocidade; o que ela escreve em m é o que a IA do jogo escreveria.
const anda = v => () => v, golpeDe = (nome, pausa = .7) => (m, c) => { const g = m.d.golpes[nome], total = g.arma + g.volta + pausa, q = c % total; m.golpe = q < g.arma + g.volta ? nome : null; m.golpeT = q; m.acertou = q >= g.arma; m.bote = q >= g.arma ? Math.max(0, 1 - (q - g.arma) * 4) : 0; return 0; };
const LAB_CAT = {
  fujao: { chao: 'relva', olho: .8, longe: 5, passo: 1.3, estados: [['parado', 'Parado', anda(0)], ['disfarce', 'Disfarçado', m => { m.solta = false; return 0; }], ['susto', 'Surgindo', (m, c) => { const q = c % 2.6; m.solta = q > .6; m.susto = q > .6 && q < 1.1 ? 1 : 0; m.chao = !(q > .6 && q < .85); m.v[1] = m.chao ? 0 : 3.2 - 26 * (q - .6); return 0; }], ['foge', 'Fugindo', anda(4.37)], ['pao', 'Cogumelo-pão', m => { m.tipo = 'cogu_pao'; return 2; }], ['amargo', 'Amargoso', m => { m.tipo = 'cogu_amargo'; return 2; }], ['lume', 'Cogumelo-lume', m => { m.tipo = 'cogumelo'; return 2; }]] },
  raposa: { chao: 'areia', olho: .75, longe: 5, passo: 1.35, estados: [['parado', 'Parada', anda(0)], ['curiosa', 'Curiosa', m => { m.senta = true; m.curiosa = 1; return 0; }], ['anda', 'Andando', anda(1.3)], ['foge', 'Fugindo', anda(4.8)], ['filhote', 'Filhote', m => { m.filhote = 9; return 1; }]] },
  escorpiao: { chao: 'areia', olho: .9, longe: 8, passo: 3, estados: [['parado', 'Parado', m => { m.raiva = 0; return 0; }], ['anda', 'Perseguindo', m => { m.raiva = 1; return 2.7; }], ['garra', 'Garras', golpeDe('garra')], ['ferrao', 'Ferroada', golpeDe('ferrao')]] },
  aranha: { chao: 'basalto', olho: .75, longe: 7, passo: 2.5, estados: [['parado', 'Parada', anda(0)], ['anda', 'Perseguindo', anda(3)], ['estocada', 'Estocada', golpeDe('estocada')], ['salto', 'Salto', (m, c, dt) => { golpeDe('salto')(m, c); const q = m.golpeT - .75; if (q > 0 && q < .47) { m.chao = false; m.v[1] = 6.2 - 26 * q; m.p[1] = 6.2 * q - 13 * q * q; } else m.p[1] = 0; return 0; }], ['parede', 'Na parede', m => { m.parede = [2, -1]; m.v[1] = 2.1; m.yaw = 0; return 0; }]] },
};
const LAB = window.LAB = { criatura: null, estado: 'parado', luz: 'dia', giro: 0, alto: .2, zoom: 1, gira: false, vistas: true, auto: true, FA_ESC: ESCULPIDOS, prepararModelo, THREE }; let labT = 0, labM = null;
const VISTAS = [['frente', Math.PI], ['3/4', Math.PI * .75], ['lado', Math.PI / 2], ['costas', 0]], PLAYER = { p: [0, 0, 0], v: [0, 0, 0], yaw: Math.PI, pit: 0, chao: true, veste: [null, null, null] };
function usarLab(o) {
  const troca = o.criatura && o.criatura !== LAB.criatura; Object.assign(LAB, o); if (troca && !o.estado) LAB.estado = LAB_CAT[LAB.criatura].estados[0][0]; const D = MOB[LAB.criatura];
  labM = { t: LAB.criatura, d: D, p: [0, 0, 0], v: [0, 0, 0], l: D.l, h: D.h, yaw: 0, fase: 1.3, anda: 0, chao: true, bote: 0, espera: 0, dor: 0, medo: 0 }; labT = 0; LAB.m = labM; pintarLab();
}
function passoLab(dt) {
  const c = LAB_CAT[LAB.criatura], e = c.estados.find(q => q[0] === LAB.estado) || c.estados[0], m = labM, F = prepararModelo(ESCULPIDOS[LAB.criatura]); labT += dt; if (LAB.gira) LAB.giro += dt * .6;
  Object.assign(m, { chao: true, golpe: null, bote: Math.max(0, m.bote - dt * 4) }); m.v[1] = 0; m.p[1] = 0; m.parede = null; const vel = e[2](m, labT, dt) || 0; m.anda = Math.abs(vel); m.v[0] = 0; m.v[2] = -vel; m.p[2] -= vel * dt; m.fase += dt * (1 + m.anda * 1.6); LAB.andou = vel * dt;
  const t = U.uTempo.value, noite = LAB.luz === 'noite', cam = R.cam, n = LAB.vistas ? VISTAS.length : 1, larg = c.passo, fora = F.pose(estadoVisual(m, dt, F.ritmo), m, t, F.por, F.M), luz = LAB.luz === 'caverna' ? [0, 0, 7] : [15, 0, 0];
  const total = (n + 1) * larg, longe = Math.max(c.longe, total * .5 / Math.tan(.314) / Math.max(1, cam.aspect * .82)) * LAB.zoom, y = c.olho;
  cam.fov = 36; cam.position.set(0, y + Math.sin(LAB.alto) * longe, Math.cos(LAB.alto) * longe); cam.rotation.order = 'YXZ'; cam.rotation.set(-LAB.alto, 0, 0); if (LAB.so) cam.clearViewOffset(); else cam.setViewOffset(innerWidth, innerHeight, -innerWidth * .07, innerHeight * .05, innerWidth, innerHeight); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  R.ceu(LAB.luz === 'dia' ? .19 : .68, 9); U.uCeuCam.value = LAB.luz === 'caverna' ? 0 : 1; R.expAlvo = R.exp = LAB.luz === 'caverna' ? 1.9 : 1.05 + R.noite * .85; R.zerar(); abrirModelos();
  const T = Nucleo.T[BLOCO_LAB[c.chao]], raio = Math.ceil(total / 2) + 3; for (let x = -raio; x <= raio; x++) for (let z = -4; z <= 3; z++) { monta(mA, x, -.5, z, 0, 0, 0, 1, 1, 1); R.peca(mA, [1, 1, 1], luz, { lado: T, redondo: 0 }); }
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2 + .5) * larg; monta(mA, x, m.p[1], 0, 0, (LAB.vistas ? VISTAS[i][1] : Math.PI * .8) + LAB.giro, 0, 1, 1, 1); if (LAB.luz === 'dano') desenharJuntas(F, mA, luz, [1, .22, .18, .4], fora); else desenharJuntas(F, mA, luz, null, fora); }
  PLAYER.p[0] = (-(n - 1) / 2 - .5) * larg - .1; if (!LAB.semPlayer) desenharPessoa(PLAYER, aparenciaValida(null), t, dt, luz);
  fecharModelos(); R.desenhar(dt);
}
LAB.usar = usarLab; LAB.passo = passoLab; LAB.estados = k => LAB_CAT[k].estados.map(e => e[0]); LAB.criaturas = Object.keys(LAB_CAT);
document.body.insertAdjacentHTML('beforeend', '<div id="mesa"><aside><h1>Fauna nova</h1></aside><header><b></b><p></p></header><nav></nav></div>');
function pintarLab() {
  const b = (k, v, n, on) => `<button data-${k}="${v}" aria-pressed="${!!on}">${n}</button>`, lista = mau => LAB.criaturas.filter(k => !!MOB[k].mau === mau).map(k => b('criatura', k, MOB[k].n, k === LAB.criatura)).join(''), D = MOB[LAB.criatura];
  $('#mesa aside').innerHTML = `<h1>Fauna nova</h1><h2>Animais</h2>${lista(false)}<h2>Hostis</h2>${lista(true)}`; $('#mesa header').innerHTML = `<b>${D.n}</b><p>${BICHOS[LAB.criatura].join(' ')}. Vida ${D.vida}${D.dano ? `, dano ${D.dano}` : ''}.</p>`;
  $('#mesa nav').innerHTML = `<div><span>Movimento</span>${LAB_CAT[LAB.criatura].estados.map(([k, n]) => b('estado', k, n, k === LAB.estado)).join('')}</div><div><span>Luz</span>${[['dia', 'Dia'], ['noite', 'Noite'], ['caverna', 'Caverna'], ['dano', 'Ferido']].map(([k, n]) => b('luz', k, n, k === LAB.luz)).join('')}</div><div><span>Vista</span>${b('liga', 'vistas', 'Quatro lados', LAB.vistas)}${b('liga', 'gira', 'Girar', LAB.gira)}</div>`;
}
$('#mesa').addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.liga) { LAB[d.liga] = !LAB[d.liga]; if (d.liga === 'vistas') LAB.giro = 0; pintarLab(); } else if (d.luz) { LAB.luz = d.luz; pintarLab(); } else usarLab(d.criatura ? { criatura: d.criatura } : { estado: d.estado }); });
{ const c = $('#jogo'); c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); LAB.pega = [e.clientX, e.clientY]; }); c.addEventListener('pointerup', () => { LAB.pega = null; }); c.addEventListener('pointermove', e => { if (!LAB.pega) return; LAB.giro += (e.clientX - LAB.pega[0]) * .01; LAB.alto = trava(LAB.alto + (e.clientY - LAB.pega[1]) * .005, -.05, 1.3); LAB.pega = [e.clientX, e.clientY]; }); c.addEventListener('wheel', e => { LAB.zoom = trava(LAB.zoom * (e.deltaY > 0 ? 1.1 : .9), .25, 2.5); }, { passive: true }); }
try {
  R = new Render($('#jogo')); R.qualidade('alta'); R.lon.visible = false; await pintarTexturas(); R.tamanho(); $('#carregando')?.remove();
  usarLab({ criatura: LAB.criaturas[0] }); let antes = performance.now(); (function laco(t) { requestAnimationFrame(laco); const dt = trava((t - antes) / 1000, 0, .05); antes = t; if (LAB.auto) passoLab(dt); })(antes); LAB.pronto = true;
} catch (e) { console.error(e); LAB.erro = e.message; }
