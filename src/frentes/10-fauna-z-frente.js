/* ---------- onde cada um nasce, e a ligação com o jogo ---------- */
// O cogumelo fujão não está aqui: ele sai dos cogumelos que nasceram com o mundo. Aranha e mariposa trazem a regra no próprio arquivo.
const FA_PEDRAS = [B.rocha, B.rocha_musgo], FA_TRONCOS = [B.tronco_rubro, B.tronco_rubro_musgo], FA_BIO = Nucleo.BIOMA;
const FA_troncoPerto = ({ x, y, z }) => { for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if ((a || b) && FA_TRONCOS.includes(J.m.get(x + a, y + 1, z + b))) return true; return false; };
for (const [k, nasce] of Object.entries({
  raposa: l => l.bio === FA_BIO.DUNAS && l.base === B.areia ? 2 : 0,
  tatu: l => l.bio === FA_BIO.PICO && FA_PEDRAS.includes(l.base) ? 2 : 0,
  cabra: l => l.bio === FA_BIO.PICO && [...FA_PEDRAS, B.relva_neve].includes(l.base) ? 1.5 : 0,
  caranguejo: l => l.bio === FA_BIO.PRAIA && l.base === B.areia ? 2 : 0,
  coruja: l => [FA_BIO.GEADA, FA_BIO.PICO].includes(l.bio) && [B.relva_neve, B.folha_gelo, ...FA_PEDRAS].includes(l.base) ? l.noite > .4 ? 1 : .35 : 0,
  escorpiao: l => l.bio === FA_BIO.DUNAS && l.base === B.areia && l.ceu > 13 && l.fundo <= 1 ? l.noite > .5 ? 1.6 : .03 : 0,
  lobo: l => l.bio === FA_BIO.GEADA && l.base === B.relva_neve && l.escuro && l.ceu > 3 && l.fundo <= 1 ? 1.5 : 0,
  cipo: l => l.bio === FA_BIO.RUBRO && [B.relva, B.relva_ouro].includes(l.base) && !l.caverna && FA_troncoPerto(l) ? .15 : 0,
})) MOB[k].nasce = nasce;
novaFrente({
  nome: FA_NOME, tick(dt) { FA_tickCogumelos(dt); },
  abrir() { for (const k in MOB) if (MOB[k].come) COMIDA[k] = MOB[k].come; }, // quem come o quê mora em MOB, para a criação e os robôs lerem do mesmo lugar
});
if (TESTE) queueMicrotask(() => { window.FA_T = { ESCULPIDOS, MOB, BICHOS, COMIDA, prepararModelo, visual, criadas, povoar, retrato, mobs, ferirMob, guardaMob, FA_brotar, FA_ehFujao, FA_ehCogu, FA_grutas, FA_naGruta, FA_nucleo, THREE }; });
