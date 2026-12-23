/* ====================== PERSONAGEM DO JOGADOR ====================== */
// O perfil é do jogador, vale em todos os mundos e mora em OP.pessoa: sete cores '#rrggbb' e o nome do corte. Nada de índices:
// pequeno e serializável, serve também para viajar a outra máquina um dia. Formato, cortes e validação são da arte (gente.js).

/* ---------- opções da tela ---------- */
const TRAJES = [...SKINS,
  { n: 'Luz do Véu', claro: '#d8cdf0', cinza: '#8d7cbc', escuro: '#2f2552', acento: '#7ff0cf', luz: '#d3a6ff' },
  { n: 'Brasa', claro: '#4a4d5c', cinza: '#30323f', escuro: '#1d1e28', acento: '#ff6f4a', luz: '#ffc27a' },
].map(({ n, claro, cinza, escuro, acento, luz }) => ({ n, cores: { claro, cinza, escuro, acento, luz } }));
const PELES = ['#f0bfa2', '#e8b08c', '#e0a57e', '#d99a72', '#c08258', '#a66c48', '#8a5a3e', '#6f4631', '#553526', '#3e271e'];
const TINTURAS = [['Preto', '#221a22'], ['Castanho escuro', '#4a2f22'], ['Castanho claro', '#8a5c3a'], ['Ruivo', '#8a3f24'], ['Loiro', '#e0bb6c'], ['Grisalho', '#c9ccd6'], ['Coral', '#ff7a5c'], ['Menta', '#7ff0cf'], ['Lilás', '#b98cff'], ['Azul', '#4f8fe8']];

let rascunho = null; // a aparência em edição; null com a tela fechada
usarAparencia(OP.pessoa);

/* ---------- tela ---------- */
const tomDe = (campo, cor, nome) => `<label title="${nome}"><input type="radio" name="${campo}" value="${cor}" aria-label="${nome}"><span style="--c:${cor}"></span></label>`;
$('#aparencia').innerHTML = `<fieldset><legend class="rotulo">Traje</legend><div class="seg trajes">${TRAJES.map(({ n, cores: q }) => `<label><input type="radio" name="traje" value="${n}"><span>${n}<i style="background:linear-gradient(90deg,${q.claro} 40%,${q.escuro} 40% 65%,${q.acento} 65% 85%,${q.luz} 85%)"></i></span></label>`).join('')}</div>`
  + `<div class="tintas">${[['claro', 'Tecido'], ['acento', 'Detalhes'], ['luz', 'Luzes']].map(([k, n]) => `<label><input type="color" name="${k}"><span>${n}</span></label>`).join('')}</div></fieldset>`
  + `<fieldset><legend class="rotulo">Pele</legend><div class="tons">${PELES.map((c, i) => tomDe('pele', c, `Tom ${i + 1} de ${PELES.length}`)).join('')}</div></fieldset>`
  + `<fieldset><legend class="rotulo">Cabelo</legend><div class="seg cortes">${Object.entries(CORTES).map(([k, n]) => `<label><input type="radio" name="corte" value="${k}"><span>${n}</span></label>`).join('')}</div>`
  + `<div class="tons">${TINTURAS.map(([n, c]) => tomDe('cabelo', c, n)).join('')}<input type="color" name="cabelo" aria-label="Outra cor de cabelo" title="Outra cor"></div></fieldset>`;
// Marca no lugar, sem refazer a tela: o foco do teclado não se perde.
function trajar(p) {
  const s = rascunho = { ...rascunho, ...p }, traje = TRAJES.find(({ cores }) => Object.keys(cores).every(k => cores[k] === s[k]))?.n;
  for (const i of document.querySelectorAll('#aparencia input')) if (i.type === 'radio') i.checked = i.value === (i.name === 'traje' ? traje : s[i.name]); else i.value = s[i.name];
}
$('#aparencia').addEventListener('input', ({ target: { name, value } }) => { trajar(name === 'traje' ? TRAJES.find(t => t.n === value).cores : { [name]: value }); });
$('#personagem').addEventListener('click', e => {
  const faz = e.target.closest('button')?.dataset.pessoa;
  if (faz === 'padrao') trajar(aparenciaValida());
  if (faz === 'salvar') {
    const antes = OP.pessoa; OP.pessoa = rascunho; if (!gravar('opcoes', OP)) { OP.pessoa = antes; return aviso('Não foi possível salvar: o armazenamento do navegador está cheio ou bloqueado.'); }
    usarAparencia(rascunho); mostrar('inicio');
  }
});
// Chamada por mostrar(): abre a tela ou, saindo dela por qualquer caminho, desfaz o que não foi salvo.
function telaPessoa(id) {
  if (id === 'personagem') { PREVIA.solta = true; girar(-.45 - PREVIA.a); trajar(aparenciaValida(OP.pessoa)); $('#aparencia :checked')?.focus({ preventScroll: true }); }
  else if (rascunho) { rascunho = null; soltarPessoa(PARADA); }
}

/* ---------- prévia ---------- */
// a: giro em radianos, 0 de frente. solta: gira sozinha até o jogador girar. zoom: 0 no campo de visão do menu, 1 no do retrato; campo e posto: o do menu e o último usado.
const PREVIA = { a: 0, solta: true, zoom: 0, campo: 0, posto: 0 }, PARADA = { p: [0, 0, 0], v: [0, 0, 0], yaw: 0, pit: 0, chao: true }, LUZ_PREVIA = [0, 0, 12.5], CALMO = matchMedia('(prefers-reduced-motion:reduce)'), mV = M(), mW = M();
function girar(da) { PREVIA.a += da; const g = Math.round(PREVIA.a * 180 / Math.PI % 360 + 360) % 360, e = $('#girar'); e.setAttribute('aria-valuenow', g); e.setAttribute('aria-valuetext', g + ' graus'); }
$('#girar').addEventListener('focus', () => { PREVIA.solta = false; girar(0); }); // clicar também dá o foco
$('#girar').addEventListener('pointerdown', e => e.currentTarget.setPointerCapture(e.pointerId));
$('#girar').addEventListener('pointermove', e => { if (e.buttons & 1) girar(e.movementX * .012); });
$('#girar').addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.code]; if (s) { e.preventDefault(); girar(s * Math.PI / 12); } });
// Desenhada à frente de tudo, no jeito da mão, e não com desenharPessoa: sem árvore na frente e com luz presa à câmera. Sem céu nem sol: a luz fria da peça
// com a lanterna do traje dá um branco constante, e a cor na prévia é a da amostra em qualquer volta da câmera do menu.
function desenharPrevia(t, dt) {
  const c = R.cam, q = PREVIA, calmo = CALMO.matches; if (!rascunho && !q.zoom) return;
  // O campo de visão aperta como numa foto: no do jogo, de perto, a cabeça ficaria deformada.
  // Parte do campo que a câmera do menu pôs neste quadro (ela o limita em tela muito larga); se ninguém mexeu, vale o último.
  if (c.fov !== q.posto) q.campo = c.fov;
  q.zoom += ((rascunho ? 1 : 0) - q.zoom) * (calmo ? 1 : Math.min(1, dt * 7)); if (q.zoom < .003) q.zoom = 0; c.fov = q.posto = mistura(q.campo, 34, q.zoom); c.updateProjectionMatrix(); if (!rascunho) return;
  if (q.solta && !calmo) q.a += dt * .5; U.uMao.value = 1.2; U.uMaoP.value.copy(c.position);
  const r = $('#girar').getBoundingClientRect(); if (r.width < 100) return; // janela estreita: só o painel
  const tg = Math.tan(c.fov * Math.PI / 360), alto = Math.min(r.height * .62, r.width * .95), d = 1.72 * innerHeight / (alto * 2 * tg), x = ((r.left + r.right) / innerWidth - 1) * d * tg * c.aspect;
  // A inclinação em x desfaz a perspectiva de quem está no canto da tela: de frente é de frente.
  mV.copy(c.matrixWorld).multiply(mW.makeTranslation(x, -.86, -d)).multiply(mW.makeShear(0, 0, 0, 0, -x / d, 0)).multiply(mW.makeRotationY(Math.PI + q.a));
  if (calmo) t = dt = 0; const F = vestir(rascunho, PARADA), fora = posePessoa(estadoPessoa(PARADA, dt), PARADA, t, F.por, F.M);
  for (const j in F.juntas) if (!fora[j]) porParte(F.partes[F.juntas[j]], mC.multiplyMatrices(mV, F.M[j]), LUZ_PREVIA, NA_MAO);
  pecaItem('relva', mV.multiply(mW.makeTranslation(0, -.08, 0)).multiply(mW.makeScale(1.05, .2, 1.05)), LUZ_PREVIA, true);
}
if (TESTE) window.TP = { PREVIA, PARADA, criadas, vestidos, trajar, aparenciaValida, get rascunho() { return rascunho; }, get minha() { return minha; } };
