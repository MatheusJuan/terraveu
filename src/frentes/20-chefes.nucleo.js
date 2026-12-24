// Chefes: blocos, recompensas e os lugares de cada um. O Sandworm dorme sob um sino guardado por costelas, nas Dunas; o Urso-coruja, numa caverna de gelo dentro dos Picos.
// Nada aqui sabe da luta: o jogo só pergunta onde fica cada lugar, com as mesmas contas que o geraram.
{
  const REG = 160, vistos = new WeakMap(); // por gerador: outro mundo, ou outra lista de chunks protegidos, tem a própria função coluna
  const memo = (g, tipo, rx, rz, faz) => { let m = vistos.get(g.coluna); if (!m) vistos.set(g.coluna, m = new Map()); const k = tipo + rx + ',' + rz; if (!m.has(k)) m.set(k, faz()); return m.get(k); };
  // Distância, na planta, do túnel que desce da superfície até uma caverna grande.
  const doTunel = ({ ent: [ex, , ez], pe: [bx, , bz] }, dist) => { const n = Math.ceil(Math.hypot(bx - ex, bz - ez) / 4); let m = 1e9; for (let i = 0; i <= n; i++) m = Math.min(m, dist(ex + (bx - ex) * i / n, ez + (bz - ez) * i / n)); return m; };
  // Árvore do Véu: base e caules ficam numa coluna só, então limpar a coluna tira a árvore inteira, copa junto. Só vale na geração: árvore plantada é edição do mundo e vem depois.
  let blocos_; const semArvore = (por, x, h, z) => { for (let y = 1; y <= 12; y++) por(x, h + y, z, 0, id => !!blocos_[id].tronco); };
  // Um candidato por região de 160 blocos. Pede areia plana, e bastante deserto em volta para a luta caber.
  const sino = (g, rx, rz) => memo(g, 's', rx, rz, () => {
    if (g.sorteio(g.mistura(g.seed ^ 0x6b1e, rx, rz))() > .35) return null; // raro: um terço dos lugares
    const r = g.sorteio(g.mistura(g.seed ^ 0x6b1d, rx, rz)), D = g.BIOMA.DUNAS;
    for (let i = 0; i < 16; i++) {
      const x = rx * REG + 12 + (r() * (REG - 24) | 0), z = rz * REG + 12 + (r() * (REG - 24) | 0), { h, bio, mesa, oasis } = g.coluna(x, z);
      if (bio !== D || h < g.MAR + 4 || mesa || oasis > 0 || [[-4, -7], [4, -7], [-4, 7], [4, 7], [0, 9], [0, -6]].some(([a, b]) => { const c = g.coluna(x + a, z + b); return c.bio !== D || Math.abs(c.h - h) > 2; })) continue;
      let boa = 0, gruta = 0, veneno = 0; for (let k = 0; k < 24; k++) { const a = k * .7854 + (k >> 3) * .39, d = 12 + (k >> 3) * 8, X = Math.round(x + Math.cos(a) * d), Z = Math.round(z + Math.sin(a) * d), c = g.coluna(X, Z); if (c.bio === g.BIOMA.TOXICO || c.mancha_t) veneno++; if (c.bio === D && Math.abs(c.h - h) < 7) boa++; if (g.cavado(X, c.h, Z) || g.cavado(X, c.h - 3, Z)) gruta++; } if (boa < 17 || gruta > 1 || veneno) continue; // gruta aberta no meio da luta é buraco para cair
      if (!g.livre(x, z, 12) || g.cavado(x, h, z) || g.minasPerto(x, z).some(m => Math.abs(m.x - x) < 26 && Math.abs(m.z - z) < 26) || g.estruturasPerto(x, z).some(e => Math.abs(e.x - x) < 26 && Math.abs(e.z - z) < 26)) continue;
      if (g.cavernasPerto(x, z).some(s => Math.hypot(s.ent[0] - x, s.ent[2] - z) < 30 || doTunel(s, (X, Z) => Math.hypot(X - x, Z - z)) < 16)) continue;
      if (Array.from({ length: 16 }, (_, k) => g.coluna(Math.round(x + Math.cos(k * .3927) * 36), Math.round(z + Math.sin(k * .3927) * 36))).some(c => c.bio === g.BIOMA.TOXICO || c.mancha_t)) continue; // nem pântano na beira da arena
      return { x, z, h };
    }
    return null;
  });
  const sinosPerto = (g, x, z, raio = 1) => { const rx = Math.floor(x / REG), rz = Math.floor(z / REG), l = []; for (let a = -raio; a <= raio; a++) for (let b = -raio; b <= raio; b++) { const s = sino(g, rx + a, rz + b); if (s) l.push(s); } return l; };
  // Costelas de um verme antigo, meio enterradas, com a espinha por cima e o sino pendurado no meio. Na ponta, a boca redonda, já sem carne.
  function erguerSino({ x, z, h }, { por, B, acaso, seed, coluna, x0, z0 }) {
    const falta = (a, b, c) => acaso(seed + 61, a, b) < c, nada = () => true;
    for (let X = Math.max(x - 7, x0); X <= Math.min(x + 7, x0 + 15); X++) for (let Z = Math.max(z - 11, z0); Z <= Math.min(z + 12, z0 + 15); Z++) semArvore(por, X, coluna(X, Z).h, Z); // três blocos de folga para a copa
    for (let a = -4; a <= 4; a++) for (let b = -8; b <= 9; b++) { for (let y = 1; y <= 9; y++) por(x + a, h + y, z + b, 0, nada); for (let y = -3; y <= 0; y++) por(x + a, h + y, z + b, B.areia, id => !id || id === B.espinheiro); }
    for (let b = -7; b <= 6; b++) if (!falta(x, z + b, .12) || b % 3 === 0) por(x, h + 6, z + b, B.costela);
    for (const b of [-6, -3, 0, 3, 6]) for (const l of [-1, 1]) {
      const quebra = b && falta(x + l * 7, z + b, .3) ? 2 + (acaso(seed + 62, x + l, z + b) * 2 | 0) : 9;
      [[4, 0], [4, 1], [4, 2], [4, 3], [3, 4], [3, 5], [2, 5], [1, 6]].forEach(([a, y], i) => { if (i < quebra) por(x + l * a, h + y, z + b, B.costela); });
    }
    por(x, h + 5, z, B.corda); por(x, h + 4, z, B.corda); por(x, h + 3, z, B.corda); por(x, h + 2, z, B.sino_areia); por(x, h, z, B.barro); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) por(x + a, h, z + b, B.barro);
    for (let a = -4; a <= 4; a++) for (let y = 0; y <= 7; y++) { const d = Math.hypot(a, y - 3); if (d > 3.3 && d < 4.4) por(x + a, h + y, z + 8, B.barro); else if (d > 2.4 && d <= 3.3 && (a + y) % 2 && y) por(x + a, h + y, z + 8, B.costela); }
    return h + 7;
  }
  /* ---------- a toca do Urso-coruja ---------- */
  // Salão oval no alto dos Picos, sob a neve, com o piso acima de y 50, e um túnel reto até onde a encosta desce ao nível dele: a boca fica à vista.
  // Tudo se decide pelo centro. a, b: metade do comprimento e da largura; d: distância do centro até a boca; (dx, dz): para onde ela olha.
  const REG_T = 224, SALAO = { a: 16, b: 14, alto: 13 }, TUNEL = 3.4;
  const nevado = ({ h, neve }, g) => neve ?? h > g.MAR + 36; // relevo antigo não traz neve pronta: a mesma conta do chão
  // Quanto falta, na planta, de um ponto até a obra inteira: o salão, o túnel e a rampa da boca.
  const longeDa = (t, x, z) => { const { u, v } = naToca(t, x, z); return Math.hypot(Math.max(0, -u - SALAO.a, u - t.d - 14), Math.max(0, Math.abs(v) - SALAO.b)); };
  const toca = (g, rx, rz) => memo(g, 't', rx, rz, () => {
    if (g.sorteio(g.mistura(g.seed ^ 0x2f7d, rx, rz))() > .45) return null; // raro: menos da metade dos lugares
    const r = g.sorteio(g.mistura(g.seed ^ 0x2f7c, rx, rz)), alt = (x, z) => g.coluna(Math.round(x), Math.round(z));
    for (let i = 0; i < 60; i++) { // quase todos caem fora na primeira conta: Picos são 7% do mundo
      const x = rx * REG_T + (r() * REG_T | 0), z = rz * REG_T + (r() * REG_T | 0), topo = g.coluna(x, z), { h } = topo; if (topo.bio !== g.BIOMA.PICO || h < 69 || !nevado(topo, g)) continue;
      let menor = h; for (let k = 0; k < 24; k++) { const a = k * .5236, q = k < 12 ? 9 : 17; menor = Math.min(menor, alt(x + Math.cos(a) * q, z + Math.sin(a) * q).h); } const y = menor - SALAO.alto - 3; if (y < 50) continue;
      let m = null; for (let k = 0; k < 16; k++) { const dx = Math.cos(k * .3927), dz = Math.sin(k * .3927); for (let d = 20; d <= 38; d++) { const q = alt(x + dx * d, z + dz * d).h; if (q > y + 1) continue; if (q > y - 4 && alt(x + dx * (d + 7), z + dz * (d + 7)).h > y - 9 && (!m || d < m.d)) m = { d, dx, dz }; break; } }
      if (!m || !g.livre(x, z, 58) /* a limpeza de árvores da boca chega a d + 18, até 57,3 do centro */) continue;
      if (Array.from({ length: 36 }, (_, k) => alt(x + Math.cos(k * .5236) * (20 + (k / 12 | 0) * 19), z + Math.sin(k * .5236) * (20 + (k / 12 | 0) * 19))).some(c => c.bio === g.BIOMA.SUMIDOURO)) continue; // a cratera do sumidouro cortaria o salão ou o túnel
      let raso = false; for (let d = 10; d <= m.d - 8 && !raso; d += 2) for (const v of [-4, 0, 4]) if (alt(x + m.dx * d - m.dz * v, z + m.dz * d + m.dx * v).h < y + 9) raso = true; if (raso) continue; // o túnel precisa de montanha por cima até perto da boca
      const t = { x, z, y, h, ...m }, folga = (q, r) => longeDa(t, q.x, q.z) < r; if (alt(x + m.dx * (m.d + 4), z + m.dz * (m.d + 4)).neve === false) continue; // a boca também fica na neve; no relevo antigo, que não a informa, basta o alto
      if (g.minasPerto(x, z).some(q => folga(q, 12)) || g.estruturasPerto(x, z).some(q => folga(q, 8)) || g.cavernasPerto(x, z).some(s => folga(s, Math.max(s.ax, s.az) + 6) || doTunel(s, (X, Z) => longeDa(t, X, Z)) < 9)) continue; return t;
    }
    return null;
  });
  const tocaDaRegiao = (g, x, z) => toca(g, Math.floor(x / REG_T), Math.floor(z / REG_T)), tocasPerto = (g, x, z, raio = 1) => { const rx = Math.floor(x / REG_T), rz = Math.floor(z / REG_T), l = []; for (let a = -raio; a <= raio; a++) for (let b = -raio; b <= raio; b++) { const s = toca(g, rx + a, rz + b); if (s) l.push(s); } return l; };
  // Coordenadas da toca: u para a boca, v para o lado. e: 0 no centro do salão, 1 na parede.
  const naToca = (t, x, z) => { const X = x - t.x, Z = z - t.z, u = X * t.dx + Z * t.dz, v = -X * t.dz + Z * t.dx; return { u, v, e: Math.hypot(u / SALAO.a, v / SALAO.b) }; };
  // Pilares de gelo: a investida do chefe para neles.
  const PILARES = [[6.5, 7.5], [6.5, -7.5], [-5.5, 8.5], [-5.5, -8.5]], NINHO = { u: -9.5, r: 3.6 };
  const dentroDaToca = (t, x, y, z) => { const { u, v, e } = naToca(t, x, z); return y > t.y - 4 && y < t.y + SALAO.alto + 3 && (e < 1.2 || u > 0 && u < t.d + 4 && Math.abs(v) < TUNEL + 2); };
  const arco = e => 4.5 + (SALAO.alto - 4.5) * Math.sqrt(1 - Math.min(1, Math.max(0, e)) ** 2);
  function cavarToca(t, { x0, z0, por, B, acaso, seed, coluna, ruido, H }) {
    let topo = 0; const gelo = (x, y, z) => { const q = ruido.n3(x / 7, y / 6, z / 7), s = acaso(seed + 71 + y, x, z); return s < .05 ? B.lume : q < -.2 && s < .75 ? B.rocha : B.gelo; },
      // Gelo aceso no piso, de cinco em cinco blocos, e mais junto perto da parede: ilumina a luta, e hostil comum não nasce na claridade.
      chao = (x, z, e) => x % (e > .6 ? 4 : 5) === 0 && z % (e > .6 ? 3 : 5) === 0 ? B.lume : ruido.n2(x / 5 + 7, z / 5) > .34 ? B.gelo : B.relva_neve;
    for (let z = z0; z < z0 + 16; z++) for (let x = x0; x < x0 + 16; x++) {
      const { u, v, e: e0 } = naToca(t, x, z); if (u > t.d - 7 && u < t.d + 18 && Math.abs(v) < 12) semArvore(por, x, coluna(x, z).h, z); if (e0 > 1.35 && !(u > 0 && u < t.d + 14 && Math.abs(v) < 9)) continue;
      const e = e0 + ruido.n2(x / 6 + 90, z / 6) * .07, h = coluna(x, z).h, teto = e < 1 ? arco(e) + ruido.n2(x / 4, z / 4 + 50) * .9 : 0, boca = Math.max(0, u - t.d + 8) * .24, larg = TUNEL + boca, tunel = u > 8 && Math.abs(v) < larg ? 6.4 + boca * 1.3 - Math.max(0, Math.abs(v) - 1.6 - boca) * 1.1 : 0, alto = Math.max(teto, tunel);
      if (u > t.d - 1 && e0 > 1.35) { // fora da montanha: tira as árvores da frente, limpa a boca e desce em rampa até a encosta
        const l = Math.abs(v);
        if (l < 6) { const y = t.y - Math.max(0, Math.floor(u - t.d - 3)); if (y > h + 1 || u < t.d + 5) { for (let q = y; q < t.y + 10 && q < H; q++) por(x, q, z, 0); if (l < 5) for (let q = Math.min(y - 1, h + 9); q > Math.min(h - 1, y - 2) && q > y - 9; q--) por(x, q, z, q === y - 1 ? B.relva_neve : B.rocha); } }
        // Um dente de gelo aceso de cada lado, mais fino e inclinado para dentro no alto: é o que se vê de longe, de dia e de noite.
        for (let q = -4; q < 11; q++) { const m = 6.2 - Math.max(0, q - 3) * .32, g = 1.7 - Math.max(0, q) * .13; if (Math.hypot(l - m, (u - t.d - 1.2) * .9) < g && t.y + q >= h - 1) { por(x, t.y + q, z, q > 6 || acaso(seed + 73 + q, x, z) < .16 ? B.lume : B.gelo); topo = Math.max(topo, t.y + q); } } continue;
      }
      // Casca de dois blocos em volta de tudo: nenhuma caverna natural se abre para dentro, e o gelo só aparece por dentro da montanha.
      const casca = e < 1.16 || u > 8 && Math.abs(v) < larg + 1.6; if (!casca) continue; const cima = Math.max(alto, 4.5, e < 1.16 ? arco(e - .16) + .9 : 0) + 2; // sobe até passar do teto dois blocos para dentro
      for (let q = -3; q < cima; q++) { const y = t.y + q; if (y >= h - (alto ? 0 : 1) && u < t.d - 3) break; if (y > h + 1 && u >= t.d - 3 && q >= alto) break; por(x, y, z, q >= 0 && q < alto ? 0 : q < 0 ? (q === -1 ? chao(x, z, e) : B.gelo) : gelo(x, y, z)); }
      if (!alto) continue; const s = acaso(seed + 77, x, z);
      const pilar = PILARES.some(([a, b]) => Math.hypot(u - a, v - b) < 1.35); if (pilar && e < .98) { for (let q = 0; q < alto + 1; q++) por(x, t.y + q, z, (q + (s * 3 | 0)) % 4 === 2 ? B.lume : B.gelo); continue; }
      if (teto && s < .025 && e < .93) por(x, t.y + Math.ceil(alto) - 1, z, B.pendente_c); // o que cai na luta é outro: estes ficam
      const nd = Math.hypot(u - NINHO.u, v); if (nd < NINHO.r) por(x, t.y - 1, z, nd < .8 ? B.lume : B.relva_neve); /* os galhos do ninho são desenho */ else if (e > .84 && e < .95 && s > .8 && !(tunel > 0)) por(x, t.y, z, s > .93 ? B.lume : B.gelo);
    }
    return topo;
  }
  frente({
    nome: 'chefes', tocasPerto, tocaDaRegiao, REG_T, naToca, dentroDaToca, SALAO, PILARES, NINHO, TUNEL, longeDa, doTunel, texturas: ['arenito', 'costela', 'gelo_lume'], sinosPerto,
    blocos({ bloco, blocos, B, T }) {
      blocos_ = blocos; // dois, e não mais: o mundo salvo só tem 256 números. O sino assenta em barro, e a toca se acende com lume do véu
      bloco('costela', 'Osso antigo', 'costela', { dureza: 1.8, ferr: 'pic', nivel: 1 });
      // Não quebra na sobrevivência: é por ele que o Sandworm volta.
      bloco('sino_areia', 'Sino das Dunas', 'cobre_liso', { tipo: 4, dureza: Infinity, drop: null, luz: [5, 0], caixas: [[7, 14, 7, 9, 16, 9, T.costela], [6, 12, 6, 10, 14, 10], [5, 9, 5, 11, 12, 11], [4, 5, 4, 12, 9, 12], [3, 3, 3, 13, 5, 13], [2, 2, 2, 14, 3, 14], [7, 0, 7, 9, 2, 9, T.brasa]] });
    },
    itens({ item, itens }) {
      delete itens.sino_areia; itens.costela.achado = 'costelas do sino, nas Dunas';
      item('presa_sandworm', 'Presa do Sandworm', { max: 1, ferr: 'esp', mat: 'presa', nivel: 1, vel: 9, dano: 12, dur: 1600, achado: 'Sandworm', info: 'Lâmina deixada pelo Sandworm. Corta mais que o prisma.' });
      item('manto_coruja', 'Manto do Urso-coruja', { max: 1, veste: 1, def: 6.4, dur: 2000, mat: 'coruja', achado: 'Urso-coruja', info: 'Penas que seguram a queda: nenhuma tira mais de 3 de vida' });
    },
    gerar(g) {
      let topo = 0; for (const s of sinosPerto(g, g.x0 + 8, g.z0 + 8)) if (Math.abs(s.x - g.x0 - 8) < 16 && Math.abs(s.z - g.z0 - 8) < 21) topo = Math.max(topo, erguerSino(s, g));
      for (const t of tocasPerto(g, g.x0 + 8, g.z0 + 8)) if (Math.hypot(t.x - g.x0 - 8, t.z - g.z0 - 8) < t.d + 32) topo = Math.max(topo, cavarToca(t, g));
      return topo;
    },
  });
}
