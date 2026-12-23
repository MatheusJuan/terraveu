/* ====================== GENTE ESCULPIDA ====================== */
// Gente é chibi: cabeça grande, corpo compacto, braços e pernas curtos, rosto simples, blocos limpos e poucas cores.
// O viajante e os mercadores dividem o mesmo corpo. desenharPessoa recebe um estado simples e nunca lê o jogador
// local: serve igual para quem joga aqui e, um dia, para quem vier de outra máquina.

/* ---------- blocos de quina macia ---------- */
const lisa = (c, o = {}) => materia(c, null, { varia: .02, topo: .05, chapa: true, ...o });
const anel = (x, y, z, w, d, r) => { const a = w / 2, b = d / 2, q = r * .29; return [[-a, -b + r], [-a, b - r], [-a + q, b - q], [-a + r, b], [a - r, b], [a - q, b - q], [a, b - r], [a, -b + r], [a - q, -b + q], [a - r, -b], [-a + r, -b], [-a + q, -b + q]].map(([u, v]) => [x + u, y, z + v]); };
// Bloco com dois chanfros em cada quina: lê como o boneco original, mas com aresta nítida. topo e fundo afinam as pontas.
function cubo(x, y, z, w, h, d, mat, { r = Math.min(w, h, d) * .24, topo = 1, fundo = 1 } = {}) {
  const em = (t, i) => { const e = mistura(fundo, topo, t), W = w * e - i * 2, D = d * e - i * 2; return anel(x, y - h / 2 + h * t, z, W, D, Math.min(r, W * .45, D * .45)); }, a = r / h;
  return tubo([em(0, r), em(a * .29, r * .29), em(a, 0), em(1 - a, 0), em(1 - a * .29, r * .29), em(1, r)], mat);
}
// Pele sem luz própria, para não acender no escuro; um tom mais clara, porque o rosto é reto e pega menos sol.
const peleDe = c => { const m = lisa(c); return { ...m, cor: m.cor.map(v => v * 1.16) }; };
const PRETO = lisa('#1b1626', { topo: 0 }), OLHAR = [-1, 1].flatMap(s => [...cubo(s * .103, 0, -.2, .078, .104, .04, PRETO, { r: .02 }), ...cubo(s * .103 + .014, .024, -.219, .024, .028, .012, LUZ_OLHO, { r: .004 })]);
// Mão direita, pendendo em -y: palma para dentro (-x), polegar na frente (-z). O cabo atravessa o punho no eixo z.
const PALMA = [0, -.075, 0];
// Punho: dorso, três dedos dobrados (nós na ponta, pontas voltando para a palma) e o polegar por cima deles.
const maoFechada = pele => [...cubo(.008, -.055, 0, .138, .12, .16, pele, { r: .036 }), ...[-.052, 0, .052].flatMap(z => cubo(-.012, -.108, z, .134, .078, .05, pele, { r: .019 })), ...cubo(-.052, -.058, -.079, .058, .1, .046, pele, { r: .018 })];
const maoAberta = pele => [...cubo(0, -.045, 0, .12, .11, .165, pele, { r: .034 }), ...[-.054, 0, .054].flatMap(z => cubo(-.004, -.115, z, .092, .095, .05, pele, { r: .018 })), ...cubo(-.03, -.052, -.096, .066, .1, .052, pele, { r: .02 })];
// Corpo que todos dividem. c: cores por parte; cada um acrescenta só o que o distingue.
const cabeca = pele => [...cubo(0, .215, 0, .48, .435, .43, pele, { r: .085, fundo: .93 }), ...cubo(0, .15, -.218, .082, .072, .06, { ...pele, cor: pele.cor.map(v => v * .84) }, { r: .024 })];
const bracoDe = (manga, ombro, faixa) => [...cubo(0, -.005, 0, .215, .2, .225, ombro, { r: .06 }), ...cubo(0, -.13, 0, .172, .16, .19, manga, { r: .036 }), ...(faixa ? cubo(0, -.1, 0, .196, .05, .214, faixa, { r: .016 }) : [])];
const anteDe = (manga, punho) => [...cubo(0, -.085, 0, .17, .19, .185, manga, { r: .036 }), ...(punho ? cubo(0, -.17, 0, .19, .058, .204, punho, { r: .018 }) : [])];

/* ---------- aparência do viajante ---------- */
// Contrato com o menu: só texto, cabe no perfil salvo. claro, cinza, escuro, acento e luz são a roupa. A armadura não entra aqui.
const APARENCIA = { pele: '#d99a72', cabelo: '#4a2f22', corte: 'curto', claro: '#dfe4f0', cinza: '#8c93ab', escuro: '#3a3552', acento: '#ffb648', luz: '#8ff0ff' };
const CORTES = { curto: 'Curto', raspado: 'Raspado', coque: 'Coque', chanel: 'Chanel', longo: 'Longo', crespo: 'Crespo', moicano: 'Moicano' };
// Conjuntos prontos, para o menu e para testes.
const SKINS = [
  { n: 'Cápsula 07', ...APARENCIA },
  { n: 'Campina', pele: '#8a5a3e', cabelo: '#221a22', corte: 'coque', claro: '#ece4cf', cinza: '#7fae93', escuro: '#2f5246', acento: '#ff7a5c', luz: '#b8ffd0' },
  { n: 'Geada', pele: '#f0c4a4', cabelo: '#e0bb6c', corte: 'longo', claro: '#cfe2f2', cinza: '#6f90b8', escuro: '#2a3b5e', acento: '#5fd0e8', luz: '#eaffff' },
  { n: 'Fundo da mina', pele: '#c08258', cabelo: '#8a3f24', corte: 'raspado', claro: '#c9b79c', cinza: '#7a6a5a', escuro: '#3d3026', acento: '#ffcf3f', luz: '#ffd98a' },
];
// Única porta de entrada do que vem do perfil: devolve sempre um objeto novo e completo, e nunca lança erro.
function aparenciaValida(dados) {
  const d = dados && typeof dados === 'object' ? dados : {}, r = {};
  for (const k in APARENCIA) { const v = d[k]; r[k] = typeof v === 'string' && (k === 'corte' ? Object.hasOwn(CORTES, v) : /^#[0-9a-f]{6}$/i.test(v)) ? v : APARENCIA[k]; }
  return r;
}
// Cabelo em poucos blocos grandes. cima some embaixo do elmo; baixo é o que continua aparecendo por fora dele.
const topoCabelo = c => [...cubo(0, .425, .012, .53, .17, .49, c, { r: .062, topo: .92 })];
const CABELOS = {
  curto: c => ({ cima: [...topoCabelo(c), ...cubo(0, .285, .178, .49, .32, .15, c, { r: .05 }), ...dois(cubo(.228, .3, .062, .09, .25, .28, c, { r: .034 })), ...move3(cubo(0, 0, 0, .27, .125, .1, c, { r: .034 }), -.085, .375, -.2, 0, 0, .12), ...move3(cubo(0, 0, 0, .21, .1, .1, c, { r: .034 }), .125, .395, -.2, 0, 0, -.16)] }),
  raspado: c => ({ cima: [...cubo(0, .4, .014, .505, .13, .455, c, { r: .055, topo: .94 }), ...cubo(0, .3, .182, .47, .23, .09, c, { r: .036 })] }),
  coque: c => ({ cima: [...CABELOS.raspado(c).cima, ...cubo(0, .505, .13, .22, .2, .22, c, { r: .066 }), ...cubo(-.03, .388, -.198, .36, .085, .08, c, { r: .03 })] }),
  chanel: c => ({ cima: [...topoCabelo(c), ...cubo(0, .24, .185, .51, .38, .14, c, { r: .046 }), ...dois(cubo(.236, .225, .045, .085, .36, .3, c, { r: .034 })), ...cubo(0, .372, -.198, .47, .115, .09, c, { r: .034 })], baixo: [...cubo(0, .078, .185, .5, .075, .13, c, { r: .03 }), ...dois(cubo(.236, .085, .045, .08, .07, .28, c, { r: .028 }))] }),
  longo: c => ({ cima: [...topoCabelo(c), ...cubo(0, .24, .19, .51, .38, .15, c, { r: .05 }), ...dois(cubo(.235, .24, .05, .085, .36, .29, c, { r: .034 })), ...cubo(0, .372, -.196, .47, .11, .09, c, { r: .034 })], baixo: [...cubo(0, .062, .19, .5, .115, .13, c, { r: .044, fundo: .92 }), ...dois(cubo(.238, .065, .04, .08, .1, .28, c, { r: .032, fundo: .92 }))] }),
  crespo: c => ({ cima: [...cubo(0, .45, .02, .6, .27, .56, c, { r: .1 }), ...cubo(0, .27, .19, .56, .3, .19, c, { r: .08 }), ...dois(cubo(.25, .28, .06, .12, .27, .32, c, { r: .05 })), ...[-.16, 0, .16].flatMap((x, i) => cubo(x, .4 + (i % 2) * .02, -.225, .15, .12, .09, c, { r: .04 }))] }),
  moicano: c => ({ cima: [...[[-.17, .455, .17], [-.03, .5, .22], [.11, .485, .2], [.215, .37, .3], [.225, .2, .16]].flatMap(([z, y, h]) => cubo(0, y, z, .13, h, .15, c, { r: .034, topo: .8 }))] }),
};
const VIAJANTE = skin => {
  const m = (k, o) => lisa(skin[k], o), PELE_ = peleDe(skin.pele), CLARO = m('claro'), CINZA = m('cinza'), ESCURO_ = m('escuro'), ACENTO = m('acento'), LUZ = m('luz', { luz: .5, varia: 0 }), LUZ_B = m('acento', { luz: .5, varia: 0 }), braco = bracoDe(CLARO, CINZA, ACENTO), ante = anteDe(CLARO, CINZA), cabelo = CABELOS[skin.corte](m('cabelo'));
  return {
    quadril: cubo(0, .015, 0, .47, .16, .325, ESCURO_, { r: .048 }),
    tronco: [...cubo(0, .125, 0, .45, .27, .315, CLARO, { r: .06 }), ...cubo(0, .315, 0, .53, .36, .355, CLARO, { r: .085 }), ...cubo(0, .488, 0, .4, .085, .365, CINZA, { r: .034 }), ...cubo(0, .545, -.01, .2, .1, .2, PELE_, { r: .04 }),
      // Painel do peito com as duas luzes do traje; mochila com dois propulsores.
      ...cubo(0, .315, -.176, .27, .18, .05, ESCURO_, { r: .02 }), ...cubo(.062, .32, -.202, .06, .06, .02, LUZ_B, { r: .008 }), ...cubo(-.062, .32, -.202, .06, .06, .02, LUZ, { r: .008 }), ...cubo(0, .29, .228, .41, .42, .17, CINZA, { r: .05 }), ...dois([...cubo(.11, .3, .335, .165, .42, .16, CLARO, { r: .055 }), ...cubo(.11, .075, .335, .11, .07, .11, ESCURO_, { r: .02, fundo: 1.25, topo: .8 })]), ...cubo(0, .165, .34, .42, .06, .185, ACENTO, { r: .02 })],
    cabeca: cabeca(PELE_), cabelo: cabelo.cima, cabeloBaixo: cabelo.baixo || [], olhos: OLHAR,
    bracoD: braco, bracoE: braco, anteD: [...ante, ...cubo(0, -.08, -.098, .1, .115, .026, ESCURO_, { r: .01 }), ...cubo(0, -.08, -.113, .066, .078, .01, LUZ, { r: .003 })], anteE: ante,
    maoD: maoFechada(PELE_), maoE: espelha(maoFechada(PELE_)), abertaD: maoAberta(PELE_), abertaE: espelha(maoAberta(PELE_)),
    coxa: cubo(0, -.115, 0, .215, .3, .245, CLARO, { r: .05 }), canela: [...cubo(0, -.13, 0, .2, .25, .23, CLARO, { r: .044 }), ...cubo(0, -.012, 0, .216, .085, .25, CINZA, { r: .03 })], bota: cubo(0, -.015, -.035, .235, .17, .335, ESCURO_, { r: .05, topo: .94 }),
  };
};
const JUNTAS_GENTE = { quadril: 'quadril', tronco: 'tronco', cabeca: 'cabeca', cabelo: 'cabelo', cabeloBaixo: 'cabeloBaixo', olhos: 'olhos', bracoD: 'bracoD', bracoE: 'bracoE', anteD: 'anteD', anteE: 'anteE', maoD: 'maoD', maoE: 'maoE', abertaD: 'abertaD', abertaE: 'abertaE', coxaD: 'coxa', coxaE: 'coxa', canelaD: 'canela', canelaE: 'canela', botaD: 'bota', botaE: 'bota' };
const vestidos = new WeakMap(); // o corpo de cada pessoa. Mudar a aparência repinta o mesmo corpo; só o cabelo troca de forma
const chaveAparencia = a => { let s = ''; for (const k in APARENCIA) s += a[k]; return s; };
function vestir(a, m) {
  const chave = chaveAparencia(a); let F = vestidos.get(m);
  if (!F) { vestidos.set(m, F = prepararModelo({ malhas: () => VIAJANTE(a), juntas: JUNTAS_GENTE, max: 1 })); F.chave = chave; }
  else if (F.chave !== chave) { F.chave = chave; for (const [k, tris] of Object.entries(VIAJANTE(a))) refazerParte(F.partes[k], tris); }
  return F;
}
// Quem saiu do mundo ou da tela devolve a memória do corpo.
function soltarPessoa(m) { const F = vestidos.get(m); if (!F) return; Object.values(F.partes).forEach(soltarParte); vestidos.delete(m); visual.delete(m); }

/* ---------- movimento ---------- */
// Três tempos de um golpe: arma, desce com força, volta. p de 0 a 1.
const tresTempos = (p, a, b) => p <= 0 || p >= 1 ? 0 : p < .25 ? a * suave(0, .25, p) : p < .55 ? mistura(a, b, ((p - .25) / .3) ** 1.6) : b * (1 - suave(.55, 1, p));
const PENDURA = k => seguraDe(k).j === 'alca', COM_CABO = k => k !== 'multi' && /punho|frente|bico/.test(seguraDe(k).j), DE_FRENTE = k => /frente|bico/.test(seguraDe(k).j);
// Transições de cada pessoa: giro do corpo, passo e misturas de pose. Nada disto vai para o salvamento.
function estadoPessoa(m, dt) {
  let e = visual.get(m); if (!e) visual.set(m, e = { p: [...m.p], giro: m.yaw, v: 0, ux: 0, uz: -1, fase: 0, passada: 0, ag: 0, ar: 0, ch: 0, ba: 0, co: 0, mi: 0, na: 0, po: 0, jt: 0, bolso: 0, s: m.semente || 0 });
  const k = v => 1 - Math.exp(-Math.max(0, dt) * v), rumo = (n, alvo, vel) => e[n] += (alvo - e[n]) * k(vel), dx = m.p[0] - e.p[0], dz = m.p[2] - e.p[2], d = Math.hypot(dx, dz), v = Math.hypot(m.v[0], m.v[2]), anda = v > .5; e.p[0] = m.p[0]; e.p[2] = m.p[2];
  // O corpo se vira aos poucos para onde anda; parado, só quando a cabeça já não alcança.
  let rel = anda ? voltas(Math.atan2(-m.v[0], -m.v[2]) - m.yaw) : 0; if (Math.abs(rel) > 1.7) rel = voltas(rel - Math.PI);
  const folga = voltas(e.giro - m.yaw), alvo = m.golpe > 0 || m.comendo || m.barco || m.item === 'multi' ? m.yaw : anda ? m.yaw + rel * .8 : m.yaw + Math.max(-.8, Math.min(.8, folga)); e.giro += voltas(alvo - e.giro) * k(11);
  if (anda) { const c = Math.cos(e.giro), s = Math.sin(e.giro), lx = (m.v[0] * c - m.v[2] * s) / v, lz = (m.v[0] * s + m.v[2] * c) / v; e.ux += (lx - e.ux) * k(14); e.uz += (lz - e.uz) * k(14); }
  const chao = m.chao || m.barco; rumo('v', chao && !m.barco ? v : 0, 12); e.passada = e.v / (1.6 + e.v * .28); if (chao && d < 1.5 && e.passada > .05) e.fase = (e.fase + d / e.passada) % 1;
  if (chao && e.ar > .5) e.po = Math.min(1, .35 + Math.max(0, -(e.cai || 0)) * .06); e.cai = chao ? 0 : m.v[1]; rumo('po', 0, 7); rumo('ag', m.agacha && !m.barco && !m.nada ? 1 : 0, 12); rumo('ar', chao || m.nada || m.voa ? 0 : 1, chao ? 18 : 10); rumo('ch', m.corre && anda ? 1 : 0, 6); rumo('ba', m.barco ? 1 : 0, 9); rumo('co', m.comendo ? 1 : 0, 9); rumo('mi', m.item === 'multi' ? 1 : 0, 9); rumo('na', m.nada && !chao ? 1 : 0, 6); rumo('jt', m.jato || (m.voa && !chao) ? 1 : 0, 7); return e;
}
// Ossos: coxa .26, canela .25, tornozelo a .1 do chão; braço .2, antebraço .195.
function posePessoa(e, m, t, por, M) {
  const { ag, ar, ch, ba, co, mi, na, jt, po, s } = e, folgaO = m.veste?.[1] ? .03 : 0, folgaP = m.veste?.[2] ? .012 : 0, tiro = m.tiro || 0, anda = suave(.2, 1.6, e.v) * (1 - ar) * (1 - ba), ph = e.fase, onda = Math.sin(VOLTA * ph), passos = Math.cos(VOLTA * ph * 2), folego = Math.sin(t * 1.8 + s), quieto = (1 - anda) * (1 - ar) * (1 - ba) * (1 - ag), peso = quieto * Math.sin(t * .42 + s), vy = m.v[1], sobe = suave(-1, 4, vy), frente = -e.uz;
  const p = m.golpe > 0 ? 1 - m.golpe : 0, tipo = itens[m.item]?.ferr || (m.item === 'multi' ? 'multi' : 'mao'), G = (a, b) => tresTempos(p, a, b), olhaY = Math.max(-1.05, Math.min(1.05, voltas(m.yaw - e.giro)));
  const alto = .605 - ag * .19 - po * .1 - ch * .015 - anda * .012 + anda * mistura(.02, .045, ch) * -passos + folego * .003 - ba * .3 + ar * .015;
  por('quadril', null, peso * .022, alto, ag * .06 + ba * .05, -.03 * anda * frente - ch * .1 - ag * .18 + na * -1.15 - jt * .12 * frente * suave(1, 6, Math.hypot(m.v[0], m.v[2])), onda * .1 * anda * frente, peso * -.03 + onda * .03 * anda);
  const tr = -(.05 * anda * frente + ch * .13 + ag * .4 + po * .3 - ba * .04) + G(.16, tipo === 'pa' ? -.5 : -.34) + ar * (sobe * .06 - (1 - sobe) * .1) + folego * .008, gira = -onda * .22 * anda * frente + G(tipo === 'esp' ? -.75 : -.28, tipo === 'esp' ? .7 : .3) + mi * -.16;
  por('tronco', 'quadril', 0, .065, 0, tr, gira, peso * .035 - onda * .02 * anda, [1, 1 + folego * .004, 1 + folego * .012]);
  const mastiga = co * Math.sin(t * 20) * .05, olhaP = trava(m.pit * .72, -.62, .5), giroC = olhaP - tr * .75 + ag * .12 + ch * .16 + na * .85, tomba = Math.min(1.1, Math.abs(giroC) / .62); por('cabeca', 'tronco', 0, .53 + .068 * tomba, -.075 * tomba, giroC + mastiga + folego * .01, olhaY - gira * .85 - (na ? 0 : onda * .02 * anda), -peso * .02 + (na ? 0 : onda * .025 * anda)); por('olhos', 'cabeca', 0, .235, 0, 0, 0, 0, [1, piscar(t, s), 1]);
  // O cabelo solto na nuca acompanha as costas quando a cabeça levanta, para não entrar na mochila.
  por('cabelo', 'cabeca', 0, 0, 0, 0, 0, 0); por('cabeloBaixo', 'cabeca', 0, 0, 0, 0, 0, 0); { const q = Math.max(0, giroC); F_BAIXO.makeTranslation(0, .1, .12).multiply(mF.makeRotationX(-q)).multiply(mE.makeTranslation(0, -.1, -.12)); M.cabeloBaixo.multiply(F_BAIXO); }
  for (const [l, L, f] of [[1, 'D', 0], [-1, 'E', .5]]) {
    // Pernas: o pé planta onde o corpo passa, em qualquer direção de andar.
    const apoio = mistura(.46, .34, ch), q = passo(ph + f, apoio, e.passada * apoio), sai = q.chao ? suave(.6, 1, q.k) : 1 - suave(0, .4, q.k), chega = q.chao ? 1 - suave(0, .15, q.k) : suave(.62, 1, q.k), H = vA.set(l * .125, -.01, 0).applyMatrix4(M.quadril), hx = H.x, hy = H.y, hz = H.z;
    let ax = l * (.127 + folgaP + quieto * .008) - e.ux * q.z * anda, ay = .1 + q.y * mistura(.09, .16, ch) * anda, az = -e.uz * q.z * anda + quieto * l * -.02 + ag * (l > 0 ? -.1 : .12) * (1 - anda), pe = anda * frente * (-.6 * sai + .25 * chega) - ag * (l > 0 ? 0 : .5) * (1 - anda);
    const mexe = (x, y, z, r, k) => { ax = mistura(ax, x, k); ay = mistura(ay, y, k); az = mistura(az, z, k); pe = mistura(pe, r, k); };
    mexe(l * .13, hy - (l > 0 ? mistura(.42, .3, sobe) : .46), hz + (l > 0 ? mistura(-.09, -.21, sobe) : mistura(.11, .14, sobe)), l > 0 ? -.15 : -.6, ar); mexe(l * .135, hy - .45, hz + .11 + l * .04 + Math.sin(t * 2.3 + l) * .02, -.7, jt * Math.max(ar, m.voa ? 1 : 0)); mexe(l * .125, hy - .12, hz - .37, .35, ba); mexe(l * .12, hy + .02 + Math.sin(t * 9 + l) * .07, hz + .48, -1.2, na);
    if (m.chao) ay = Math.max(ay, .1);
    // Na ponta dos pés o tornozelo sobe e avança, para a sola não entrar no chão.
    if (pe < 0) { ay += Math.sin(-pe) * .175; az -= (1 - Math.cos(pe)) * .17; } else ay += Math.sin(pe) * .115;
    const lado = Math.atan2(ax - hx, Math.max(.05, hy - ay)), reto = Math.hypot(ax - hx, hy - ay) * (hy >= ay ? 1 : -1), [a1, a2] = dobrar(reto, hz, 0, az, .26, .25, 1); por('vira' + L, null, hx, hy, hz, 0, 0, lado); por('coxa' + L, 'vira' + L, 0, 0, 0, a1, 0, 0); por('canela' + L, 'coxa' + L, 0, -.26, 0, a2 - a1, 0, 0); por('bota' + L, 'canela' + L, 0, -.25, 0, pe - a2, 0, -lado);
    // Braços: ao contrário das pernas, cotovelo mais fechado na corrida.
    const direito = l > 0, k = direito ? m.item : m.esq, segura = k ? 1 : 0, balanca = onda * (direito ? -1 : 1) * frente * anda; let om = balanca * mistura(.5, .85, ch) * (segura ? .55 : 1) + folego * .02 + ag * .3 - ch * .1, ab = l * (.12 + folgaO * 2.2 + folego * .012 + ag * .1), co_ = .2 + .25 * anda + ch * .95 + Math.max(0, balanca) * .35 + ag * .3, pulso = 0, rola = 0;
    const leva = (o, a, c, r, x) => { om = mistura(om, o, x); ab = mistura(ab, l * a, x); co_ = mistura(co_, c, x); rola = mistura(rola, r, x); };
    if (segura) k === 'multi' ? 0 : COM_CABO(k) ? leva(om + .3, .3, .85 + balanca * .15, DE_FRENTE(k) ? l * -.25 : l * -.95, 1) : PENDURA(k) ? leva(om * .7 + .3, .16, .7, 0, 1) : leva(.42 + balanca * .15, .06, 1.25, l * -1.35, 1);
    leva(mistura(.9, 2.5, sobe) * (direito ? .8 : 1) - .2, .55, .55, 0, ar * (1 - jt) * (segura ? .35 : .9)); leva(-.25, .42, .45, 0, jt * Math.max(ar, m.voa ? 1 : 0) * (segura ? .4 : 1)); leva(.72 + Math.sin(t * 2.6) * .32 * suave(.3, 1.5, Math.hypot(m.v[0], m.v[2])), .12, .75 - Math.sin(t * 2.6) * .3 * suave(.3, 1.5, Math.hypot(m.v[0], m.v[2])), 0, ba); leva(2.6 + Math.sin(t * 3.2 + (direito ? 0 : Math.PI)) * 1.1, .35, .4, 0, na);
    if (direito) { leva(1.55, folgaO ? -.36 : -.29, .9, -.7, co); leva(1.42 + m.pit * .9 - tr, -.1, .16, 0, mi); if (mi > .5) co_ += G(.25, 0) + (m.golpe > 0 ? m.golpe * .35 : 0);
      if (p && tipo === 'esp') { om += G(.75, .55); ab += G(.9, -.75); co_ += G(.35, -.75); } else if (p && tipo === 'pa') { om += G(-.35, .75); co_ += G(.55, -.7); } else if (p && m.item === 'regador') { om += G(.1, .5); co_ += G(0, .15); pulso += G(.1, -.95); } else if (p && m.item === 'vara') { om += G(.5, .5); co_ += G(.5, -.3); pulso += G(.5, -.7); } else if (p && tipo === 'mao') { om += G(.3, 1.5); co_ += G(.8, -.15); rola += G(0, -.3); } else if (p && tipo !== 'multi') { om += G(1.95, .95); co_ += G(.55, -.55); pulso += G(.35, -.55); rola += G(-.1, .35); } }
    else if (p && tipo !== 'multi') { om += G(-.15, .35) * (tipo === 'esp' ? -1 : 1); }
    if (tiro) leva(direito ? 1.42 + m.pit * .9 - tr : 1.25 + m.pit * .7 - tr, direito ? -.12 : -.5, direito ? .16 : 1.5, 0, suave(0, .25, tiro));
    por('braco' + L, 'tronco', l * (.335 + folgaO), .4, .0, om, 0, ab); por('ante' + L, 'braco' + L, 0, -.2, 0, co_, 0, 0); por('mao' + L, 'ante' + L, 0, -.195, 0, pulso, rola, 0); por('aberta' + L, 'mao' + L, 0, 0, 0, 0, 0, 0);
  }
  // Punho fechado é o normal; a mão só abre para levar algo na palma e para mexer nas coisas.
  const abre = k => !!k && k !== 'multi' && !COM_CABO(k) && !PENDURA(k), elmo = m.veste?.[0]?.k; return { [abre(m.item) || (!m.item && p > 0) ? 'maoD' : 'abertaD']: 1, [abre(m.esq) ? 'maoE' : 'abertaE']: 1, cabelo: elmo && elmo !== 'coroa_veu', botaD: !!m.veste?.[2], botaE: !!m.veste?.[2] };
}
// Encaixes da mão, no espaço dela: para onde vão o x, o y e o z do item. Machado e enxada cortam para a frente (-x); o resto olha para a frente (-z).
const ENCAIXE = { punho: new THREE.Matrix4().makeBasis(v3(0, 1, 0), v3(0, 0, -1), v3(-1, 0, 0)), frente: new THREE.Matrix4().makeBasis(v3(1, 0, 0), v3(0, 0, -1), v3(0, 1, 0)), bico: new THREE.Matrix4().makeBasis(v3(0, -1, 0), v3(0, 0, -1), v3(1, 0, 0)) }, mE = M(), mF = M(), F_BAIXO = M();
// Matriz do item na mão, no espaço da pessoa.
function itemNaMao(k, lado, F, base) {
  const mao = F.M['mao' + (lado > 0 ? 'D' : 'E')], { j, pega, e3: s } = seguraDe(k);
  if (ENCAIXE[j]) mE.copy(mao).multiply(mF.makeTranslation(PALMA[0] * lado, PALMA[1], PALMA[2])).multiply(ENCAIXE[j]);
  else { const P = vA.set(...(j === 'alca' ? [0, -.09, 0] : [-.062 * lado, -.08, 0])).applyMatrix4(mao); mE.makeTranslation(P.x, P.y, P.z).multiply(mF.makeRotationY(j === 'alca' ? 1.35 : blocos[itens[k].bloco]?.vira ? Math.PI : -.3 * lado)); } // bloco com frente mostra a frente para quem encara a pessoa
  // na palma ou pela alça o item fica a prumo, qualquer que seja o braço
  return mE.multiply(mF.makeScale(s, s, s)).multiply(mF.makeTranslation(-pega[0], -pega[1], -pega[2])).premultiply(base).clone();
}
// m: { p, v, yaw, pit, chao, agacha, corre, jato, voa, nada, barco, golpe, comendo, tiro, linha, item, esq, veste, semente }. Quem manda é o objeto: o mesmo a cada quadro.
// a: aparência completa (aparenciaValida). veste: [elmo, peito, botas], cada um { k, mk } ou null, por cima do corpo e sem mexer nas cores dele.
function desenharPessoa(m, a, t, dt, luz) {
  const F = vestir(a, m), e = estadoPessoa(m, dt), fora = posePessoa(e, m, t, F.por, F.M), base = mP; monta(base, m.p[0], m.p[1], m.p[2], 0, e.giro, 0, 1, 1, 1); desenharJuntas(F, base, luz, null, fora); if (m.veste) desenharArmadura(m.veste, F, base, luz);
  if (m.jato) for (const x of [-.11, .11]) { const h = .24 + Math.sin(t * 43 + x * 40) * .06; for (const [y, a, l, cor, br] of [[.05 - h / 2, h, .12, [3.2, 1.6, .3], 1.4], [.02 - h, h * 1.2, .085, [2.6, .6, .08], 1.2]]) { monta(mB, x, y, .335, 0, 0, 0, l, a, l); mB.premultiply(F.M.tronco).premultiply(base); R.peca(mB, cor, luz, { redondo: .95, brilho: br }); } }
  if (m.item) { const M_ = itemNaMao(m.item, 1, F, base); pecaItem(m.item, M_, luz, false, m.item === 'vara' ? m.linha : m.tiro ? v3(0, -.09, 0).applyMatrix4(F.M.maoE).applyMatrix4(base) : null); } if (m.esq) pecaItem(m.esq, itemNaMao(m.esq, -1, F, base), luz); return e;
}
const mP = M(), EU = { p: [0, 0, 0], v: [0, 0, 0], yaw: 0, pit: 0 }; let minha = aparenciaValida(null);
// Aparência do jogador local, nas duas vistas. Chamar ao abrir o jogo e ao salvar o perfil.
const usarAparencia = dados => { minha = aparenciaValida(dados); }, pessoaLocal = () => vestir(minha, EU);
// O jogador local: copia o que importa do jogo para um estado simples.
function desenharViajante(t, item, g, dt) {
  const j = J.j; if ((J.recuo ?? 4) < .8) return;
  Object.assign(EU, { p: j.p, v: j.v, yaw: j.yaw, pit: j.pit, chao: !!j.chao, agacha: !!j.agacha, corre: !!j.corre, jato: !!j.jato, voa: !!J.voa, barco: j.barco != null, golpe: J.golpe || 0, comendo: !!J.comendo, tiro: J.tiro ? Math.max(.05, forcaTiro()) : 0, linha: alvoDaLinha(), item: item?.k || null, esq: naEsquerda() ? 'lanterna' : null, veste: j.veste, nada: !!NIVEL[J.m.get(Math.floor(j.p[0]), Math.floor(j.p[1] + .7), Math.floor(j.p[2]))] });
  const e = desenharPessoa(EU, minha, t, dt, luzEm([j.p[0], j.p[1] + 1, j.p[2]])); J.pose = { de: j, yaw: e.giro }; if (j.fogo > 0) labaredas(j.p, .3, 1.75, t);
}

/* ---------- mercadores ---------- */
// O mesmo corpo chibi do viajante. Quem é quem se lê pela cor, pelo cabelo e por um acessório de profissão.
const pernasDe = (calca, bota_) => dois([...cubo(.135, .4, 0, .235, .5, .26, calca, { r: .045 }), ...cubo(.135, .09, -.03, .255, .18, .345, bota_, { r: .05, topo: .95 })]);
const falante = cubo(0, 0, -.216, .1, .055, .02, lisa('#7a2f34', { varia: 0 }), { r: .009 });
const FAZENDEIRO = () => {
  const PELE_ = peleDe('#d99a72'), CAMISA_ = lisa('#4f8a4a'), BRIM = lisa('#3d5f9a'), BRIM_C = lisa('#5277b4'), PALHA_ = lisa('#e6c45e'), FITA = lisa('#3d5f9a'), TRIGO_ = lisa('#f2c55c'), GRISALHO = lisa('#cdbb98'), braco = bracoDe(CAMISA_, CAMISA_);
  return {
    pernas: pernasDe(BRIM, lisa('#4a3428')),
    tronco: [...cubo(0, .125, 0, .5, .29, .345, BRIM, { r: .06 }), ...cubo(0, .34, 0, .535, .33, .35, CAMISA_, { r: .075 }), ...cubo(0, .3, -.165, .34, .26, .06, BRIM, { r: .02 }), ...cubo(0, .255, -.196, .22, .13, .03, BRIM_C, { r: .012 }), ...dois(cubo(.145, .44, 0, .075, .13, .375, BRIM, { r: .02 })),
      // Uma espiga no bolso: o sinal da profissão.
      ...move3([...cubo(0, 0, 0, .024, .16, .024, TRIGO_, { r: .008 }), ...cubo(0, .12, 0, .066, .12, .05, TRIGO_, { r: .02 })], .085, .345, -.215, 0, 0, -.38)],
    cabeca: [...cabeca(PELE_), ...cubo(0, .25, .185, .47, .28, .1, GRISALHO, { r: .036 }), ...dois(cubo(.232, .27, .05, .06, .2, .24, GRISALHO, { r: .024 })), ...cubo(0, .108, -.222, .2, .058, .05, GRISALHO, { r: .02 }),
      ...cubo(0, .425, 0, .86, .07, .8, PALHA_, { r: .03 }), ...cubo(0, .485, 0, .52, .09, .48, FITA, { r: .024 }), ...cubo(0, .56, 0, .5, .15, .46, PALHA_, { r: .055, topo: .9 })],
    olhos: OLHAR, boca: falante, bracoD: braco, bracoE: braco, ante: anteDe(PELE_), maoD: maoFechada(PELE_), maoE: espelha(maoFechada(PELE_)),
  };
};
const MINERADOR = () => {
  const PELE_ = peleDe('#d99a72'), BARBA_ = lisa('#6b4a36'), CAMISA_ = lisa('#7a5a44'), COLETE_ = lisa('#96663a'), CALCA_ = lisa('#4a4458'), CAPACETE_ = lisa('#e8a33a'), CAPACETE_E = lisa('#c07f22'), LUVA = lisa('#5a4030'), ESCURO_ = lisa('#2a2433'), LAMPADA = lisa('#ffe7a0', { luz: 1, varia: 0 }), PEDRA_ = lisa('#8d93a8'), CABO_ = lisa('#8a5f42'), braco = bracoDe(CAMISA_, COLETE_);
  return {
    pernas: pernasDe(CALCA_, lisa('#3a2c26')),
    tronco: [...cubo(0, .125, 0, .52, .29, .355, CAMISA_, { r: .06 }), ...cubo(0, .335, 0, .56, .34, .36, CAMISA_, { r: .075 }), ...dois(cubo(.19, .26, 0, .2, .46, .385, COLETE_, { r: .05 })), ...cubo(0, .02, 0, .55, .095, .385, ESCURO_, { r: .03 }), ...cubo(0, .02, -.196, .11, .08, .02, CAPACETE_, { r: .008 })],
    cabeca: [...cabeca(PELE_), ...cubo(0, .25, .185, .47, .28, .1, BARBA_, { r: .036 }),
      // Barba em um bloco só, com bigode; capacete com a lanterna acesa.
      ...cubo(0, .035, -.14, .44, .2, .22, BARBA_, { r: .06, fundo: .8 }), ...dois(cubo(.218, .13, -.06, .07, .23, .22, BARBA_, { r: .026 })), ...cubo(0, .112, -.226, .25, .062, .055, BARBA_, { r: .022 }),
      ...cubo(0, .405, -.01, .62, .07, .6, CAPACETE_E, { r: .03 }), ...cubo(0, .495, 0, .55, .2, .5, CAPACETE_, { r: .08, topo: .92 }), ...cubo(0, .5, 0, .11, .235, .53, CAPACETE_E, { r: .03 }), ...cubo(0, .49, -.262, .17, .15, .06, ESCURO_, { r: .024 }), ...cubo(0, .49, -.295, .105, .095, .022, LAMPADA, { r: .01 })],
    olhos: OLHAR, boca: falante, bracoD: braco, bracoE: braco, ante: anteDe(CAMISA_, LUVA), maoD: maoFechada(LUVA), maoE: espelha(maoFechada(LUVA)),
    // Picareta de cabeça no chão, onde ele se apoia.
    apoio: [...cubo(0, .46, 0, .07, .9, .07, CABO_, { r: .02 }), ...cubo(0, .105, 0, .14, .13, .13, PEDRA_, { r: .03 }), ...dois([...move3(cubo(0, 0, 0, .22, .1, .1, PEDRA_, { r: .024 }), .16, .1, 0, 0, 0, -.12), ...move3(cubo(0, 0, 0, .15, .075, .075, PEDRA_, { r: .02 }), .3, .065, 0, 0, 0, -.42)])],
  };
};
const JUNTAS_POSTO = { pernas: 'pernas', tronco: 'tronco', cabeca: 'cabeca', olhos: 'olhos', boca: 'boca', bracoD: 'bracoD', bracoE: 'bracoE', anteD: 'ante', anteE: 'ante', maoD: 'maoD', maoE: 'maoE' };
const NO_POSTO = { fazendeiro: { malhas: FAZENDEIRO, juntas: JUNTAS_POSTO, max: 8 }, minerador: { malhas: MINERADOR, juntas: { ...JUNTAS_POSTO, apoio: 'apoio' }, max: 8 } };
// Braço que alcança um ponto: o cotovelo sai para o lado de "polo". Tudo no espaço da pessoa.
function alcancar(F, L, ombro, alvo, polo, polegar) {
  const A = .2, B = .195, S = v3(...ombro).applyMatrix4(F.M.tronco), T = v3(...alvo), d = T.clone().sub(S), n = trava(d.length(), .06, A + B - .004), u = d.normalize(), a = (A * A - B * B + n * n) / (2 * n), q = v3(...polo).addScaledVector(u, -u.dot(v3(...polo))).normalize(), E = S.clone().addScaledVector(u, a).addScaledVector(q, Math.sqrt(Math.max(0, A * A - a * a)));
  const osso = (nome, de, para, frente) => { const Y = de.clone().sub(para).normalize(), Z = frente.clone().addScaledVector(Y, -Y.dot(frente)).normalize().negate(); (F.M[nome] || (F.M[nome] = M())).makeBasis(Y.clone().cross(Z), Y, Z).setPosition(de); }, fim = S.clone().addScaledVector(u, n); osso('braco' + L, S, E, v3(0, 0, -1)); osso('ante' + L, E, fim, v3(...polegar)); F.por('mao' + L, 'ante' + L, 0, -B, 0, 0, 0, 0);
}
// m: { tipo, falando, semente }. Só visual: não decide nada da conversa nem da troca.
function desenharMercador(m, lugar, giro, t, luz) {
  const F = prepararModelo(NO_POSTO[m.tipo]), por = F.por, dt = Math.min(.1, Math.max(0, t - (m.t0 ?? t))), k = v => 1 - Math.exp(-dt * v); m.t0 = t; m.giro ??= giro; m.fala ??= 0; const falta = voltas(giro - m.giro); m.giro += falta * k(4); m.fala += ((m.falando ? 1 : 0) - m.fala) * k(8);
  const s = m.semente, f = m.fala, faz = m.tipo === 'fazendeiro', folego = Math.sin(t * 1.6 + s), peso = Math.sin(t * .4 + s), gesto = Math.sin(t * 2.4 + s), silaba = f * Math.max(0, Math.sin(t * 17) * .6 + Math.sin(t * 11.3) * .5), olha = Math.max(-.7, Math.min(.7, falta)) + (1 - f) * tique(t, s, 3.8) * .2, limpa = faz ? (1 - f) * suave(-.1, .35, Math.sin(t * .5 + s)) : 0;
  por('pernas', null, 0, 0, 0, 0, 0, 0); por('tronco', null, peso * .012, .635 + folego * .005, 0, -.02 - (faz ? 0 : .06) + f * gesto * .025, peso * .05 + falta * .2, peso * -.025, [1, 1 + folego * .006, 1 + folego * .012]);
  por('cabeca', 'tronco', 0, .515, 0, (faz ? 0 : .05) + folego * .014 + f * Math.sin(t * 3.1) * .06 - limpa * .3, olha + f * Math.sin(t * 1.3) * .1, f * Math.sin(t * 1.9) * .07 + (1 - f) * peso * .03); por('olhos', 'cabeca', 0, .235, 0, 0, 0, 0, [1, piscar(t, s), 1]); por('boca', 'cabeca', 0, .062, 0, 0, 0, 0, [1, .35 + silaba * 1.6, 1]);
  const ombro = l => [l * .345, .385, 0];
  if (faz) { // esfrega as mãos para tirar a terra; falando, abre os braços
    const esf = Math.sin(t * 8) * .03 * limpa; for (const [l, L] of [[1, 'D'], [-1, 'E']]) {
      const repousa = [l * .39, .632, -.02], junto = [l * .125, .86 + l * esf, -.25], conta = [l * (.4 + gesto * .04 * l), .9 + Math.sin(t * 2.4 + (l > 0 ? 0 : 1.7)) * .09, -.22], A = [0, 1, 2].map(i => mistura(mistura(repousa[i], junto[i], limpa), conta[i], f * (l > 0 ? 1 : .8)));
      alcancar(F, L, ombro(l), A, [l * .35, -.3, mistura(1, .3, limpa)], [mistura(0, l * .9, f), mistura(.05, .8, limpa), -1]); } }
  else { // as duas mãos no cabo da picareta; falando, a direita gesticula
    por('apoio', null, 0, 0, -.3, .03, .45, peso * .012); const solta = f * suave(-.3, .5, Math.sin(t * .9 + s)); alcancar(F, 'E', ombro(-1), [-.1, .855 + folego * .004, -.22], [-.9, -.5, .3], [.6, .8, -.3]); alcancar(F, 'D', ombro(1), [mistura(.1, .4, solta), mistura(.9, .98 + gesto * .06, solta), mistura(-.2, -.24, solta)], [.9, -.6, .3], [mistura(-.6, .1, solta), .8, -.4]); }
  monta(mP, ...lugar, 0, m.giro, 0, 1.07, 1.07, 1.07); /* a altura dos originais, para aparecerem por cima do balcão */ desenharJuntas(F, mP, luz, null, f < .05 ? { boca: 1 } : null);
}
