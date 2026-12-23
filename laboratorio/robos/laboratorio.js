
/* ====================== LABORATÓRIO DOS ROBÔS ====================== */
// Colado no fim do jogo montado por montar.cjs desta pasta: mesmo desenho, mesma luz e mesmos modelos, num palco neutro. Não vai para o jogo.
const LAB = { t: 0, tipo: 0, estado: 'trabalhando', acao: '', anda: 0, gira: true, a: .5, alt: .22, d: 3.1, vistas: 1, luz: .2, robos: {}, cenario: 'um' };
for (const t of Object.keys(RO_TIPOS)) ESCULPIDOS['robo_' + t].max = 24; // a folha de rostos mostra um por estado
const LAB_ACOES = { semeador: ['', 'colher', 'plantar', 'regar'], lenhador: ['', 'cortar', 'mudar'], sentinela: ['', 'atirar', 'saltar'], escavador: ['', 'minerar'], carregador: ['', 'pegar'], explorador: ['', 'sonar'], pescador: ['', 'pescar'], construtor: ['', 'assentar', 'telhado'], cuidador: ['', 'tosar'] };
function labRobo(t) { return LAB.robos[t] ||= { t, k: 'lab', e: [900, 0, 900], p: [0, 0, 0], yaw: 0, bat: 80, vida: 24, slots: Array(9).fill(null), cel: [null], est: 'trabalhando', tarefa: null, lig: true, op: {}, _: { pensa: 0, s: 1.3 }, dono: 'lab', falta: [], agua: 9 }; }
const LAB_JOGADOR = { p: [0, 0, 0], v: [0, 0, 0], yaw: 0, pit: 0, chao: true, l: .3, h: 1.75 };
// Um robô no palco. O pé anda pela distância, então quem "anda" se desloca de verdade e o palco volta com ele.
function labPor(t, x, z, yaw, dt, o = {}) {
  const r = labRobo(t), v = o.anda ?? LAB.anda; r.est = o.estado || LAB.estado; r.yaw = 0; r.anda = v; r._.z = (r._.z || 0) - v * dt; r.p = [0, 0, r._.z]; r.dor = 0; r.chao = LAB.acao === 'saltar' ? false : undefined;
  const a = o.acao ?? LAB.acao; if (a === 'atirar') { r.est = 'lutando'; if ((r._.lt = (r._.lt || 0) - dt) < 0) { r._.lt = 1.2; r._.coice = 1; } } r.tarefa = a && !/atirar|saltar|sonar/.test(a) ? { a: a === 'telhado' ? 'assentar' : a, f: 1, t: 0, dur: a === 'pescar' ? (LAB.t % 6 < 4 ? 9 : 1) : 9, ...(a === 'minerar' && { p: [0, 0, 0] }), ...(/assentar|telhado/.test(a) && { p: [0, a === 'telhado' ? 3 : 0, 0] }) } : null; r._.eco = a === 'sonar' ? 1 : 0; r.op = { luz: '1' }; r.slots[0] = o.vazio ? null : { lenhador: { k: 'tronco_mar', n: 24 }, escavador: { k: 'pedra', n: 40 }, carregador: { k: 'pedra', n: 60 }, construtor: { k: 'tijolo', n: 30 }, pescador: { k: 'peixe_cru', n: 4 } }[t] || null; r.slots[1] = t === 'carregador' && !o.vazio ? { k: 'cobre', n: 60 } : null; if (o.doca) { r.e = [0, 0, Math.floor(r._.z)]; r.p = RO_doca(r); } else r.e = [900, 0, 900];
  const F = prepararModelo(ESCULPIDOS['robo_' + t]), luz = [15, 0, 0], fora = F.pose(estadoVisual(r, dt, F.ritmo), r, LAB.t, F.por, F.M), base = monta(M(), x, o.y || 0, z, 0, yaw, 0, 1, 1, 1); desenharJuntas(F, base, luz, null, fora); RO_acender(r, F, base, luz, LAB.t);
}
function labPalco(cor) { const p = (x, y, z, a, b, c, q) => { monta(mA, x, y, z, 0, 0, 0, a, b, c); R.peca(mA, q, [15, 0, 0], { redondo: 0 }); }; p(0, -.5, 0, 60, 1, 60, cor); for (let i = -4; i <= 4; i++) { p(i, .002, 0, .012, .004, 8, cor.map(v => v * .72)); p(0, .002, i, 8, .004, .012, cor.map(v => v * .72)); } }
function labCamera(a, alt, d, y = .45) { const c = R.cam; c.rotation.order = 'YXZ'; c.position.set(Math.sin(a) * Math.cos(alt) * d, y + Math.sin(alt) * d, Math.cos(a) * Math.cos(alt) * d); c.rotation.set(-alt, a, 0); c.updateMatrixWorld(); }
function labCena(dt, vista) {
  R.zerar(); abrirModelos(); labPalco([.30, .33, .38]); const t = Object.keys(RO_TIPOS)[LAB.tipo];
  if (LAB.cenario === 'escala') { const l = Object.keys(RO_TIPOS), n = Math.min(l.length, 9); l.forEach((k, i) => labPor(k, (i - (n - 1) / 2 + .5) * 1.05, i % 2 * .25, Math.PI + .25, dt)); Object.assign(LAB_JOGADOR, { p: [-(n / 2) * 1.05, 0, 0], yaw: Math.PI + .3 }); desenharPessoa(LAB_JOGADOR, APARENCIA, LAB.t, dt, [15, 0, 0]); }
  else if (LAB.cenario === 'rostos') Object.keys(RO_ESTADOS).forEach((e, i) => labPor(t, (i % 6 - 2.5) * 1.12, 0, Math.PI, 0, { estado: e, anda: 0, acao: '', y: (Math.ceil(Object.keys(RO_ESTADOS).length / 6) - 1 - (i / 6 | 0)) * 1.02 })); else labPor(t, 0, 0, Math.PI, dt);
  fecharModelos();
}
passoQuadro = dt => {
  if (LAB.para) return; LAB.t += dt; if (LAB.gira) LAB.a += dt * .6; U.uTempo.value = LAB.t; J.t = LAB.luz; suav.ceu = 1; U.uCeuCam.value = 1; U.uMao.value = LAB.luz > .5 ? .6 : 0; U.uMaoP.value.set(1.5, 1.6, 2); U.uAgua.value = 0; R.dano = 0; R.ceu(J.t, 9); U.uNev.value = .002; U.uBruma.value = 0; R.expAlvo = 1.05 + R.noite * .85; R.exp = R.expAlvo; for (const s of [R.sol, R.pla, R.agu, R.vid, R.lon, R.ext]) s.visible = false;
  R.cam.fov = 34; R.cam.updateProjectionMatrix(); labCena(dt); labCamera(LAB.a, LAB.alt, LAB.cenario === 'um' ? LAB.d : LAB.d * 2.6, { escala: .75, rostos: 1.95 }[LAB.cenario] || (LAB.acao === 'telhado' ? 1.5 : .45)); R.desenhar(0);
};
$('#menu').remove(); $('#hud')?.remove(); $('#veu')?.remove(); J.estado = 'lab'; tema.pause(); tocarTema = () => {};
{
  document.body.append(el('style', '', `#lab{position:fixed;left:16px;top:16px;bottom:16px;width:270px;padding:16px;border-radius:16px;background:rgba(20,28,40,.86);border:1px solid rgba(214,230,245,.2);color:#f4f8fc;font:14px Bahnschrift,'Segoe UI',sans-serif;overflow:auto;z-index:50}#lab h1{font-size:19px;margin:0 0 4px}#lab p{margin:0 0 10px;color:#b9c8d8;font-size:12.5px}#lab h2{font-size:11.5px;text-transform:uppercase;letter-spacing:.08em;color:#b9c8d8;margin:14px 0 6px}#lab div{display:flex;flex-wrap:wrap;gap:5px}#lab button{padding:6px 10px;border-radius:9px;border:1px solid transparent;background:rgba(205,222,240,.12);color:inherit;font:inherit;font-size:12.5px;cursor:pointer}#lab button.on{border-color:#ffb648;color:#ffb648;background:rgba(255,182,72,.16)}#lab button:focus-visible{outline:2px solid #7ff0cf}`));
  const painel = el('aside'); painel.id = 'lab'; document.body.append(painel);
  const nomes = Object.keys(RO_TIPOS), monta_ = () => {
    const g = (t, k, l) => `<h2>${t}</h2><div>${l.map(([v, n]) => `<button data-k="${k}" data-v="${v}" class="${String(LAB[k]) === String(v) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    painel.innerHTML = `<h1>Laboratório dos robôs</h1><p>Arraste para girar, role para aproximar.</p>` + g('Robô', 'tipo', nomes.map((k, i) => [i, RO_TIPOS[k].n])) + g('Cena', 'cenario', [['um', 'De perto'], ['escala', 'Ao lado do player'], ['rostos', 'Todos os rostos']]) + g('Visor', 'estado', Object.entries(RO_ESTADOS).map(([k, v]) => [k, v[0]])) + g('Movimento', 'anda', [[0, 'Parado'], [1.6, 'Andando'], [2.6, 'Rápido']]) + g('Trabalho', 'acao', (LAB_ACOES[nomes[LAB.tipo]] || ['']).map(a => [a, { '': 'Nenhum', colher: 'Colher', plantar: 'Plantar', regar: 'Regar', cortar: 'Cortar', mudar: 'Replantar', atirar: 'Atirar', saltar: 'Pulo a jato', minerar: 'Cavar', pegar: 'Carregar', sonar: 'Sonar', pescar: 'Pescar', assentar: 'Assentar', telhado: 'No alto', tosar: 'Cuidar' }[a] || a])) + g('Luz', 'luz', [[.2, 'Dia'], [.47, 'Fim de tarde'], [.72, 'Noite']]) + g('Câmera', 'gira', [[true, 'Girando'], [false, 'Parada']]);
  };
  painel.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { k, v } = b.dataset; LAB[k] = ['tipo', 'anda', 'luz'].includes(k) ? +v : k === 'gira' ? v === 'true' : v; if (k === 'tipo') LAB.acao = ''; monta_(); }); monta_();
  const c = $('#jogo'); let pega_ = null; c.addEventListener('pointerdown', e => { pega_ = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }); c.addEventListener('pointerup', () => { pega_ = null; });
  c.addEventListener('pointermove', e => { if (!pega_) return; LAB.a -= (e.clientX - pega_[0]) * .008; LAB.alt = trava(LAB.alt + (e.clientY - pega_[1]) * .006, -.05, 1.4); pega_ = [e.clientX, e.clientY]; }); c.addEventListener('wheel', e => { LAB.d = trava(LAB.d * (e.deltaY > 0 ? 1.1 : .9), 1.4, 9); });
  window.LAB = LAB; window.labFoto = (o, n = 1, dt = 1 / 60) => { Object.assign(LAB, { gira: false, ...o }); LAB.para = false; for (let i = 0; i < n; i++) passoQuadro(dt); LAB.para = true; document.querySelector('#lab').style.display = 'none'; };
}
window.LAB_ACOES_de = t => LAB_ACOES[t] || [];
