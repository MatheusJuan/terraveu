// Cristal bruto: prismas em pé, cada um com seu tom e um corte inclinado no meio. As quinas acendem e o corpo guarda estrias verticais.
const prismaFA = (fundo, corpo, claro, s, luz) => {
  const B = [0, .22, .47, .62, .86, 1], TOM = [.3, .72, .45, .95, .55].map((v, i) => v * (.85 + .3 * Nucleo.acaso(s, i, 1))), CORTE = [0, 1, 2, 3, 4].map(i => [.2 + .6 * Nucleo.acaso(s, i, 2), i % 2 ? .9 : -.9]);
  return (u, v) => {
    let i = 0; while (i < 4 && u >= B[i + 1]) i++; const [v0, k] = CORTE[i], q0 = v - v0 - (u - B[i]) * k, q = q0 - Math.floor(q0), /* dá a volta no bloco: o tom só muda no corte, sem emenda entre um bloco e outro */ quina = suave(.02, .0, Math.min(u - B[i], B[i + 1] - u)), corte = suave(.014, .0, Math.min(q, 1 - q)), estria = vn(u * 40, v * 2, 40, s + 5), nevoa = vfbm(u, v, 3, s + 7), t = trava(TOM[i] + (.5 - q) * .4 + (estria - .5) * .22 + (nevoa - .5) * .35);
    const c = mescla(mescla(hex(fundo), hex(corpo), trava(t * 1.5)), hex(claro), trava(t * 1.6 - .95) * .8 + quina * .55 + corte * .45); return { c, h: t * .5 + quina * .25, e: .95, l: luz * (.3 + t * .7 + quina * .9 + corte * .6) };
  };
};
P.fa_cristal = prismaFA('#0a4a78', '#2fb4d8', '#d8fbff', 911, .34); P.fa_cristal_lilas = prismaFA('#33207e', '#8f6cf0', '#f0e4ff', 941, .32);
// Vidraça da aranha: borda larga acesa, um risco de brilho e um chuvisco de pontos que tinge o meio sem tapar.
P.fa_vitrea = (u, v) => { const m = Math.min(u, v, 1 - u, 1 - v), x = u * 64 | 0, y = v * 64 | 0, risco = Math.abs(u - v - .12) < .035 && u > .3 && u < .82, borda = m < .085, tinta = x % 2 === 0 && y % 2 === 0; return { c: borda ? hex('#ffffff') : risco ? hex('#f2fdff') : hex('#8fdcef'), h: borda ? 1 : 0, e: 1, l: borda ? .22 : risco ? .2 : .1, a: borda || risco || tinta ? 1 : 0 }; };
