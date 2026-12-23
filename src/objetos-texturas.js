// Pinturas de bancada, processador, baú e lanterna de abobrilha. O montar cola este arquivo no trecho TEXTURAS do render.js, no lugar de //@@OBJETOS_TEXTURAS@@.
// Só usa o que há naquele trecho e o núcleo, para também rodar em Worker.
// Cada desenho cobre a face inteira da caixa: a quina clara e a borda baixa dão o chanfro de cada volume.
const quina = (u, v, l) => suave(0, l, Math.min(u, v, 1 - u, 1 - v));
// Tábuas largas de ponta a ponta, com veio comprido, para a face não picotar.
const pranchas = (a, b, sulco, s, n) => (u, v) => {
  const l = Math.min(n - 1, Math.floor(v * n)), f = v * n - l, veio = vn(u * 3 + l * 4, v * n * 6, 999, s + l), r = Math.min(suave(0, .07, f), suave(0, .07, 1 - f)), q = quina(u, v, .05);
  return { c: mescla(hex(sulco), mescla(hex(a), hex(b), veio * .7 + Nucleo.acaso(s, l, 0) * .3), (.2 + .8 * r) * (.55 + .45 * q)), h: r * .7 + q * .4 + veio * .12, e: .14 };
};
P.rubra = pranchas('#4a2229', '#7c3f40', '#22101a', 501, 2);
P.bancada_lado = pranchas('#7a3d38', '#a96250', '#3a1b20', 511, 1);
// Tampo: três pranchas, régua de cobre na beira da frente e o círculo de marcação do traçado.
P.bancada_topo = (u, v) => {
  const A = pranchas('#8e4b3f', '#bb7459', '#451f22', 521, 3)(u, v), r = Math.hypot(u - .5, v - .58), regua = v > .07 && v < .17 && u > .1 && u < .9, risco = regua && Math.abs((u * 10 + .5) % 1 - .5) < .09 && v > .12;
  if (regua) return { c: hex(risco ? '#5a3324' : '#cf8450'), h: risco ? .8 : 1.15, e: risco ? .2 : .7 };
  return Math.abs(r - .22) < .014 || r < .022 ? { c: mescla(A.c, hex('#3a1b20'), .8), h: A.h - .3, e: .08 } : A;
};
P.cobre_liso = (u, v) => { const n = vfbm(u, v, 5, 531), q = quina(u, v, .08); return { c: mescla(hex('#7a3524'), mescla(hex('#a9523a'), hex('#cc7a58'), n), .35 + .65 * q), h: q + n * .08, e: .7 }; };
P.ciano = (u, v) => { const q = quina(u, v, .16), b = suave(.5, 0, Math.hypot(u - .4, v - .62)); return { c: q < .8 ? hex('#1f5a5e') : mescla(hex('#4fcdbf'), hex('#c9fff4'), b), h: q, e: .9, l: q < .8 ? 0 : .12 + b * .25 }; };
// Pedra azulada lavrada: um bloco por face, com a beira gasta.
P.forno_lado = (u, v) => { const n = vfbm(u, v, 4, 541), q = quina(u, v, .06); return { c: mescla(hex('#272c42'), mescla(hex('#474f70'), hex('#6c769a'), n * .8 + v * .2), .25 + .75 * q), h: q + n * .25, e: .24 }; };
P.forno_fundo = (u, v) => { const k = voro(u, v, 4, 551); return { c: mescla(hex('#0d0d14'), mescla(hex('#1c1b26'), hex('#34303c'), k.id), suave(0, .2, k.borda)), h: suave(0, .2, k.borda) * .6, e: .05 }; };
P.brasa = (u, v) => { const k = voro(u, v, 5, 551), b = suave(.3, 0, k.borda) * (.45 + .55 * vfbm(u, v, 3, 553)); return { c: mescla(mescla(hex('#1d0f14'), hex('#4a1712'), k.id), hex('#ff8a2e'), b), h: suave(0, .2, k.borda) * .5, e: 0, l: .06 + b * 1.1 }; };
// Fogo no fundo da boca: línguas que sobem e escurecem.
P.forno_aceso = (u, v) => { const b = trava(1.15 - v * (1.1 + .5 * Math.abs(Math.sin(u * 9.42))) + (vfbm(u, v, 7, 555) - .5) * .8); return { c: mescla(hex('#3d0f0b'), mescla(hex('#e2561a'), hex('#ffc65a'), suave(.55, 1, b)), suave(.05, .5, b)), h: 0, e: 0, l: .1 + b * .75 }; };
// Casca: três gomos por face, com o vão escuro.
const gomo = u => Math.abs(Math.sin(u * Math.PI * 3)), casca_ = (u, v) => { const f = Math.pow(gomo(u), .6), n = vfbm(u, v, 6, 561); return { c: mescla(hex('#6e2a0c'), mescla(hex('#c25a16'), hex('#e8862a'), n * .6 + v * .4), .1 + .9 * f), h: f * .8 + n * .08, e: .22 }; };
P.abobora_lado = casca_;
P.abobora_topo = (u, v) => { const a = Math.atan2(v - .5, u - .5), r = Math.hypot(u - .5, v - .5), f = Math.pow(Math.abs(Math.cos(a * 4)), .5) * suave(0, .3, r) + .35 * suave(.3, 0, r); return r < .2 ? { c: mescla(hex('#3c6630'), hex('#6f9a48'), vfbm(u, v, 6, 563)), h: 1.1, e: .1 } : { c: mescla(hex('#6e2a0c'), hex('#dd7c24'), f), h: f * .6 + .2, e: .22 }; };
// Rosto recortado: a polpa clara aparece na borda de baixo do corte e o fogo, no fundo.
const recorte = (u, v) => {
  const x = Math.abs(u - .5), olho = v > .54 && v < .86 && Math.abs(x - .24) < .16 * (1 - (v - .54) / .32) + .015, nariz = v > .43 && v < .54 && x < .06 * (1 - (v - .43) / .11) + .01;
  const meio = .27 + x * x * .75, dente = Math.abs(((u * 6 + .5) % 1) - .5) < .22 ? .055 : 0, boca = x < .4 && v > meio - .085 + (Math.floor(u * 6 + .5) % 2 ? dente : 0) && v < meio + .085 - (Math.floor(u * 6 + .5) % 2 ? 0 : dente);
  return olho || nariz || boca;
};
P.abobora_cara = (u, v) => {
  if (!recorte(u, v)) return recorte(u, v + .02) || recorte(u + .015, v) || recorte(u - .015, v) || recorte(u, v - .02) ? { c: hex('#4f1c0a'), h: .5, e: .1 } : casca_(u, v);
  const polpa = !recorte(u, v - .035) || !recorte(u + .02, v); return polpa ? { c: hex('#ffb347'), h: .2, e: 0, l: .35 } : { c: mescla(hex('#ffb03a'), hex('#ffe27a'), suave(.45, .05, Math.hypot(u - .5, (v - .4) * .8))), h: 0, e: 0, l: 1.2 };
};
