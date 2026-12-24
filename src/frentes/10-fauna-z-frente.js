/* ---------- onde cada um nasce, e a ligação com o jogo ---------- */
// O cogumelo fujão não está aqui: ele sai dos cogumelos que nasceram com o mundo. Aranha e mariposa trazem a regra no próprio arquivo.
const FA_PEDRAS = [B.rocha, B.rocha_musgo, B.pedra, B.cascalho, B.basalto], FA_BIO = Nucleo.BIOMA;
// Chorão do Bosque: a árvore do Véu (da 1.49 em diante) ou o tronco rubro dos mundos de antes.
const FA_ehChorao = id => blocos[id].tronco === 'chorao' || id === B.tronco_rubro || id === B.tronco_rubro_musgo;
const FA_troncoPerto = ({ x, y, z }) => { for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if ((a || b) && (FA_ehChorao(J.m.get(x + a, y + 1, z + b)) || FA_ehChorao(J.m.get(x + a, y + 3, z + b)))) return true; return false; };
// Rocha à mostra na serra ou no pico. O piso de pedra de um posto de troca não conta.
const FA_serrania = l => FA_PEDRAS.includes(l.base) && l.fundo <= 1 && l.bio < 6 && (l.bio === FA_BIO.PICO || l.serra > .1);
// Beira do mar, com água salgada a até 40 blocos: poça de brejo e lagoa também são "Praia" no terreno, e lá não há caranguejo. Relevo antigo não separa os dois.
const FA_costa = ({ x, z }) => J.g.coluna(x, z).mar === undefined || [[0, 0], [20, 0], [-20, 0], [0, 20], [0, -20], [40, 0], [-40, 0], [0, 40], [0, -40]].some(([a, b]) => J.g.coluna(x + a, z + b).mar);
for (const [k, nasce] of Object.entries({
  raposa: l => l.bio === FA_BIO.DUNAS && l.base === B.areia ? 2 : 0,
  tatu: l => FA_serrania(l) ? 2 : 0,
  cabra: l => l.bio === FA_BIO.PICO && [...FA_PEDRAS, B.relva_neve].includes(l.base) || FA_serrania(l) && l.y > Nucleo.MAR + 28 ? 1.5 : 0,
  caranguejo: l => l.bio === FA_BIO.PRAIA && l.base === B.areia && FA_costa(l) ? 2 : 0,
  coruja: l => [FA_BIO.GEADA, FA_BIO.PICO].includes(l.bio) && [B.relva_neve, B.folha_gelo, ...FA_PEDRAS].includes(l.base) ? l.noite > .4 ? 1 : .35 : 0,
  escorpiao: l => l.bio === FA_BIO.DUNAS && l.base === B.areia && l.ceu > 13 && l.fundo <= 1 ? l.noite > .5 ? 1.6 : .03 : 0,
  lobo: l => l.bio === FA_BIO.GEADA && l.base === B.relva_neve && l.escuro && l.ceu > 3 && l.fundo <= 1 ? 1.5 : 0,
  cipo: l => l.bio === FA_BIO.RUBRO && [B.relva, B.relva_ouro].includes(l.base) && !l.caverna && FA_troncoPerto(l) ? .15 : 0,
})) MOB[k].nasce = nasce;
novaFrente({
  nome: FA_NOME, tick(dt) { FA_tickCogumelos(dt); },
  abrir() { for (const k in MOB) if (MOB[k].come) COMIDA[k] = MOB[k].come; }, // quem come o quê mora em MOB, para a criação e os robôs lerem do mesmo lugar
});
if (TESTE) queueMicrotask(() => { window.FA_T = { ESCULPIDOS, MOB, BICHOS, COMIDA, prepararModelo, visual, criadas, povoar, retrato, mobs, ferirMob, guardaMob, FA_brotar, FA_ehFujao, FA_ehCogu, FA_naGruta, FA_salao, FA_ehChorao, FA_costa, THREE }; });
