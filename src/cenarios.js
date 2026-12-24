/* ====================== CENÁRIOS DO MENU ====================== */
// Regiões prontas, feitas por cenarios.cjs: o menu só desenha a malha guardada, sem gerar chunk nem simular nada.
const CENA = { c: null, malhas: [], vistas: 0, falta: 0, t: 0, cerca: null, pronta: null }, pedida = TESTE && new URLSearchParams(location.search).get('cena'); let sorteada = -1; const GUARDA = new Map(); // cenários já abertos ficam na memória
// em teste, ?teste&cena=0 escolhe
async function abrirCena() {
  const e = J.epoca, todas = $('#cenas').textContent.trim().split(/\s+/), n = todas.length;
  sorteada = pedida ? +pedida : (sorteada + 1 + Math.floor(Math.random() * (sorteada < 0 ? n : n - 1))) % n; // nunca o mesmo duas vezes seguidas
  try {
    let ini = performance.now(), guardado = GUARDA.get(sorteada);
    if (!guardado) { const t = atob(todas[sorteada]), u = new Uint8Array(t.length); for (let i = 0; i < u.length; i++) u[i] = t.charCodeAt(i);
      guardado = { c: lerCena(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), pecas: [], longe: null }; }
    const c = guardado.c, feito = guardado.longe; guardado.i = 0;
    for (const [i, [cx, cz, topo, a, b, d, base, e_]] of c.chunks.entries()) {
      if (performance.now() - ini > 8) { progresso('cenario', i / c.chunks.length * .2); await cede(); ini = performance.now(); }
      if (e !== J.epoca) return; // já entrou num mundo
      for (const [t, n] of [['sol', a], ['pla', b], ['arv', e_], ['agu', d]]) if (n) { const g = feito ? guardado.pecas[guardado.i++] : (guardado.pecas.push(c.tirar(t, n)), guardado.pecas.at(-1)), o = R.malha(g, cx, cz, topo, t); o.visible = false; o.userData = { t, d: Math.hypot(cx - c.corte[0], cz - c.corte[1]), base }; CENA.malhas.push(o); }
    }
    if (!feito) guardado.longe = c.tirar('lon', c.longe, c.corte[0] * 16, c.corte[1] * 16); R.horizonte({ sol: guardado.longe }); GUARDA.set(sorteada, guardado);
    J.g = Nucleo.gerador(c.seed, c.gen || 3); // o ar do vulcão e do pântano acompanha o cenário
    U.uCorte.value.set(...c.corte); J.t = c.t; J.m.get = () => 0; // sem mundo: o pólen vê ar em volta
    J.centro = [c.cam[0] - Math.sin(c.cam[3]) * 34, c.cam[1] - 12, c.cam[2] - Math.cos(c.cam[3]) * 34]; J.aveC = null; CENA.c = c; CENA.t = 0;
    CENA.malhas.sort((a, b) => a.userData.t < b.userData.t ? 1 : a.userData.t > b.userData.t ? -1 : 0); // um tipo de cada vez: cada um estreia um shader na placa
  } catch (x) { console.error(x); } // sem cenário o menu ainda abre, só com o céu
  if (e === J.epoca) CENA.falta = 3;
}
// Chamada por abrirMundo: nada do menu fica na memória da placa. O relevo distante já é solto por ele.
function fecharCena() { for (const o of CENA.malhas) R.soltar(o); CENA.malhas.length = CENA.vistas = CENA.falta = 0; CENA.c = null; if (CENA.cerca) { R.r.getContext().deleteSync(CENA.cerca); CENA.cerca = null; } $('#veu').hidden = true; }
// Ao sair de um mundo, a última imagem dele fica parada na tela até o cenário estar desenhado, e então se dissolve.
function segurarQuadro() { if (!J.m) return false; const v = $('#veu'), c = $('#jogo'); R.desenhar(0); v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); return true; }
function lerCena(buf) {
  const u = new Uint8Array(buf), tam = new DataView(buf).getUint32(0, true), c = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + tam))); let o = 4 + tam;
  const bytes = n => u.subarray(o, o += n), curtos = n => { const b = bytes(n * 2), a = new Int16Array(n); for (let i = 0; i < n; i++) a[i] = b[i] | b[n + i] << 8; return a; };
  const tab = curtos(c.formas * 21), tex = c.tex.map(k => Nucleo.T[k] ?? 0), camada = n => ({ v: [curtos(n), curtos(n), curtos(n)], f: curtos(n), t: bytes(n), l: [0, 1, 2, 3].map(() => bytes(n * 4)), i: 0, a: [0, 0, 0] });
  const soma = j => c.chunks.reduce((s, k) => s + k[j], 0), camadas = {}; for (const [t, n] of [['sol', soma(3)], ['pla', soma(4)], ['agu', soma(5)], ['lon', c.longe], ['arv', soma(7)]]) camadas[t] = camada(n);
  // Refaz as próximas n faces da camada, no formato de Nucleo.malhar: um canto, a diferença para os outros três, textura e luz.
  c.tirar = (t, n, dx = 0, dz = 0) => {
    const k = camadas[t], g = { n: n * 4, p: new Float32Array(n * 12), d: new Uint8Array(n * 16), l: new Uint8Array(n * 16) }, soma = [dx, 0, dz];
    for (let q = 0; q < n; q++, k.i++) {
      const f = k.f[k.i] * 21; for (let e = 0; e < 3; e++) k.a[e] += k.v[e][k.i];
      for (let v = 0; v < 4; v++) for (let e = 0, j = (q * 4 + v) * 4; e < 4; e++) { if (e < 3) { g.p[(q * 4 + v) * 3 + e] = (k.a[e] + (v ? tab[f + v * 3 - 3 + e] : 0)) / c.un + soma[e]; g.d[j + 1 + e] = tab[f + 9 + v * 3 + e]; } else g.d[j] = tex[k.t[k.i]]; g.l[j + e] = k.l[e][k.i * 4 + v]; }
    }
    return g;
  };
  return c;
}
// No menu parado, os cenários se revezam com uma dissolvência.
function trocarCena() { if (!segurarQuadro()) return; fecharCena(); $('#veu').hidden = false; $('#veu').classList.remove('fora'); abrirCena(); }
// Vai e volta devagar por uma linha curta, partindo parada.
function cameraCena(cam, dt) {
  U.uAgua.value = R.dano = 0; suav.ceu = 1; J.livre = true; R.lon.visible = CENA.vistas === CENA.malhas.length;
  // As malhas vão para a placa aos poucos, um punhado por quadro; só depois de tudo desenhado e com a exposição certa é que o cenário aparece.
  if (CENA.falta) {
    R.exp = R.expAlvo; if (CENA.vistas < CENA.malhas.length) for (let i = 0; i < 16 && CENA.vistas < CENA.malhas.length; i++) CENA.malhas[CENA.vistas++].visible = true;
    else { // cada quadro inteiro só conta quando a placa avisa que terminou de desenhar
      const g = R.r.getContext(); if (!CENA.cerca) { CENA.cerca = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); }
      else if (g.getSyncParameter(CENA.cerca, g.SYNC_STATUS) === g.SIGNALED) { g.deleteSync(CENA.cerca); CENA.cerca = null; if (!--CENA.falta) { $('#veu').classList.add('fora'); CENA.pronta?.(); } }
    }
    progresso('cenario', .2 + .8 * (CENA.vistas + 3 - CENA.falta) / (CENA.malhas.length + 3));
  }
  const c = CENA.c; if (!c) return;
  if (!TESTE && !CENA.falta && CENA.t > 36 && J.estado === 'menu') return trocarCena();
  const s = -Math.cos(CENA.t / c.volta * Math.PI * 2), [x, y, z, yaw, pit] = c.cam.map((v, i) => v + c.vai[i] * s); CENA.t += dt; cam.position.set(x, y, z); cam.rotation.set(pit, yaw, 0);
  // A região pronta cobre 130° na horizontal (MEIO_H em cenarios.cjs): tela muito larga estreita o campo de visão.
  const f = Math.min(OP.fov, Math.atan(Math.tan(65 * Math.PI / 180) / cam.aspect) * 360 / Math.PI); if (f !== cam.fov) { cam.fov = f; cam.updateProjectionMatrix(); }
  // Mesmo alcance de plantas do jogo; na qualidade Baixa ficam só as flores e o capim alto.
  for (const { userData: q, geometry: g } of CENA.malhas) if (q.t === 'pla') g.setDrawRange(0, q.d < Math.max(4, R.q.dist * .62) ? (R.q.mato ? g.attributes.position.count : q.base * 4) * 1.5 : 0);
}
