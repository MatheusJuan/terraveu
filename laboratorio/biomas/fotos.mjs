// Fotos de perto, no jogo e no lugar de cada uma, com a pose escolhida. Uso: node laboratorio/biomas/fotos.mjs <pasta> [criatura...]
import path from 'node:path'; import { mundo, dorme } from './cena.mjs';
const [pasta, ...so] = process.argv.slice(2);
// [distância, altura do olho, [[nome, hora, o que fazer com m; ANDA é a velocidade e OLHO, a altura do olho]]]
const CENAS = {
  ra: [2.4, .55, [['dia', .2, 'm.yaw += .45'], ['noite-canta', .72, 'm.canta = 9; m.yaw += .5; MAIS(4, o => { o.canta = 9; })'], ['dia-costas', .2, 'm.yaw += 2.6']]],
  salamandra: [2.9, .6, [['dia', .2, 'm.yaw += .75'], ['noite', .72, 'm.yaw += .9; ANDA = 1.1'], ['dia-assustada', .2, 'm.achata = 9; m.yaw += .5']]],
  eremita: [2.6, .6, [['gruta', .2, 'm.yaw += .5'], ['gruta-fechado', .2, 'm.fecha = 9; m.yaw += .55'], ['gruta-espia', .2, 'm.fecha = 9; m.espia = 9; m.yaw += .3']]],
  golem: [5.2, 1.5, [['dia', .2, 'm.yaw += .5'], ['dia-dorme', .2, 'm.dorme = true; m.yaw += .6'], ['noite-pancada', .72, 'm.golpe = "pancada"; m.golpeT = 1; m.yaw += .35'], ['noite-costas', .72, 'm.yaw += 2.7']]],
  serpente: [8, 2.3, [['dia-ronda', .2, 'MAR_(m, 1.15); m.yaw += 1.35'], ['dia-aviso', .2, 'MAR_(m, .55); m.golpe = "bote"; m.golpeT = 1; m.yaw += .5'], ['noite-aviso', .72, 'MAR_(m, .55); m.golpe = "bote"; m.golpeT = 1; m.yaw += .35']]],
  sanguessuga: [2.4, .75, [['dia-nada', .2, 'NAGUA(m, .85); m.nadando = true; m.yaw += 1; ANDA = 1.4; OLHO = 1.35'], ['dia-aviso', .2, 'NAGUA(m, .3); m.nadando = true; m.golpe = "bote"; m.golpeT = .5; m.yaw += .5'], ['noite-aviso', .72, 'NAGUA(m, .3); m.nadando = true; m.golpe = "bote"; m.golpeT = .5; m.yaw += .35']]],
  morcego: [2.3, .5, [['gruta-dorme', .2, 'm.p[1] = BI_T.teto(m.p[0], m.p[1] + 1, m.p[2]) - .52; m.dorme = true; m.yaw += .3; OLHO = -1.1'], ['gruta-voa', .2, 'm.p[1] += 1.6; m.chao = false; m.yaw += .55; ANDA = 1.5'], ['gruta-aviso', .2, 'm.p[1] += 1.6; m.chao = false; m.golpe = "rasante"; m.golpeT = .45; m.yaw += .35']]],
  peixelume: [2.6, .7, [['lago', .2, 'CARDUME(m, 9)'], ['lago-perto', .2, 'CARDUME(m, 1); j.p[1] -= .1']]],
};
const b = await mundo({ largura: 1600, altura: 900, qual: 'alta' }); try {
  await b.js(`(() => { const s = document.createElement('style'); s.textContent = 'body>*:not(#jogo){display:none!important}#jogo{filter:none!important}'; document.head.append(s); T.OP.fov = 46; })()`);
  for (const k of so.length ? so : Object.keys(CENAS)) {
    const [longe, alto, fotos] = CENAS[k];
    console.log(k, await b.js(`(async () => { const { J, Nucleo: N } = T, v = PAINEL_BI.VAI['${k}'], s = v.sala && PAINEL_BI.salao(v.sala); if ('${k}' === 'serpente') { const q = PAINEL_BI.espiral((c, x, z) => BI_T.marFundo(x, z) && BI_T.marFundo(x, z, 26)), y = N.MAR + 1.2; await FT.ir([q[0], y, q[1]]); window.LUGAR = { de: [q[0], y, q[1]], alvo: [q[0], y, q[1] - 7], yaw: 0 }; return 'mar'; } const q = s ? [s.x, s.z] : PAINEL_BI.espiral(v.f), h = s ? s.y + 2 : J.g.coluna(...q).h; await FT.ir([q[0], h + 3, q[1]]); const p = PAINEL_BI.vista(q[0], q[1], h, { ...v, longe: ${Math.max(3, Math.round(longe + .6))} }); if (!p) return 'sem lugar'; Object.assign(J.j, { p: [p.de[0] + .5, p.de[1] + .01, p.de[2] + .5], yaw: p.yaw, v: [0, 0, 0] }); window.LUGAR = p; return 'nota ' + p.nota.toFixed(1); })()`));
    for (const [nome, hora, faz] of fotos) {
      await b.js(`(async () => { const { J, R } = T, j = J.j, p = LUGAR; FT.limpa(); J.t = ${hora}; J.estado = 'menu'; J.tela = null; Object.assign(j, { p: [p.de[0] + .5, p.de[1] + .01, p.de[2] + .5], yaw: p.yaw }); let ANDA = 0, OLHO = ${alto}; const m = FT.chama('${k}', ${longe}), y0 = m.p[1]; m.chao = true; const MAIS = (n, f) => { for (let i = 0; i < n; i++) { const o = FT.chama('${k}', ${longe} + 1.2 + i * .7, (i % 2 ? 1 : -1) * (.8 + i * .5)); o.yaw += (i % 3 - 1) * .7; o.chao = true; f?.(o); } }, MAR_ = (m, q) => { m.p[1] = T.Nucleo.MAR + 1 - q; m.l = .5; }, NAGUA = (m, q) => { m.p[1] = p.alvo[1] - q; }, CARDUME = (m, n) => { J.mobs.length = 0; J.peixes.length = 0; const y = p.alvo[1], e = BI_T.lume(); m.p[1] = y - .35; for (let i = 0; i < n; i++) J.peixes.push({ p: i ? [m.p[0] + (i % 3 - 1) * .8 + Math.sin(i) * .3, y - .35 - (i % 4) * .12, m.p[2] + Math.floor(i / 3) * -.7 * Math.cos(j.yaw) + Math.cos(i * 2) * .4] : [...m.p], e, yaw: j.yaw + 1.2 + i * .35, fase: i, tam: 1.1, vira: 9 }); }; ${faz};
        const dx = m.p[0] - j.p[0], dz = m.p[2] - j.p[2]; j.p[1] = m.p[1] - 1.6 + OLHO + .25; j.pit = Math.atan2(m.p[1] + m.h * .45 - (j.p[1] + 1.6), Math.hypot(dx, dz)); for (let d = 0; d <= 1.2; d += .05) for (const l of OLHO < 0 ? [-2, -1.5, -1, -.5, 0, .5, 1, 1.5, 2] : [-.7, -.2, .3, .8]) for (const h of OLHO < 0 ? [-2, -1, 0] : [0, 1]) { const X = Math.floor(j.p[0] + dx * d - dz / ${longe} * l), Z = Math.floor(j.p[2] + dz * d + dx / ${longe} * l), Y = Math.floor(m.p[1] + .1) + h; const q = J.m.get(X, Y, Z); if (q && (OLHO < 0 || T.Nucleo.TIPOS[q] === 2) && !T.Nucleo.blocos[q].arvore) T.por(X, Y, Z, 0); } J.solto.length = 0; J.part.length = 0; J.subm = false; R.dano = 0; m.anda = ANDA;
        const s = [Math.sin(m.yaw) * ANDA / 60, Math.cos(m.yaw) * ANDA / 60]; m.p[0] += s[0] * 60; m.p[2] += s[1] * 60; for (let i = 0; i < 60; i++) { m.p[0] -= s[0]; m.p[2] -= s[1]; T.quadro(1); if (i % 12 === 0) await FT.dorme(5); } R.exp = R.expAlvo; T.quadro(2); })()`);
      await b.foto(path.join(path.resolve(pasta), `${k}-${nome}.jpg`));
    }
  }
  console.log('erros', b.erros); if (b.erros.length) process.exitCode = 1;
} finally { await b.fechar(); }
