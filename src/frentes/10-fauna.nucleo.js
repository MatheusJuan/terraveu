// Fauna nova, a parte que também roda no Worker: blocos do cristal bruto e a caverna de cristal.
{
  const REG = 144, guardadas = new WeakMap(); // cavernas já decididas, por gerador
  const TIPS = [[1, 0, 1, 15, 5, 15], [3, 5, 3, 13, 10, 13], [5, 10, 5, 11, 14, 11], [7, 14, 7, 9, 16, 9]];
  // Uma caverna por região, ou nenhuma. Tudo se decide aqui, uma vez, pelo centro: dela só sai quem cabe inteiro no fundo da terra.
  function decidir({ seed, coluna, cavado, minasPerto, livre, sorteio, mistura, MAR, BIOMA }, rx, rz) {
    const r = sorteio(mistura(seed ^ 0x6c71, rx, rz)); if (r() > .62) return null;
    for (let vez = 0; vez < 3; vez++) {
      const R = 11 + r() * 3, ry = 7 + r() * 1.5, x = rx * REG + 34 + (r() * (REG - 68) | 0), z = rz * REG + 34 + (r() * (REG - 68) | 0), y = Math.round(9 + ry + r() * 3), alto = y + ry + 2; if (!livre(x, z, 40)) continue;
      let bom = true; for (let i = 0; i < 17 && bom; i++) { const a = i * .785, d = i ? i < 9 ? R + 3 : R * .5 : 0, { h, bio } = coluna(Math.round(x + Math.cos(a) * d), Math.round(z + Math.sin(a) * d)); bom = bio !== BIOMA.PICO && h > alto + 4 && (h > MAR + 2 || h - 8 > alto); } if (!bom) continue;
      if (minasPerto(x, z).some(m => Math.hypot(m.x - x, m.z - z) < R + 5 || m.seg.some(s => { const X = s.x + s.dx * s.n, Z = s.z + s.dz * s.n, px = Math.max(Math.min(s.x, X), Math.min(x, Math.max(s.x, X))), pz = Math.max(Math.min(s.z, Z), Math.min(z, Math.max(s.z, Z))); return Math.hypot(px - x, pz - z) < R + 5; }))) continue;
      // Túneis até as cavernas vizinhas: sem uma passagem ela não seria encontrada.
      const chao = Math.round(y - ry * .62), tuneis = [], g0 = r() * 6.28; let achou = null;
      // Procura em anéis, do mais perto para o mais longe, e para assim que tem uma passagem e outra do lado oposto: cavado() é a conta cara daqui.
      const oposto = t => Math.cos(t.a - tuneis[0].a) < -.2; for (let d = R; d < R + 24 && !(tuneis.length && (tuneis.some(oposto) || d > tuneis[0].d + 6)); d += 2) for (let i = 0; i < 12; i++) { const a = g0 + i * .5236, X = Math.round(x + Math.cos(a) * d), Z = Math.round(z + Math.sin(a) * d); if (tuneis.some(t => t.a === a)) continue; for (const k of [0, 3, -3, 6, 10]) { const Y = chao + k; if (Y > 8 && Y < 32 && Math.abs(k) < d - R + 5 && cavado(X, Y, Z) && cavado(X, Y + 1, Z) && coluna(X, Z).bio !== BIOMA.PICO) { tuneis.push({ a, d, x: X, y: Y, z: Z }); break; } } }
      if (!tuneis.length) continue; achou = [tuneis[0]]; const outro = tuneis.find(oposto); if (outro) achou.push(outro);
      // Cristais gigantes: do chão para cima e do teto para baixo, sempre tortos, um deles no meio.
      const cristais = [], n = 11 + (r() * 5 | 0); for (let i = 0; i < n; i++) {
        const cima = i % 4 === 3, a = i * 2.4 + r(), d = i ? (.34 + r() * .56) * R : 1.5, L = i ? 3.5 + r() * 4.5 : 8.5, rad = i ? .8 + r() * .75 : 1.75, bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d, alt = Math.sqrt(Math.max(.05, 1 - (d / R) ** 2)) * ry, tomba = (r() - .25) * .7, v = [Math.cos(a) * tomba, cima ? -1 : 1, Math.sin(a) * tomba], m = Math.hypot(...v);
        if (achou.some(t => Math.cos(t.a - a) > .93 && d > R * .5)) continue; // a boca do túnel fica livre
        cristais.push({ p: [bx, cima ? y + alt + 1 : chao - 1, bz], v: v.map(q => q / m), L: cima ? L * .7 : L, rad, lilas: r() < .4 }); }
      return { x, y, z, R, ry, chao, tuneis: achou, cristais, h: coluna(x, z).h };
    }
    return null;
  }
  function perto(c, x, z, raio) {
    let m = guardadas.get(c.coluna); if (!m) guardadas.set(c.coluna, m = new Map()); const l = [];
    for (let i = Math.floor((x - raio) / REG); i <= Math.floor((x + raio) / REG); i++) for (let j = Math.floor((z - raio) / REG); j <= Math.floor((z + raio) / REG); j++) { const k = i + ',' + j; let g = m.get(k); if (g === undefined) m.set(k, g = decidir(c, i, j)); if (g && Math.hypot(g.x - x, g.z - z) < raio) l.push(g); }
    return l;
  }
  frente({
    nome: 'fauna', texturas: ['fa_cristal', 'fa_cristal_lilas', 'fa_vitrea'], perto,
    // Dentro do salão, e não só em cima de um cristal que alguém carregou.
    dentro: (g, x, y, z) => ((x - g.x) / g.R) ** 2 + ((y - g.y) / g.ry) ** 2 + ((z - g.z) / g.R) ** 2 < 1.1,
    blocos({ bloco, B, T }) {
      const o = { ferr: 'pic', nivel: 1, drop: 'lasca', xp: 1 };
      bloco('fa_cristal', 'Cristal bruto', 'fa_cristal', { ...o, dureza: 2.4, luz: [0, 12] }); bloco('fa_cristal_lilas', 'Cristal bruto lilás', 'fa_cristal_lilas', { ...o, dureza: 2.4, luz: [0, 11] });
      bloco('fa_ponta', 'Ponta de cristal', 'fa_cristal', { ...o, tipo: 4, dureza: 1.2, luz: [0, 12], caixas: TIPS }); bloco('fa_ponta_teto', 'Ponta de cristal do teto', 'fa_cristal_lilas', { ...o, tipo: 4, dureza: 1.2, luz: [0, 11], caixas: TIPS.map(([a, b, c, d, e, f]) => [a, 16 - e, c, d, 16 - b, f]) });
    },
    itens({ itens }) { for (const k of ['fa_cristal', 'fa_cristal_lilas', 'fa_ponta', 'fa_ponta_teto']) delete itens[k]; }, // quebrados viram lascas; o bloco só existe no catálogo do Construtor
    gerar(c) {
      const { b, x0, z0, seed, acaso, ruido, B } = c; let topo = 0;
      for (const g of perto(c, x0 + 8, z0 + 8, 52)) {
        const { x, y, z, R, ry, chao } = g, ehCristal = id => id === B.fa_cristal || id === B.fa_cristal_lilas;
        const no = (X, Y, Z) => X < x0 || X > x0 + 15 || Z < z0 || Z > z0 + 15 || Y < 1 || Y > 94 ? -1 : X - x0 | Z - z0 << 4 | Y << 8;
        // Salão: um ovo de paredes onduladas e chão quase plano, forrado de basalto e cristal.
        if (Math.abs(x - x0 - 8) < R + 12 && Math.abs(z - z0 - 8) < R + 12) for (let k = 0; k < 256; k++) {
          const X = x0 + (k & 15), Z = z0 + (k >> 4), d = ((X - x) / R) ** 2 + ((Z - z) / R) ** 2; if (d > 1.7) continue; const nivel = chao + (ruido.n2(X / 6 + 3, Z / 6) > .28 ? 1 : 0);
          for (let Y = Math.max(8, chao - 2); Y <= Math.min(31, y + ry + 3); Y++) {
            const n = d + ((Y - y) / ry) ** 2 + ruido.n3(X / 6, Y / 6, Z / 6) * .42, i = k | Y << 8; if (n >= 1.42) continue;
            if (n < 1 && Y >= nivel) { b[i] = 0; if (Y === nivel) { const s = acaso(seed + 61, X, Z); if (s < .07 && c.b[i - 256]) b[i] = B.cristal; } }
            else if (b[i] && b[i] !== B.matriz) { const s = acaso(seed + 63 + Y, X, Z), v = ruido.n3(X / 5 + 30, Y / 5, Z / 5); b[i] = v > .3 ? (s < .5 ? B.fa_cristal : B.fa_cristal_lilas) : s < .006 ? B.v_prisma : s < .62 ? B.basalto : B.rocha; }
          }
        }
        for (const t of g.tuneis) { // passagem de dois a três blocos, com cristais miúdos mostrando o caminho
          const dx = t.x - x, dz = t.z - z, n = Math.hypot(dx, dz), ux = dx / n, uz = dz / n, a0 = R * .8; if (Math.max(x, t.x) < x0 - 3 || Math.min(x, t.x) > x0 + 18 || Math.max(z, t.z) < z0 - 3 || Math.min(z, t.z) > z0 + 18) continue;
          for (let q = a0; q <= n + 1.5; q += .5) { const cx = x + ux * q, cz = z + uz * q, f = (q - a0) / Math.max(1, n - a0), piso = Math.round(chao + (t.y - chao) * Math.min(1, f));
            for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const X = Math.round(cx) + i, Z = Math.round(cz) + j, D = Math.hypot(X - cx, Z - cz); if (D > 1.9) continue; for (let Y = piso; Y < piso + (D < 1.2 ? 4 : 3); Y++) { const p = no(X, Y, Z); if (p >= 0 && !ehCristal(b[p])) b[p] = 0; } const p = no(X, piso - 1, Z); if (p >= 0 && !b[p]) b[p] = B.basalto; } }
          for (let q = a0 + 2; q < n; q += 3) { const lado = acaso(seed + 66, q * 2 | 0, t.x) < .5 ? 1 : -1, X = Math.round(x + ux * q - uz * lado * 1.6), Z = Math.round(z + uz * q + ux * lado * 1.6); for (let Y = 32; Y > 7; Y--) { const p = no(X, Y, Z); if (p >= 0 && !b[p] && b[p - 256] && b[p - 256] !== B.cristal && Math.abs(Y - chao - (t.y - chao) * (q - a0) / Math.max(1, n - a0)) < 2) { b[p] = B.cristal; break; } } }
        }
        for (const { p, v, L, rad, lilas } of g.cristais) {
          const id = lilas ? B.fa_cristal_lilas : B.fa_cristal, f = p.map((q, i) => q + v[i] * L), lim = i => [Math.floor(Math.min(p[i], f[i]) - rad), Math.ceil(Math.max(p[i], f[i]) + rad)], [ax, bx] = lim(0), [ay, by] = lim(1), [az, bz] = lim(2); if (bx < x0 || ax > x0 + 15 || bz < z0 || az > z0 + 15) continue;
          for (let X = Math.max(ax, x0); X <= Math.min(bx, x0 + 15); X++) for (let Z = Math.max(az, z0); Z <= Math.min(bz, z0 + 15); Z++) for (let Y = Math.max(8, ay); Y <= Math.min(31, by); Y++) {
            const d = [X - p[0], Y - p[1], Z - p[2]], s = d[0] * v[0] + d[1] * v[1] + d[2] * v[2]; if (s < 0 || s > L) continue; const raio = rad * (s < L * .6 ? 1 : 1 - (s / L - .6) * 1.9); if (Math.hypot(d[0] - v[0] * s, d[1] - v[1] * s, d[2] - v[2] * s) <= Math.max(.45, raio)) { const i = no(X, Y, Z); if (b[i] !== B.matriz) b[i] = id; } }
          // A ponta fecha em bico quando há cristal logo antes dela.
          const X = Math.round(f[0] - v[0] * .3), Z = Math.round(f[2] - v[2] * .3), passo = v[1] > 0 ? 1 : -1; if (X >= x0 && X < x0 + 16 && Z >= z0 && Z < z0 + 16) for (let k = 0, Y = Math.round(f[1]) - 3 * passo; k < 7; k++, Y += passo) { const i = no(X, Y, Z), a = no(X, Y - passo, Z); if (i >= 0 && a >= 0 && !b[i] && ehCristal(b[a])) { b[i] = passo > 0 ? B.fa_ponta : B.fa_ponta_teto; break; } }
        }
        // Afloramento: um punhado de cristais bem em cima, na superfície. É a pista para cavar ali.
        for (const [dx, dz, alt] of [[0, 0, 2], [1, 0, 1], [0, 1, 0], [-1, 0, 0], [1, 1, 0], [-1, -1, 0], [2, -1, 0]]) { const X = x + dx, Z = z + dz, h = c.coluna(X, Z).h, i = no(X, h, Z); if (i < 0 || h <= c.MAR + 1 || !b[i] || b[i] === B.agua) continue; let livre = true; for (let q = 1; q <= alt + 1; q++) livre &&= !b[i + 256 * q] || c.B.capim === b[i + 256 * q]; if (!livre) continue;
          if (alt) { for (let q = 0; q < alt; q++) b[i + 256 * q] = q % 2 ? B.fa_cristal_lilas : B.fa_cristal; b[i + 256 * alt] = B.fa_ponta; topo = Math.max(topo, h + alt); } else { b[i + 256] = B.cristal; topo = Math.max(topo, h + 1); } }
      }
      return topo;
    },
  });
}
