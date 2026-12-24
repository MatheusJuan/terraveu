// Observatório do Véu: a ruína onde o Guardião espera. Nenhum bloco nem item novo; o selo da entrada é desenho.
// Um candidato por região de 448 blocos, só em campina, bosque e geada, e com esses biomas em volta. Deserto, montanha, pântano, vulcão e mar longe
// afastam, de quebra, o sino das Dunas, a toca do Urso-coruja e as crateras.
{
  const REG = 448, PISO = 15.6, MURO = 17.4, PATIO = 23, vistos = new WeakMap(), memo = (g, rx, rz, faz) => { let m = vistos.get(g.coluna); if (!m) vistos.set(g.coluna, m = new Map()); const k = rx + ',' + rz; if (!m.has(k)) m.set(k, faz()); return m.get(k); };
  const doTunel = ({ ent: [ex, , ez], pe: [bx, , bz] }, x, z) => { const n = Math.ceil(Math.hypot(bx - ex, bz - ez) / 4); let m = 1e9; for (let i = 0; i <= n; i++) m = Math.min(m, Math.hypot(ex + (bx - ex) * i / n - x, ez + (bz - ez) * i / n - z)); return m; };
  // A entrada precisa se vencer a pé. Refaz, só com as alturas, o chão que erguer() vai deixar (pátio, degraus de meio bloco
  // e o terreno depois deles) e recusa o lado em que algum passo passa de um bloco ou cai numa boca de gruta.
  const sobeAPe = (g, x, z, y, dx, dz) => [-2, 0, 2].every(v => {
    let antes = null; for (let u = 36; u >= 16; u--) {
      const X = x + u * dx - v * dz, Z = z + u * dz + v * dx, { h } = g.coluna(X, Z), t = Math.max(0, u - PATIO), falta = 2 * Math.abs(h - y);
      const natural = u >= 35 || t > 0 && t >= falta, chao = natural ? h + 1 : y + 1 + (h > y ? .5 : -.5) * Math.min(t, falta);
      if (natural && g.cavado(X, h, Z) || antes !== null && Math.abs(chao - antes) > 1) return false; antes = chao;
    }
    return antes === y + 1;
  });
  // Tudo se decide pelo centro. y: bloco do piso; (dx, dz): para onde a entrada olha.
  const lugar = (g, rx, rz) => memo(g, rx, rz, () => {
    if (g.sorteio(g.mistura(g.seed ^ 0x51ac, rx, rz))() > .5) return null; // raro: metade dos lugares
    const r = g.sorteio(g.mistura(g.seed ^ 0x51ab, rx, rz)), B_ = g.BIOMA, bom = c => c.bio === B_.CAMPINA || c.bio === B_.RUBRO || c.bio === B_.GEADA;
    for (let i = 0; i < 26; i++) {
      const x = rx * REG + 40 + (r() * (REG - 80) | 0), z = rz * REG + 40 + (r() * (REG - 80) | 0), c = g.coluna(x, z); if (!bom(c) || c.h < g.MAR + 4) continue;
      let lo = c.h, hi = c.h, soma = 0, ok = true; for (let k = 0; k < 24 && ok; k++) { const a = k * .5236 + (k > 11 ? .26 : 0), d = k > 11 ? 17 : 9, q = g.coluna(Math.round(x + Math.cos(a) * d), Math.round(z + Math.sin(a) * d)); lo = Math.min(lo, q.h); hi = Math.max(hi, q.h); soma += q.h; if (!bom(q) || q.h <= g.MAR || hi - lo > 5) ok = false; } if (!ok) continue;
      for (let k = 0; k < 40 && ok; k++) { const a = k * .7854 + (k >> 3) * .4, q = g.coluna(Math.round(x + Math.cos(a) * (26 + (k >> 3) * 12)), Math.round(z + Math.sin(a) * (26 + (k >> 3) * 12))); if (!bom(q) && !(q.bio === B_.PRAIA && k > 15) || q.mancha_t) ok = false; } if (!ok) continue;
      if (!g.livre(x, z, 64) /* a obra mais perto fica a quase trinta blocos da beira da ruína */ || g.minasPerto(x, z).some(m => Math.hypot(m.x - x, m.z - z) < 40) || g.estruturasPerto(x, z).some(e => Math.hypot(e.x - x, e.z - z) < 34) || g.cavernasPerto(x, z).some(s => Math.hypot(s.ent[0] - x, s.ent[2] - z) < 44 || doTunel(s, x, z) < 24)) continue;
      const y = Math.round(soma / 24); let m = null; for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { let e = 0; for (let d = 20; d <= 32; d += 3) e = Math.max(e, Math.abs(g.coluna(x + dx * d, z + dz * d).h - y)); if (e <= 5 && (!m || e < m.e) && sobeAPe(g, x, z, y, dx, dz)) m = { e, dx, dz }; } if (!m) continue;
      return { x, z, y, dx: m.dx, dz: m.dz };
    }
    return null;
  });
  const perto = (g, x, z, raio = 1) => { const rx = Math.floor(x / REG), rz = Math.floor(z / REG), l = []; for (let a = -raio; a <= raio; a++) for (let b = -raio; b <= raio; b++) { const o = lugar(g, rx + a, rz + b); if (o) l.push(o); } return l; };
  // u: para a entrada; v: para o lado; d: distância do centro.
  const noObs = (o, x, z) => { const a = x - o.x, b = z - o.z; return { u: a * o.dx + b * o.dz, v: -a * o.dz + b * o.dx, d: Math.hypot(a, b) }; };
  const PILARES = [30, 90, 150, 210, 270, 330].map(a => [Math.cos(a * Math.PI / 180) * 10.5, Math.sin(a * Math.PI / 180) * 10.5]); // cobertura contra o feixe
  let blocos_; const semArvore = (por, x, h, z) => { for (let y = 1; y <= 12; y++) por(x, h + y, z, 0, id => !!blocos_[id].tronco); };
  function erguer(o, { x0, z0, por, B, acaso, seed, coluna, H }) {
    const { x, z, y, dx, dz } = o, nada = () => true, vazio = id => !id, S = (a, b, k) => acaso(seed + 201 + k, a, b); let topo = 0;
    const alvenaria = (X, Y, Z) => { const s = S(X + Y * 7, Z - Y * 3, 1); return s < .5 ? B.tijolo : s < .72 ? B.pedra : s < .88 ? B.rocha_musgo : B.rocha; };
    for (let X = Math.max(x - 37, x0); X <= Math.min(x + 37, x0 + 15); X++) for (let Z = Math.max(z - 37, z0); Z <= Math.min(z + 37, z0 + 15); Z++) {
      const { u, v, d } = noObs(o, X, Z), rampa = u > 16 && u < 35 && Math.abs(v) <= 3; if (d > 21 && !rampa && !(u > 14 && u < 36 && Math.abs(v) < 7)) continue; const { h } = coluna(X, Z); semArvore(por, X, h, Z);
      if (d <= MURO) {
        for (let q = Math.min(h, y - 5); q < y; q++) por(X, q, Z, B.pedra, vazio); for (let q = y + 1; q < Math.min(H - 1, Math.max(h + 9, y + 22)); q++) por(X, q, Z, 0, nada);
        // Piso: três anéis e oito raios de basalto. A luz vem dos cristais e, no meio, de GU_desenhaArena, que é só visual: à noite, dois terços da arena são escuros o bastante para nascer hostil comum.
        const g = Math.atan2(v, u) / (Math.PI / 4), raio = Math.abs(g - Math.round(g)) * d * .785 < .5, anel = [1.6, 5, 10, 15].some(r => Math.abs(d - r) < .5), s = S(X, Z, 2);
        por(X, y, Z, d < 1 || anel || raio && d > 1.6 ? B.basalto : s < .8 ? B.tijolo : s < .9 ? B.pedra : s < .96 ? B.rocha_musgo : B.cascalho, nada); topo = Math.max(topo, y);
      } else if (d < 20 && h > y) for (let q = y + 1; q <= h + 2; q++) por(X, q, Z, 0, nada); // valeta: o morro não encosta no muro
      if (rampa && d > PISO) { // pátio plano com o selo, e daí degraus de meio bloco até o chão natural
        const t = Math.max(0, Math.floor(u) - PATIO), sobe = h > y ? 1 : -1, H2 = 2 * (y + 1) + sobe * Math.min(t, 2 * Math.abs(h - y)), cheio = Math.floor(H2 / 2); if (t && t >= 2 * Math.abs(h - y)) { if (t < 5 && S(X, Z, 12) < .6 - t * .1) por(X, h, Z, B.cascalho, nada); continue; }
        for (let q = Math.min(h, cheio - 4); q < cheio; q++) por(X, q, Z, q === cheio - 1 ? (Math.abs(v) > 2 ? B.basalto : S(X, Z, 3) < .7 ? B.tijolo : B.cascalho) : B.pedra, q === cheio - 1 ? nada : vazio); for (let q = cheio; q < Math.max(h + 3, cheio + 5); q++) por(X, q, Z, 0, nada); if (H2 % 2) por(X, cheio, Z, B.degrau_pedra); topo = Math.max(topo, cheio);
        if (u >= 21 && u < 22 && Math.abs(v) < .5) por(X, y + 1, Z, B.basalto); // o pedestal
      }
      if (d > PISO && d <= MURO) { // muro gasto, mais alto no fundo; a entrada fica aberta
        const porta = u > 0 && Math.abs(v) <= 2.5; if (!porta) { const alto = 2.4 - u / MURO * 2.2 + S(X >> 1, Z >> 1, 4) * 2.6 - (S(X, Z, 5) < .16 ? 2 : 0); for (let q = 1; q <= alto; q++) por(X, y + q, Z, alvenaria(X, y + q, Z)); }
      }
      // Oito contrafortes de basalto; deles saem as costelas da cúpula. As da frente ruíram, as do fundo ainda se fecham num aro, com vidro entre elas.
      const ang = Math.atan2(v, u) / (Math.PI / 4) - .5, k = Math.round(ang), fora = Math.abs(ang - k) * d * .785, atras = Math.abs(((k % 8 + 8) % 8) + .5 - 4) < 2 /* quatro costelas do fundo */, quebra = atras ? 80 : 26 + S(k, 7, 6) * 26;
      if (d > 15 && d < 18.4 && fora < 1.1) { const alto = atras ? 9 : 5 + S(k, 3, 7) * 3; for (let q = Math.min(0, h - y); q <= alto; q++) por(X, y + q, Z, q > alto - 1 ? B.tijolo : B.basalto); topo = Math.max(topo, y + 9); if (d > 16.2 && d < 17.2 && fora < .5 && !atras) por(X, y + Math.floor(alto) + 1, Z, B.cristalao_v); }
      if (d < 17) for (let q = 6; q < 19; q++) { const R = Math.hypot(d, (q - 1) / 1.02), el = Math.atan2(q - 1, d) * 57.3; if (Math.abs(R - 16.6) > .8) continue; const aro = el > 66 && el < 74 && u < 3; if (fora < .8 && el < quebra && el < 74 || aro) { if (S(X + q, Z, 8) > .06) por(X, y + q, Z, q % 4 ? B.basalto : B.tijolo); } else if (u < -3 && el < 62 && S(X >> 1, (Z >> 1) + q, 9) < .42) por(X, y + q, Z, B.vidro); topo = Math.max(topo, y + q); }
      for (const [i, [a, b]] of PILARES.entries()) if (Math.abs(u - a) <= 1 && Math.abs(v - b) <= 1 && d < 13) { const alto = [5, 4, 6, 6, 3, 5][i]; for (let q = 1; q <= alto - (S(X, Z, 11) < .3 ? 1 : 0); q++) por(X, y + q, Z, q === 1 || q === alto ? B.basalto : alvenaria(X, y + q, Z)); }
      if (Math.abs(Math.abs(v) - 3) < .6 && u > 16.4 && u < 18.6) { const alto = v > 0 ? 7 : 5; for (let q = 0; q <= alto; q++) por(X, y + q, Z, B.basalto); topo = Math.max(topo, y + 8); } if (v > .4 && v < 3 && u > 16.4 && u < 18.6) por(X, y + 7, Z, B.tijolo); // arco partido da entrada
    }
    // Dezesseis cristais ao pé do muro. São planta: não barram o passo.
    for (let k = 0; k < 16; k++) { const a = (k + .5) * Math.PI / 8, u = Math.cos(a) * 14.1, v = Math.sin(a) * 14.1, X = Math.floor(x + .5 + u * dx - v * dz), Z = Math.floor(z + .5 + u * dz + v * dx); if (X >= x0 && X < x0 + 16 && Z >= z0 && Z < z0 + 16) por(X, y + 1, Z, B.cristalao_v, vazio); }
    return topo;
  }
  frente({
    nome: 'guardiao', REG, PISO, MURO, PATIO, PILARES, perto, noObs, blocos({ blocos }) { blocos_ = blocos; },
    gerar(g) { let topo = 0; for (const o of perto(g, g.x0 + 8, g.z0 + 8)) if (Math.abs(o.x - g.x0 - 8) < 46 && Math.abs(o.z - g.z0 - 8) < 46) topo = Math.max(topo, erguer(o, g)); return topo; },
  });
}
