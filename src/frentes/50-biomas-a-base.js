/* ====================== FAUNA DOS BIOMAS NOVOS: BASE ====================== */
// Oito criaturas do brejo, do pântano, do vulcão, das cavernas grandes e do mar fundo. Caça, golpe e passeio são os da fauna (FA_).
// Lugar pelo clima do terreno, em c = J.g.coluna(x, z). O gerador registra o brejo do Bosque como Praia: quem o separa são os pesos, que o relevo da 1ª geração não traz.
const BI_BIO = Nucleo.BIOMA, BI_MAR = Nucleo.MAR;
const BI_ehBrejo = c => c.bio === BI_BIO.PRAIA && !!c.pesos && !c.mar && !c.frio && c.pesos[1] > .5;
const BI_ehPantano = c => c.bio === BI_BIO.TOXICO;
// A cratera e a subida ficam para a Fênix: criatura ali entraria numa luta já medida.
const BI_ehVulcao = c => c.bio === BI_BIO.VULCAO && !c.lava && c.vul > .42;
// Em cima do terreno, e não de uma construção nem da arena da Fênix, que se ergue sobre ele.
const BI_chaoNatural = l => l.fundo >= -1 && l.fundo <= 1;
// O sumidouro é das Lúmias.
const BI_fora = (x, z) => !J.g.sumidouro?.(x, z);
// Algum ponto em volta, a até r blocos, que sirva. Anéis de dois em dois, do mais perto para o mais longe.
function BI_perto(x, z, r, f) { for (let q = 0; q <= r; q += 2) for (let i = 0; i < (q ? 8 : 1); i++) { const X = Math.round(x + Math.cos(i * .7854) * q), Z = Math.round(z + Math.sin(i * .7854) * q); if (f(X, Z)) return [X, Z]; } return null; }
// A superfície do líquido na coluna, perto da altura y: o y do ar logo acima dela, ou nada. tab: NIVEL (água) ou LAVA.
function BI_tona(x, y, z, tab = NIVEL) { x = Math.floor(x); z = Math.floor(z); let q = Math.floor(y) + 3; const fim = q - 7; while (q > fim && !tab[J.m.get(x, q, z)]) q--; return tab[J.m.get(x, q, z)] && !tab[J.m.get(x, q + 1, z)] ? q + 1 : null; }
// O corpo está dentro do líquido? O nada do jogo mede 30 cm acima do pé, bem na linha em que quem boia fica, e piscaria.
const BI_molhado = (m, tab = NIVEL) => !!tab[J.m.get(Math.floor(m.p[0]), Math.floor(m.p[1] + .05), Math.floor(m.p[2]))];
// Voo e queda livres: anda o que a velocidade manda e diz onde encostou. Quem usa decide o que fazer com isso.
function BI_andar(m, dt) { const topou = [false, false, false], cai = m.v[1]; for (const i of [0, 2, 1]) if (eixo(m, i, m.v[i] * dt)) { topou[i] = true; m.v[i] = 0; } m.chao = topou[1] && cai < 0; return topou; }
const BI_virar = (m, dt, gira) => { m.yaw += voltas(m.alvoYaw - m.yaw) * Math.min(1, dt * gira); };
// Boia com o corpo a tanto da superfície e nada para onde está virado. Encostou no barranco: quem quer sair ganha impulso para subir, e fica fora da conta do líquido até passar. Devolve true se topou.
function BI_boiar(m, dt, tona, { vel, fundo, sai, gira = 5 }) {
  BI_virar(m, dt, gira); const k = Math.min(1, dt * 3), sx = -Math.sin(m.yaw), sz = -Math.cos(m.yaw); m.v[0] += (sx * vel - m.v[0]) * k; m.v[2] += (sz * vel - m.v[2]) * k; m.v[1] += ((tona - fundo - m.p[1]) * 5 - m.v[1]) * Math.min(1, dt * 7);
  const topou = BI_andar(m, dt); m.chao = true; if (!topou[0] && !topou[2]) return false;
  if (sai) { m.sobe = .45; m.boia = m.chao = false; m.v = [sx * 2.4, SOLIDO[J.m.get(Math.floor(m.p[0] + sx * .8), Math.floor(tona) + 1, Math.floor(m.p[2] + sz * .8))] ? 8.6 : 6.6, sz * 2.4]; m.vai = [sx * 2.4, sz * 2.4]; } return true;
}
// Quem não teme fogo nem lava: as contas da fauna rodam como sempre, com as fagulhas, e a vida volta ao que era.
function BI_ileso(m, f) { const v = m.vida; m.vida = 99; f(); m.vida = v; m.fogo = 0; }
// Fase que só cresce: o relógio da pose é o do jogo inteiro, e multiplicá-lo por algo que muda faz a peça saltar.
const BI_fase = (e, n, dt, v) => e[n] = (e[n] || 0) + dt * v;
// Lasca de cristal de a até b: seis faces, com a ponta mais clara.
const BI_lasca = (a, b, w, m, escuro, claro, ref = [0, 0, 1]) => haste([[...a, w * .8, w * .8], [...a.map((v, i) => v + (b[i] - v) * .62), w, w], [...b, 0, 0]], (i, k) => i ? claro : k % 2 ? m : escuro, HEX6, ref);
// Quem vive na água ou no teto não cabe no sorteio de povoar(), que só acha chão seco: cada uma põe aqui a própria busca. tenta(vagas) cria até esse tanto.
const BI_NASCEM = [];
// Nado de verdade, nas três direções: antes de andar confere se o próximo ponto ainda serve. Devolve true se bateu num limite.
const BI_naAgua = (x, y, z) => !!NIVEL[J.m.get(Math.floor(x), Math.floor(y), Math.floor(z))];
function BI_nadar(m, dt, quer, { ganho = 3, gira = 4, folga = .5, pode = BI_naAgua } = {}) {
  const k = Math.min(1, dt * ganho); let limite = false; for (let i = 0; i < 3; i++) m.v[i] += (quer[i] - m.v[i]) * k; if (Math.hypot(m.v[0], m.v[2]) > .2) m.alvoYaw = Math.atan2(-m.v[0], -m.v[2]); BI_virar(m, dt, gira);
  for (const i of [0, 2]) { const q = [...m.p]; q[i] += Math.sign(m.v[i]) * folga + m.v[i] * dt; if (!pode(...q)) { m.v[i] = 0; limite = true; } } const alto = m.p[1] + m.h * .7 + m.v[1] * dt; if (m.v[1] > 0 && !BI_naAgua(m.p[0], alto, m.p[2])) m.v[1] = 0;
  const t = BI_andar(m, dt); m.chao = false; return limite || t[0] || t[2];
}
