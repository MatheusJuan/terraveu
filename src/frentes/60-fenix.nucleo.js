// Fênix de Obsidiana: a cratera onde ela dorme e a recompensa. Uma cratera em cada três tem uma.
// Nada aqui sabe da luta: o jogo pergunta onde fica cada lugar, com as mesmas contas que o geraram. Nenhum bloco novo.
{
  // Alturas a partir do piso do anel (o bloco de cima fica em MAR + PISO). O cume é rebaixado: lá em cima o cone é estreito e íngreme demais para lutar ou subir a pé.
  const PISO = 26, TERCO = Math.PI * 2 / 3, FOLGA = 54, CELA = 480; // CELA: a mesma grade em que o núcleo sorteia os vulcões
  const RAIO = { ninho: 2.6, ponta: 4.4, lago: 8.6, beira: 10.2, anel: 19, borda: 22.4, rampa: 47 };
  // Ângulos a partir do giro da cratera: línguas de pedra com um pilar atrás, pousos entre elas e a rampa, que sobe do lado oposto ao rio de lava.
  const LINGUAS = [0, TERCO, 2 * TERCO], POUSOS = LINGUAS.map(a => a + TERCO / 2), RAMPA = TERCO / 4, POUSO = { r: 14.6, alto: 3.3, degrau: 4.7 }, PILAR = { r: 16.4, raio: 1.4 }, CHIFRE = 17;
  const vistos = new WeakMap(), memo = (g, k, faz) => { let m = vistos.get(g.coluna); if (!m) vistos.set(g.coluna, m = new Map()); if (!m.has(k)) m.set(k, faz()); return m.get(k); };
  const em = (l, a, r) => // coluna de bloco; no mundo, o meio dela fica meio bloco adiante
     [l.x + Math.cos(l.giro + a) * r, l.z + Math.sin(l.giro + a) * r];
  // tem: há uma Fênix aqui. anel: a arena foi gerada; onde já havia obra o terreno fica como está, e a luta usa o que houver.
  const cratera = (g, x, z) => memo(g, x + ',' + z, () => {
    const l = { x, z, k: x + ',' + z, y: g.MAR + PISO + 1, giro: 1.9 + Math.PI + (g.acaso(g.seed + 0x3f2, x, z) - .5) * 1.6 - RAMPA };
    // A mina fica bem mais fundo: só o poço dela, na superfície, atrapalha, e só dentro da cratera ou no caminho da rampa.
    const bate = q => { const { u, v } = naRampa(l, q.x, q.z); return Math.hypot(q.x - x, q.z - z) < RAIO.borda + 8 || u > 0 && u < FOLGA + 6 && Math.abs(v) < 11; };
    l.tem = g.acaso(g.seed + 0x3f1, x, z) < 1 / 3 && !g.minasPerto(x, z).some(bate) && !g.estruturasPerto(x, z).some(bate); l.anel = l.tem && g.livre(x, z, FOLGA);
    l.pousos = POUSOS.map(a => { const [px, pz] = em(l, a, POUSO.r); return { x: Math.round(px) + .5, z: Math.round(pz) + .5, a: l.giro + a }; }); return l;
  });
  const crateraEm = (g, x, z) => { const c = g.coluna(Math.floor(x), Math.floor(z)); return c.centro && c.bio === g.BIOMA.VULCAO ? cratera(g, ...c.centro) : null; };
  // Vulcões em volta, sem percorrer o mapa: nove sondas por célula bastam para esbarrar em qualquer um.
  const craterasPerto = (g, x, z, raio = 1) => { const I = Math.floor(x / CELA), J = Math.floor(z / CELA), l = []; for (let i = I - raio; i <= I + raio; i++) for (let j = J - raio; j <= J + raio; j++) { const c = memo(g, 'c' + i + ',' + j, () => { for (let k = 0; k < 9; k++) { const c = crateraEm(g, i * CELA + 146 + (k % 3) * 100, j * CELA + 146 + (k / 3 | 0) * 100); if (c) return c; } return null; }); if (c) l.push(c); } return l; };
  // u: para fora, na direção da rampa. v: para o lado dela.
  const naRampa = (l, x, z) => { const a = l.giro + RAMPA, X = x - l.x, Z = z - l.z; return { u: X * Math.cos(a) + Z * Math.sin(a), v: Z * Math.cos(a) - X * Math.sin(a) }; };
  const descida = u => Math.max(0, Math.floor((u - RAIO.anel - .5) * .8));
  const dentroDaCratera = (l, x, y, z) => { const r = Math.hypot(x - l.x, z - l.z), { u, v } = naRampa(l, x, z); return r < RAIO.borda + 1.5 && y > l.y - 9 && y < l.y + CHIFRE + 4 || u > 0 && r < RAIO.rampa + 1 && Math.abs(v) < 4.5 && Math.abs(y - l.y + descida(u)) < 6; };
  // Três garras de basalto na borda, ao lado dos pousos: a coroa que se vê de longe. Atrás do pouso fica livre, para a cauda dela. Bolas em fila, da base à ponta, torcendo todas para o mesmo lado.
  const chifres = l => memo({ coluna: l }, 'chifres', () => POUSOS.flatMap(a => Array.from({ length: 27 }, (_, i) => { const k = i / 26, [x, z] = em(l, a + .4 + .26 * k * k, 20.9 + 2.5 * Math.sin(k * 2.7) - k * k * 1.2); return { x: x + .5, z: z + .5, y: l.y - 3 + k * (CHIFRE + 2), r: 2.6 * (1 - k) ** .75 + .5 }; })));

  // De longe, o cume rebaixado: lago, anel e borda. As garras são finas demais para a malha de 8 blocos; quem as desenha é FX_desenhaGarras.
  const deLonge = (c, x, z, g) => {
    if (!(c.vul < .4)) return; const l = cratera(g, ...c.centro), r = Math.hypot(x - l.x, z - l.z), P_ = l.y - 1; if (!l.anel || r >= RAIO.borda) return;
    return r < RAIO.lago ? { ...c, h: P_ - 1, brasa: true } : { ...c, h: r < RAIO.anel ? P_ : Math.max(Math.min(c.h, P_ + 6), P_ + 3), brasa: false };
  };
  function abrirCratera(l, { x0, z0, por, coluna, ruido, acaso, seed, B, MAR }) {
    const P_ = l.y - 1; let topo = 0;
    for (let z = z0; z < z0 + 16; z++) for (let x = x0; x < x0 + 16; x++) {
      const X = x - l.x, Z = z - l.z, r = Math.hypot(X, Z); if (r > RAIO.rampa) continue; const { h } = coluna(x, z), { u, v } = naRampa(l, x, z), n = ruido.n2(x / 5 + 31, z / 5 - 17), rampa = u > RAIO.beira && Math.abs(v) < 2.7, fora = r >= RAIO.borda + n * .8;
      const a = Math.atan2(Z, X) - l.giro, perto = (b, R_) => Math.hypot(r * Math.cos(a - b) - R_, r * Math.sin(a - b)), chao = ruido.n2(x / 6 - 70, z / 6 + 9) > .12 ? B.cinza : B.escoria;
      if (fora) { // encosta: só a rampa mexe, com um marco de pedra de cada lado a cada seis passos
        const y = P_ - descida(u); if (u < 0 || Math.abs(v) > 3.7 || u > 38 && y <= h && Math.abs(v) > 2.7) continue;
        if (Math.abs(v) >= 2.7) { if (Math.round(u) % 6 === 0 && u < 45) for (let q = Math.min(h, y); q <= y + 2; q++) por(x, q, z, B.basalto); continue; }
        for (let q = y + 1; q <= h + 1; q++) por(x, q, z, 0); for (let q = Math.min(h, y) - 3; q <= y; q++) por(x, q, z, q === y ? B.basalto : B.escoria); continue;
      }
      let y = P_, id = chao; const lago = r < RAIO.lago + n * .7;
      if (lago && r > RAIO.ninho && !LINGUAS.some(b => { const f = r * Math.cos(a - b), l_ = Math.abs(r * Math.sin(a - b)); return f > RAIO.ponta && l_ < 1.6 + f * .07; })) { // magma até um bloco abaixo do piso
        for (let q = P_ - 6; q <= Math.max(h, MAR + 38); q++) por(x, q, z, q < P_ - 4 ? B.escoria : q < P_ ? B.magma : 0); continue;
      }
      if (lago || r < RAIO.beira) id = B.basalto; if (r < RAIO.beira + n * .3) y = P_ - 1; // línguas, ninho e beira ficam na altura do magma: quem cai nele sai por qualquer lado
      if (r >= RAIO.beira) for (const b of POUSOS) { const d = perto(b, POUSO.r); if (d < POUSO.degrau) { id = B.basalto; y = P_ + (d < POUSO.alto ? 2 : 1); } }
      if (LINGUAS.some(b => perto(b, PILAR.r) < PILAR.raio)) { id = B.basalto; y = P_ + 3 + (acaso(seed + 0x3f4, x, z) * 2.4 | 0); }
      if (r >= RAIO.anel + n * .5 && !rampa) { id = B.escoria; y = Math.max(Math.min(h, P_ + 6), P_ + 2 + Math.round((ruido.n2(x / 3.1, z / 3.1 + 40) + .6) * 2.4)); } else if (rampa && r >= RAIO.anel - 1) { id = B.basalto; y = P_ - descida(u); }
      for (let q = y + 1; q <= Math.max(h, MAR + 38); q++) por(x, q, z, 0); for (let q = Math.min(h, P_ - 6); q <= y; q++) por(x, q, z, q >= y - 1 ? id : B.escoria); topo = Math.max(topo, y);
    }
    for (const c of chifres(l)) for (let x = Math.max(x0, Math.floor(c.x - c.r)); x <= Math.min(x0 + 15, c.x + c.r); x++) for (let z = Math.max(z0, Math.floor(c.z - c.r)); z <= Math.min(z0 + 15, c.z + c.r); z++) for (let y = Math.floor(c.y - c.r); y <= c.y + c.r; y++) if (Math.hypot(x + .5 - c.x, y + .5 - c.y, z + .5 - c.z) <= c.r && Math.hypot(x - l.x, z - l.z) > RAIO.anel) { por(x, y, z, B.basalto); topo = Math.max(topo, y); }
    return topo;
  }

  frente({
    nome: 'fenix', texturas: ['fx_obsidiana', 'fx_brasa'], cratera, crateraEm, craterasPerto, naRampa, dentroDaCratera, chifres, em, RAIO, LINGUAS, POUSOS, POUSO, PILAR, RAMPA, CHIFRE,
    itens({ item }) {
      item('pluma_fenix', 'Pluma da Fênix', { max: 1, achado: 'Fênix de Obsidiana', info: 'Use com o botão direito: 45 s sem queimar, nem no magma, e caindo devagar' });
    },
    relevo: deLonge,
    gerar(g) { const l = crateraEm(g, g.x0 + 8, g.z0 + 8); return l?.anel && Math.hypot(l.x - g.x0 - 8, l.z - g.z0 - 8) < RAIO.rampa + 12 ? abrirCratera(l, g) : 0; },
  });
}
