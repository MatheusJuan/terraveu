// Pinturas dos blocos de paisagem (90-blocos.nucleo.js).
// Arenito: faixas de sedimento de larguras diferentes, onduladas, com a divisa em sombra.
P.arenito_bloco = (u, v) => { const w = v + (vfbm(u, v, 3, 1201) - .5) * .07, cortes = [0, .13, .22, .41, .5, .69, .76, .9, 1], tons = ['#d9a865', '#b97c45', '#e8c084', '#a86a3c', '#d39a5a', '#f0d29c', '#c08750', '#dcae6c'];
  const k = ((w % 1) + 1) % 1; let i = 0; while (i < 7 && k > cortes[i + 1]) i++; const d = Math.min(k - cortes[i], cortes[i + 1] - k), g = vfbm(u, v, 20, 1203), s = suave(0, .022, d);
  return { c: mescla(hex('#7d4a2c'), mescla(hex(tons[i]), hex('#8f5a34'), Math.abs(g - .5) * .7), .25 + .75 * s), h: s * .6 + g * .3 + (i % 2) * .1, e: .08 }; };
// Folhas caídas: BL_folhas do bosque rubro espalhadas sobre a terra.
let BL_s = 977; const BL_az = () => (BL_s = (BL_s * 48271) % 2147483647) / 2147483647; const BL_folhas = []; for (let i = 0; i < 150; i++) BL_folhas.push({ x: BL_az(), y: BL_az(), a: BL_az() * 6.283, t: .045 + BL_az() * .035, c: ['#c2467e', '#ea6f9c', '#93305f', '#d9584a', '#ffa0b8', '#7a2650'][BL_az() * 6 | 0] });
P.folhico = (u, v) => { let o = terra(u, v); o = { c: mescla(o.c, hex('#4a2233'), .35), h: o.h * .5, e: .04 };
  for (let i = 0; i < BL_folhas.length; i++) { const f = BL_folhas[i]; let x = u - f.x, y = v - f.y; x -= Math.round(x); y -= Math.round(y); const p = x * Math.cos(f.a) + y * Math.sin(f.a), q = -x * Math.sin(f.a) + y * Math.cos(f.a), d = Math.hypot(p / f.t, q / (f.t * .52));
    if (d < 1) { const nervo = Math.abs(q) < .004 ? .35 : 0, sombra = suave(.6, 1, d) * .45; o = { c: mescla(mescla(hex(f.c), hex('#ffd0dc'), nervo), hex('#2a1020'), sombra), h: .5 + (i / BL_folhas.length) * .4 - d * .15, e: .12 }; } } return o; };
// Ardósia: lascas deitadas e irregulares, sem fileiras de tijolo.
P.ardosia = (u, v) => { const w = vfbm(u, v, 4, 1401), g = vfbm(u, v, 16, 1405), k = voro(u + (w - .5) * .22, v * 2 + (vfbm(u, v, 3, 1407) - .5) * .5, 3, 1403), f = Math.sin((v * 7 + w * 1.4 + k.id) * 6.283) * .5 + .5, q = suave(0, .09, k.borda);
  return { c: mescla(hex('#1b2230'), mescla(mescla(mescla(hex('#37485a'), hex('#667a8a'), k.id * .65 + f * .25), hex('#8a9ca6'), suave(.8, 1, f) * .35), hex('#263142'), Math.abs(g - .5) * 1.3), .35 + .65 * q), h: q * .45 + f * .35 + g * .2, e: .3 }; };
// Obsidiana: vidro preto liso, com lascas largas e poucos reflexos violeta.
P.obsidiana = (u, v) => { const w = vfbm(u, v, 3, 1501), k = voro(u + (w - .5) * .5, v + (vfbm(u, v, 3, 1509) - .5) * .5, 2, 1503), n = vfbm(u + w * .4, v, 3, 1505), fio = suave(.05, 0, Math.abs(n - .5)) * suave(.45, .7, vfbm(u, v, 4, 1507)), brilho = suave(.6, .82, vfbm(u + v, v, 3, 1511));
  return { c: mescla(mescla(mescla(mescla(hex('#08070d'), hex('#1d1530'), k.id * .7 + n * .5), hex('#4b3478'), suave(.05, 0, k.borda) * brilho), hex('#8d6fd0'), brilho * .35), hex('#e4d8ff'), fio * .75), h: k.id * .35 + n * .5, e: 1 }; };
// Neve compactada: placas irregulares de neve dura, com rachaduras azuladas.
P.neve_dura = (u, v) => { const w = vfbm(u, v, 4, 1601), k = voro(u + (w - .5) * .25, v + (vfbm(u, v, 4, 1607) - .5) * .25, 3, 1603), n = vfbm(u, v, 7, 1609), g = vn(u * 40, v * 40, 40, 1605), q = suave(0, .07, k.borda);
  return { c: mescla(hex('#7ea9d2'), mescla(mescla(hex('#aecdea'), hex('#e4f2ff'), k.id * .5 + n * .6), hex('#ffffff'), suave(.76, .92, g)), .45 + .55 * q), h: q * .5 + n * .4 + k.id * .1, e: .55 }; };
