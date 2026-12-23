// Chefes: blocos, recompensas e os lugares de cada um. O Sandworm dorme sob um sino guardado por costelas, nas Dunas.
// Nada aqui sabe da luta: o jogo só pergunta onde fica cada lugar, com as mesmas contas que o geraram.
{
  const REG = 160, vistos = new WeakMap(); // por gerador: outro mundo, ou outra lista de chunks protegidos, tem a própria função coluna
  const memo = (g, tipo, rx, rz, faz) => { let m = vistos.get(g.coluna); if (!m) vistos.set(g.coluna, m = new Map()); const k = tipo + rx + ',' + rz; if (!m.has(k)) m.set(k, faz()); return m.get(k); };
  // Um candidato por região de 160 blocos. Pede areia plana, e bastante deserto em volta para a luta caber.
  const sino = (g, rx, rz) => memo(g, 's', rx, rz, () => {
    const r = g.sorteio(g.mistura(g.seed ^ 0x6b1d, rx, rz)), D = g.BIOMA.DUNAS;
    for (let i = 0; i < 6; i++) {
      const x = rx * REG + 12 + (r() * (REG - 24) | 0), z = rz * REG + 12 + (r() * (REG - 24) | 0), { h, bio } = g.coluna(x, z);
      if (bio !== D || h < g.MAR + 4 || [[-4, -7], [4, -7], [-4, 7], [4, 7], [0, 9], [0, -6]].some(([a, b]) => { const c = g.coluna(x + a, z + b); return c.bio !== D || Math.abs(c.h - h) > 2; })) continue;
      let boa = 0; for (let k = 0; k < 24; k++) { const a = k * .7854, d = 14 + (k >> 3) * 8, c = g.coluna(Math.round(x + Math.cos(a) * d), Math.round(z + Math.sin(a) * d)); if (c.bio === D && Math.abs(c.h - h) < 7) boa++; } if (boa < 17) continue;
      if (!g.livre(x, z, 12) || g.cavado(x, h, z) || g.minasPerto(x, z).some(m => Math.abs(m.x - x) < 26 && Math.abs(m.z - z) < 26) || g.estruturasPerto(x, z).some(e => Math.abs(e.x - x) < 26 && Math.abs(e.z - z) < 26)) continue;
      return { x, z, h };
    }
    return null;
  });
  const sinosPerto = (g, x, z, raio = 1) => { const rx = Math.floor(x / REG), rz = Math.floor(z / REG), l = []; for (let a = -raio; a <= raio; a++) for (let b = -raio; b <= raio; b++) { const s = sino(g, rx + a, rz + b); if (s) l.push(s); } return l; };
  // Costelas de um verme antigo, meio enterradas, com a espinha por cima e o sino pendurado no meio. Na ponta, a boca redonda, já sem carne.
  function erguerSino({ x, z, h }, { por, B, acaso, seed }) {
    const falta = (a, b, c) => acaso(seed + 61, a, b) < c, nada = () => true;
    for (let a = -4; a <= 4; a++) for (let b = -6; b <= 9; b++) { for (let y = 1; y <= 9; y++) por(x + a, h + y, z + b, 0, nada); for (let y = -3; y <= 0; y++) por(x + a, h + y, z + b, B.areia, id => !id || id === B.espinheiro); }
    for (let b = -5; b <= 5; b++) if (!falta(x, z + b, .12) || Math.abs(b) < 2) por(x, h + 6, z + b, B.costela);
    for (const b of [-5, -3, -1, 1, 3, 5]) for (const l of [-1, 1]) {
      const quebra = Math.abs(b) > 1 && falta(x + l * 7, z + b, .3) ? 2 + (acaso(seed + 62, x + l, z + b) * 2 | 0) : 9;
      [[4, 0], [4, 1], [4, 2], [4, 3], [3, 4], [3, 5], [2, 5], [1, 6]].forEach(([a, y], i) => { if (i < quebra) por(x + l * a, h + y, z + b, B.costela); });
    }
    por(x, h + 5, z, B.corda); por(x, h + 4, z, B.corda); por(x, h + 3, z, B.corda); por(x, h + 2, z, B.sino_areia); por(x, h, z, B.arenito); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) por(x + a, h, z + b, B.arenito);
    for (let a = -4; a <= 4; a++) for (let y = 0; y <= 7; y++) { const d = Math.hypot(a, y - 3); if (d > 3.3 && d < 4.4) por(x + a, h + y, z + 8, B.arenito); else if (d > 2.4 && d <= 3.3 && (a + y) % 2 && y) por(x + a, h + y, z + 8, B.costela); }
    return h + 7;
  }
  frente({
    nome: 'chefes', texturas: ['arenito', 'costela'], sinosPerto,
    blocos({ bloco, blocos, B, T }) {
      bloco('arenito', 'Arenito', 'arenito', { dureza: 1.6, ferr: 'pic', nivel: 1 });
      bloco('costela', 'Osso antigo', 'costela', { dureza: 1.8, ferr: 'pic', nivel: 1 });
      // Não quebra na sobrevivência: é por ele que o Sandworm volta.
      bloco('sino_areia', 'Sino das Dunas', 'cobre_liso', { tipo: 4, dureza: Infinity, drop: null, luz: [5, 0], caixas: [[7, 14, 7, 9, 16, 9, T.costela], [5, 12, 5, 11, 14, 11], [4, 6, 4, 12, 12, 12], [3, 3, 3, 13, 6, 13], [2, 1, 2, 14, 3, 14], [7, 0, 7, 9, 1, 9, T.brasa]] });
    },
    itens({ item, itens }) {
      delete itens.sino_areia; for (const k of ['arenito', 'costela']) itens[k].achado = true; // achado: não vem de receita
      item('presa_sandworm', 'Presa do Sandworm', { max: 1, ferr: 'esp', mat: 'presa', nivel: 1, vel: 9, dano: 12, dur: 1600, achado: true, info: 'Lâmina deixada pelo Sandworm. Corta mais que o prisma.' });
    },
    gerar(g) {
      let topo = 0; for (const s of sinosPerto(g, g.x0 + 8, g.z0 + 8)) if (Math.abs(s.x - g.x0 - 8) < 14 && Math.abs(s.z - g.z0 - 8) < 19) topo = Math.max(topo, erguerSino(s, g));
      return topo;
    },
  });
}
