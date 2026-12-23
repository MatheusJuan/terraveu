/* ====================== CARREGAMENTO ====================== */
// A barra só anda com trabalho feito, e nunca recua. Cada etapa vale uma fatia fixa, na proporção do tempo medido.
const ETAPAS = { texturas: [.45, 'Pintando as texturas'], luzes: [.2, 'Acendendo as luzes'], cenario: [.35, 'Abrindo o cenário'] }, feito = {};
function progresso(etapa, f) {
  const b = $('#carregando .barra'); if (!b) return; feito[etapa] = Math.max(feito[etapa] || 0, Math.min(1, f));
  const l = Object.entries(ETAPAS), v = l.reduce((s, [k, [peso]]) => s + peso * (feito[k] || 0), 0), texto = l.find(([k]) => !(feito[k] >= 1))?.[1][1] || 'Pronto';
  b.style.setProperty('--v', v); b.setAttribute('aria-valuenow', Math.round(v * 100)); b.setAttribute('aria-valuetext', texto); const p = $('#carregando p'); if (p.textContent !== texto) p.textContent = texto;
}
const cede = () => new Promise(f => setTimeout(f)); // devolve a vez ao navegador
// As texturas em código saem de Workers; as desenhadas em canvas ficam aqui, uma por vez. Se um Worker falhar, o que sobrou é pintado aqui também.
async function pintarTexturas() {
  const N = Nucleo.TEX.length, t = TS * TS, cor = new Uint8Array(N * t * 4), nrm = new Uint8Array(N * t * 4), fundo = new Uint8Array(N * t), RUIDO = -1; let ruido, n = 0;
  const tela = () => { const c = document.createElement('canvas'); c.width = c.height = TS; return c.getContext('2d', { willReadFrequently: true }); };
  const receber = (o, c) => {
    if (o.k === RUIDO) ruido = o.ruido; else { cor.set(o.cor, o.k * t * 4); nrm.set(o.nrm, o.k * t * 4); fundo.set(o.fundo, o.k * t); corMedia[o.k] = o.media; if (!c) (c = tela()).putImageData(new ImageData(o.pontos, TS, TS), 0, 0); telas[o.k] = c.canvas; }
    progresso('texturas', ++n / (N + 1));
  };
  const todas = Nucleo.TEX.map((_, k) => k), fila = [RUIDO, ...todas.filter(k => !D[Nucleo.TEX[k]])], aqui = todas.filter(k => D[Nucleo.TEX[k]]);
  const jogo = $('#fonte').textContent, corte = nome => jogo.indexOf('/* ====================== ' + nome), src = $('#nucleo').textContent + jogo.slice(corte('TEXTURAS'), corte('SHADERS'))
    + `;onmessage=({data:k})=>{const o=k<0?{k,ruido:pontosRuido()}:pintarUma(k);postMessage(o,Object.values(o).filter(ArrayBuffer.isView).map(a=>a.buffer));}`;
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  const operario = () => new Promise(fim => {
    let w, k; const proxima = () => { if (!fila.length) { w.terminate(); return fim(); } w.postMessage(k = fila.pop()); };
    const falhou = e => { e.preventDefault?.(); console.warn('Worker de texturas:', e.message); if (k !== undefined) fila.push(k); w?.terminate(); fim(); };
    try { w = new Worker(url); w.onmessage = e => { receber(e.data); proxima(); }; w.onerror = w.onmessageerror = falhou; proxima(); } catch (e) { falhou(e); }
  });
  const operarios = Array.from({ length: Math.min(6, Math.max(2, (navigator.hardwareConcurrency || 4) - 2)) }, operario);
  for (const k of aqui) { const c = tela(); receber(pintarUma(k, c), c); await cede(); }
  await Promise.all(operarios); URL.revokeObjectURL(url);
  while (fila.length) { const k = fila.pop(); receber(k === RUIDO ? { k, ruido: pontosRuido() } : pintarUma(k)); await cede(); }
  montarTexturas(cor, nrm, fundo, ruido);
}
// Pede todos os shaders ao driver, que compila em paralelo, e conta os que ficaram prontos, sem parar a página para esperar.
async function compilarLuzes() {
  // A variante do shader depende da malha: a do terreno não tem normais e a das peças é instanciada. Fora disso ele seria compilado de novo no primeiro desenho.
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)), malha = (k, m) => k.startsWith('pec') ? new THREE.InstancedMesh(R.mPec.geometry, m, 1) : new THREE.Mesh(['sol', 'solS', 'pla', 'agua', 'longe'].includes(k) ? g : R.quad.geometry, m);
  for (const [k, m] of Object.entries(R.m)) { const s = new THREE.Scene(); s.add(malha(k, m)); R.r.compile(s, R.cam); await cede(); }
  // O primeiro uso de cada programa consulta o driver e para a página: aqui é um por vez, e só dos que já terminaram.
  const l = [...R.r.info.programs], total = l.length;
  for (let n = 0; l.length;) { const i = l.findIndex(p => p.isReady()); if (i < 0) await new Promise(f => setTimeout(f, 16)); else { l.splice(i, 1)[0].getUniforms(); progresso('luzes', ++n / total); await cede(); } }
}
// Qualquer falha até o menu abrir vira a tela de erro: a placa que perde o contexto e o erro no laço de quadros não passariam pelo try de quem chama.
const carregarMenu = texturas => Promise.race([etapas(texturas), new Promise((_, falha) => { $('#jogo').addEventListener('webglcontextlost', () => falha(new Error('a placa de vídeo parou de responder')), { once: true }); addEventListener('error', e => falha(e.error || new Error(e.message)), { once: true }); })]);
async function etapas(texturas) {
  const pronta = new Promise(f => CENA.pronta = f), tudo = Promise.all([texturas, compilarLuzes()]);
  menuInicial(); await tudo;
  for (const t of [U.uTex, U.uNrm, U.uAlt, U.uRuido]) { R.r.initTexture(t.value); await cede(); }
  ult = performance.now(); requestAnimationFrame(quadro);
  await pronta; await revelarMenu();
}
// O cenário já está desenhado e o menu já responde: o fundo se abre e a logo desliza do centro até o lugar dela.
async function revelarMenu() {
  const c = $('#carregando'), logo = c.querySelector('img'), destino = $('#logo'), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  await Promise.allSettled(c.querySelector('.barra').getAnimations({ subtree: true }).map(a => a.finished)); // a barra chega ao fim antes de sair
  document.body.classList.add('ok'); $('#menu').inert = false; $('#inicio button').focus({ preventScroll: true }); c.classList.add('fora');
  const de = logo.getBoundingClientRect(), ate = destino.getBoundingClientRect(), voo = [logo.animate(calmo ? { opacity: [1, 0] } : { transform: ['none', `translate(${ate.left - de.left}px,${ate.top - de.top}px) scale(${ate.width / de.width})`] }, { duration: calmo ? 250 : 800, easing: calmo ? 'linear' : 'cubic-bezier(.6,0,.15,1)', fill: 'forwards' })];
  if (!calmo) destino.style.visibility = 'hidden'; $('#menu').addEventListener('click', () => voo[0].finish(), { once: true }); // quem já clicou não espera a logo pousar
  await voo[0].finished; destino.style.visibility = ''; c.remove();
}
