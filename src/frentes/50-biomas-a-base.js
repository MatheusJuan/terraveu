/* ====================== FAUNA DOS BIOMAS NOVOS: BASE ====================== */
// Oito criaturas do brejo, do pântano, do vulcão, das cavernas grandes e do mar fundo. Caça, golpe e passeio são os da fauna (FA_).
// Lugar pelo clima do terreno, em c = J.g.coluna(x, z). O gerador registra o brejo do Bosque como Praia: quem o separa são os pesos, que o relevo da 1ª geração não traz.
const BI_BIO = Nucleo.BIOMA, BI_MAR = Nucleo.MAR;
const BI_ehBrejo = c => c.bio === BI_BIO.PRAIA && !!c.pesos && !c.mar && !c.frio && c.pesos[1] > .5;
const BI_ehPantano = c => c.bio === BI_BIO.TOXICO;
// A cratera e a subida ficam para a Fênix: criatura ali entraria numa luta já medida.
const BI_ehVulcao = c => c.bio === BI_BIO.VULCAO && !c.lava && c.vul > .42;
// O sumidouro é das Lúmias.
const BI_fora = (x, z) => !J.g.sumidouro?.(x, z);
// Algum ponto em volta, a até r blocos, que sirva. Anéis de dois em dois, do mais perto para o mais longe.
function BI_perto(x, z, r, f) { for (let q = 0; q <= r; q += 2) for (let i = 0; i < (q ? 8 : 1); i++) { const X = Math.round(x + Math.cos(i * .7854) * q), Z = Math.round(z + Math.sin(i * .7854) * q); if (f(X, Z)) return [X, Z]; } return null; }
// A superfície da água na coluna, perto da altura y: o y do ar logo acima dela, ou nada.
function BI_tona(x, y, z) { x = Math.floor(x); z = Math.floor(z); let q = Math.floor(y) + 3; const fim = q - 7; while (q > fim && !NIVEL[J.m.get(x, q, z)]) q--; return NIVEL[J.m.get(x, q, z)] && !NIVEL[J.m.get(x, q + 1, z)] ? q + 1 : null; }
// Voo e queda livres: anda o que a velocidade manda e diz onde encostou. Quem usa decide o que fazer com isso.
function BI_andar(m, dt) { const topou = [false, false, false], cai = m.v[1]; for (const i of [0, 2, 1]) if (eixo(m, i, m.v[i] * dt)) { topou[i] = true; m.v[i] = 0; } m.chao = topou[1] && cai < 0; return topou; }
const BI_virar = (m, dt, gira) => { m.yaw += voltas(m.alvoYaw - m.yaw) * Math.min(1, dt * gira); };
// Fim do quadro de quem não teme fogo nem lava.
function BI_corpo(m, dt) { const and = Math.hypot(m.v[0], m.v[2]); m.fase += dt * (1 + and * 1.6); m.anda = and; m.bote = Math.max(0, (m.bote || 0) - dt * 4); m.fogo = 0; }
// Fase que só cresce: o relógio da pose é o do jogo inteiro, e multiplicá-lo por algo que muda faz a peça saltar.
const BI_fase = (e, n, dt, v) => e[n] = (e[n] || 0) + dt * v;
