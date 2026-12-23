// Fotos reais no jogo, cada criatura no bioma dela. Uso: node laboratorio/fauna/fotos.mjs <pasta> <criatura>...
import path from 'node:path'; import { mundo } from './mundo.mjs';
const [pasta, ...pedidas] = process.argv.slice(2);
// [bioma, distância da câmera, altura do olho, lista de [nome, hora, o que fazer com a criatura m]]
const CENAS = {
  fujao: [1, 3.4, .75, [['dia-disfarce', .2, 'm.solta = false; m.oculto = true; m.tipo = "cogu_amargo"; J.mobs.push(...[[-1.2, -1.1], [1.4, -.6]].map(([a, c]) => Object.assign({ ...m }, { p: [m.p[0] + a, FT.chao(m.p[0] + a, m.p[2] + c, m.p[1] + 3), m.p[2] + c], tipo: "cogu_amargo" })))'], ['dia-susto', .2, 'm.solta = true; m.tipo = "cogu_amargo"; m.susto = 1; m.brota = true'], ['dia-fuga', .2, 'm.solta = true; m.tipo = "cogu_amargo"; m.anda = 4.4; m.yaw += 1.2; ANDA = 4.4']]],
  raposa: [2, 4, .8, [['dia', .2, 'm.senta = true; m.curiosa = 3'], ['dia-andando', .13, 'm.yaw += 1.25; ANDA = 1.4'], ['noite', .7, 'm.senta = true; m.curiosa = 3; m.yaw += .5']]],
  tatu: [4, 3.2, .7, [['dia', .2, 'm.yaw += .75'], ['dia-bola', .2, 'm.bola = 9; m.yaw += 1; ANDA = 3'], ['noite', .7, 'm.yaw += .8; ANDA = 1']]],
  cabra: [4, 5, 1.1, [['dia', .2, 'm.yaw += .8'], ['dia-cabecada', .2, 'm.golpe = "cabecada"; m.golpeT = .45; m.yaw += 1.25'], ['noite', .7, 'm.yaw += .9']]],
  caranguejo: [5, 3, .7, [['dia', .2, 'm.yaw += .3'], ['dia-ameaca', .2, 'm.ameaca = 9; m.yaw += .35'], ['noite', .7, 'm.ameaca = 9']]],
  coruja: [3, 3.2, .85, [['dia', .2, 'm.sono = false; m.alerta = 1; m.yaw += .35'], ['noite', .7, 'm.alerta = 1; m.olhar = 2.4; m.yaw += 2.6'], ['noite-voo', .7, 'm.voando = true; m.p[1] += 1.5; m.chao = false; m.yaw += .7; ANDA = 4']]],
  escorpiao: [2, 6.2, 1.5, [['dia', .2, 'm.raiva = 1; m.yaw += .6'], ['dia-ferroada', .2, 'm.raiva = 1; m.golpe = "ferrao"; m.golpeT = .8; m.yaw += .55'], ['noite', .7, 'm.raiva = 1; m.golpe = "garra"; m.golpeT = .42; m.yaw += .45']]],
  lobo: [3, 6, 1.2, [['dia', .2, 'm.raiva = 0; m.yaw += .8'], ['noite-uivo', .7, 'm.uiva = 9; m.yaw += .9; BANDO()'], ['noite-cerco', .7, 'm.raiva = 9; m.golpe = "bote"; m.golpeT = .5; m.yaw += .25; BANDO()']]],
  cipo: [1, 6, 1.35, [['dia-camuflado', .2, 'm.desperto = 0'], ['dia-desperto', .2, 'm.desperto = 1'], ['dia-chicote', .2, 'm.desperto = 1; m.golpe = "chicote"; m.golpeT = .55; m.longe = 3'], ['noite', .7, 'm.desperto = 1']]],
  aranha: ['gruta', 5.4, 1.2, [['gruta', .2, 'm.raiva = 1; m.yaw += .6'], ['gruta-salto', .2, 'm.golpe = "salto"; m.golpeT = .6; m.yaw += .35']]],
  mariposa: ['gruta', 2.6, .5, [['gruta', .2, 'm.p[1] += .9; m.chao = false; m.yaw += .9; ANDA = .6'], ['gruta-pousada', .2, 'm.pousada = 9; m.yaw += .8']]],
  caverna: ['gruta', 0, 0, [['gruta-geral', .2, 'j.yaw += .12'], ['gruta-outra', .2, 'j.yaw += .75; j.pit = .12']]],
};
const b = await mundo({ porta: +process.env.PORTA || 9601, L: 1600, A: 900, dif: 0 }); let atual = null;
try {
  await b.js(`(() => { const s = document.createElement('style'); s.textContent = 'body>*:not(#jogo){display:none!important}#jogo{filter:none!important}'; document.head.append(s); T.OP.fov = 46; T.J.dif = 0; })()`);
  for (const k of pedidas.length ? pedidas : Object.keys(CENAS)) {
    const [bio, longe, alto, fotos] = CENAS[k];
    if (bio !== atual || bio === 'gruta') { const r = bio === 'gruta' ? await b.js(`FT.sitioGruta(${process.env.SALAO || 0}, ${k === 'caverna' ? '30, .8' : '9, .5'})`) : await b.js(`FT.sitio(${bio}, ${longe})`); console.log(k, 'sítio', r); atual = bio; }
    for (const [nome, hora, faz] of fotos) {
      await b.js(`(async () => { const { J, R } = T, j = J.j; FT.limpa(); J.t = ${hora}; J.estado = 'menu'; J.tela = null; // no estado de menu o jogo não simula nem desenha a mão
        J.clima.i = 0; J.clima.alvo = 0; const y0 = FT.chao(j.p[0], j.p[2], Math.floor(j.p[1]) + 3); j.p[1] = y0 + .01; let ANDA = 0; const m = ${k === 'caverna' ? 'null' : `FT.chama('${k}', ${longe})`};
        if (m) { const BANDO = () => { for (const [a, d, g] of [[-2.2, 1.6, .5], [2, 1.2, -.4], [2.6, 3.4, -.5]]) { const s = Math.sin(j.yaw), c = Math.cos(j.yaw), x = j.p[0] - s * (${longe} + d) + c * a, z = j.p[2] - c * (${longe} + d) - s * a, q = FT.chao(x, z, y0 + 6); if (Math.abs(q - m.p[1]) > .6) continue; const o = T.criarMob('lobo', [x, q + .02, z]); Object.assign(o, { yaw: m.yaw + g, chao: true, raiva: 9, anda: 2.4 }); } }; ${faz}; const dx = m.p[0] - j.p[0], dz = m.p[2] - j.p[2]; j.p[1] = m.p[1] - 1.6 + ${alto} + .35; j.pit = Math.atan2(m.p[1] + m.h * .5 - (j.p[1] + 1.6), Math.hypot(dx, dz)); for (let d = 0; d <= 1.25; d += .04) for (const l of [-.9, -.3, .3, .9]) for (const h of [0, 1]) { const X = Math.floor(j.p[0] + dx * d - dz / ${longe} * l), Z = Math.floor(j.p[2] + dz * d + dx / ${longe} * l), Y = Math.floor(m.p[1] + .1) + h; if (T.Nucleo.TIPOS[J.m.get(X, Y, Z)] === 2) T.por(X, Y, Z, 0); } J.solto.length = 0; J.part.length = 0; m.anda = ANDA; for (let i = 0; i < 50; i++) { const s = ANDA / 60 * (i % 2 ? 1 : 1); if (ANDA) { m.p[0] -= Math.sin(m.yaw) * s; m.p[2] -= Math.cos(m.yaw) * s; if (i === 49) { m.p[0] += Math.sin(m.yaw) * s * 50; m.p[2] += Math.cos(m.yaw) * s * 50; } } T.quadro(1); if (i % 12 === 0) await FT.dorme(5); } T.quadro(1); } else { const y = j.yaw; j.pit = .06; ${faz}; for (let i = 0; i < 40; i++) T.quadro(1); }
        R.exp = R.expAlvo; T.quadro(2); })()`);
      await b.foto(path.join(path.resolve(pasta), `${k}-${nome}.jpg`));
    }
  }
  console.log('erros', b.erros);
} finally { await b.fechar(); }
