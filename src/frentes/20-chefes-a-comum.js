/* ====================== CHEFES NOVOS: O QUE OS DOIS DIVIDEM ====================== */
// O brilho da textura segue o tamanho do mundo: cada triângulo recorta o próprio pedaço, para uma laje de três blocos não ficar borrada.
function CH_texturaDoMundo(parte) {
  const p = parte.g.attributes.position.array, u = parte.g.attributes.uv.array, n = parte.g.attributes.normal.array;
  for (let i = 0; i < p.length; i += 9) {
    const a = [0, 1, 2].map(e => Math.abs(n[i + e])), e = a[0] >= a[1] && a[0] >= a[2] ? [2, 1] : a[1] >= a[2] ? [0, 2] : [0, 1];
    e.forEach((ax, d) => { const v = [0, 3, 6].map(q => p[i + q + ax]), lo = Math.min(...v), tam = Math.max(...v) - lo, esc = Math.min(1, .96 / Math.max(tam, 1e-3)), folga = Math.max(0, .96 - tam * esc) * acaso(911, i, d); v.forEach((x, q) => { u[(i / 3 + q) * 2 + d] = (x - lo) * esc + folga + .02; }); });
  }
  parte.g.attributes.uv.needsUpdate = true;
}
