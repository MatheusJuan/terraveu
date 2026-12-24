/* ====================== OFICINA: REGRAS ====================== */
// Pesquisa, planta e montagem dos autômatos. Aqui só há conta: nada de tela, desenho ou mundo, e o teste roda no Node.
const OF_RAMOS = { campo: ['Campo', ['semeador', 'cuidador', 'pescador']], obra: ['Obra', ['lenhador', 'carregador', 'construtor']], fronteira: ['Fronteira', ['explorador', 'escavador', 'sentinela']] };
// Entrega, gasta uma vez; segundos de estudo; energia, tirada toda no começo para o estudo seguir longe do gerador.
const OF_PROJETOS = {
  semeador: { usa: { semente: 8, cobre: 2 }, seg: 60, en: 15 }, lenhador: { usa: { tabua: 12, cobre: 2 }, seg: 60, en: 15 }, explorador: { usa: { lasca: 6, lanterna: 2 }, seg: 60, en: 15 },
  cuidador: { usa: { felpa: 4, espiga: 6 }, seg: 120, en: 25 }, carregador: { usa: { bau: 2, cobre: 4 }, seg: 120, en: 25 }, escavador: { usa: { pedra: 12, ferro: 4 }, seg: 120, en: 25 },
  pescador: { usa: { peixe_cru: 3, corda: 4 }, seg: 180, en: 40 }, construtor: { usa: { tijolo: 12, viga: 6 }, seg: 180, en: 40 }, sentinela: { usa: { essencia: 4, ferro: 4 }, seg: 180, en: 40 },
};
const OF_TIPOS = Object.keys(OF_PROJETOS), OF_LUGARES = { ruina: 'ruína', mina: 'mina', vila: 'vila abandonada' };
const OF_ramoDe = t => Object.values(OF_RAMOS).find(r => r[1].includes(t))[1], OF_antes = t => { const l = OF_ramoDe(t); return l[l.indexOf(t) - 1] || null; };
// O que se guarda no mundo. feitos: projetos prontos; montou: tipos que já saíram da mesa uma vez; modulos: o que há em cada estação.
const OF_novo = () => ({ v: 1, feitos: [], montou: [], lugares: [], estudo: null, modulos: {} });
const OF_feito = (o, t) => o.feitos.includes(t), OF_conclui = (o, t) => { if (!OF_feito(o, t)) o.feitos.push(t); };

// Tira n de k das pilhas, na ordem dada, e devolve as pilhas que saíram, com qualidade, desgaste e carga: devolver é pôr de volta as mesmas.
function OF_retira(listas, k, n) {
  const saiu = []; for (const l of listas) for (const alvo of [k, k + '_boa', k + '_perfeita']) for (let i = l.length - 1; i >= 0 && n > 0; i--) { const s = l[i]; if (s?.k !== alvo) continue; const q = Math.min(n, s.n); saiu.push({ ...s, n: q }); s.n -= q; n -= q; if (!s.n) l[i] = null; }
  return saiu;
}
const OF_conta = (listas, k) => listas.reduce((n, l) => n + l.reduce((q, s) => q + (s && (s.k === k || s.k === k + '_boa' || s.k === k + '_perfeita') ? s.n : 0), 0), 0);
const OF_paga = (listas, usa) => Object.entries(usa).flatMap(([k, n]) => OF_retira(listas, k, n));

// Situação de um projeto e tudo que ele pede, sempre à vista. ctx: { reparo, pede, listas, energia, livre }: reparo do fabricador, o que o robô exige, pilhas ao alcance, energia ao alcance e se nada custa.
function OF_situacao(o, t, ctx) {
  const P = OF_PROJETOS[t], antes = OF_antes(t), req = [];
  if (antes) req.push({ tipo: 'antes', t: antes, ok: ctx.livre || OF_feito(o, antes) }); req.push({ tipo: 'reparo', n: ctx.pede, ok: ctx.livre || ctx.reparo >= ctx.pede });
  for (const [k, n] of Object.entries(P.usa)) { const tem = OF_conta(ctx.listas, k); req.push({ tipo: 'item', k, n, tem, ok: ctx.livre || tem >= n }); }
  req.push({ tipo: 'energia', n: P.en, tem: Math.floor(ctx.energia), ok: ctx.livre || ctx.energia >= P.en });
  const estado = OF_feito(o, t) ? 'pronto' : o.estudo?.t === t ? 'estudo' : !req.filter(r => r.tipo === 'antes' || r.tipo === 'reparo').every(r => r.ok) ? 'trancado' : req.every(r => r.ok) ? o.estudo ? 'espera' : 'livre' : 'falta';
  return { estado, req, seg: P.seg, aceitaRegistro: estado !== 'pronto' && estado !== 'trancado' };
}
// Começa o estudo com o que já foi tirado das pilhas. Um por vez.
function OF_comeca(o, t, pago) { if (o.estudo || OF_feito(o, t)) return false; o.estudo = { t, resta: OF_PROJETOS[t].seg, pago }; return true; }
// Anda o estudo pelo tempo de jogo. Devolve o tipo que ficou pronto.
function OF_anda(o, dt) { const e = o.estudo; if (!e || (e.resta -= dt) > 0) return null; o.estudo = null; OF_conclui(o, e.t); return e.t; }
// Um registro termina o projeto na hora. Se ele já estava em estudo, devolve o material entregue.
function OF_registra(o, t) { const volta = o.estudo?.t === t ? o.estudo.pago : []; if (o.estudo?.t === t) o.estudo = null; OF_conclui(o, t); return volta; }
// Quem já tem um robô sabe fazê-lo, e os anteriores do ramo também.
function OF_herda(o, tipos) { for (const t of tipos) if (OF_PROJETOS[t]) for (const q of OF_ramoDe(t)) { if (OF_conclui(o, q), q === t) break; } if (o.estudo && OF_feito(o, o.estudo.t)) { const p = o.estudo.pago; o.estudo = null; return p; } return []; }
// Primeiro baú de cada tipo de lugar: true quando ele traz um registro. Com os nove prontos o baú vem normal, e o lugar não se gasta.
function OF_primeiro(o, lugar) { if (!OF_LUGARES[lugar] || o.lugares.includes(lugar) || o.feitos.length >= OF_TIPOS.length) return false; o.lugares.push(lugar); return true; }

/* ---------- planta da oficina: 5 x 5 em volta da estação ---------- */
// Posições relativas à estação, com a travessa atrás (z = -2). As outras três direções são a mesma planta girada.
const OF_gira = ([x, y, z], d) => [[x, y, z], [-z, y, x], [-x, y, -z], [z, y, -x]][d], OF_CINCO = [-2, -1, 0, 1, 2];
const OF_PLANTA = [...OF_CINCO.flatMap(x => OF_CINCO.map(z => [x, -1, z, 'piso'])), ...[[-2, -2], [2, -2], [-2, 2], [2, 2]].flatMap(([x, z]) => [0, 1, 2].map(y => [x, y, z, 'viga'])), ...[-1, 0, 1].map(x => [x, 2, -2, 'viga'])];
const OF_BAUS = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 0, 1]]; // onde a garra alcança; o primeiro livre é o sugerido
const OF_SERVE = { piso: k => k === 'tijolo', viga: k => k === 'viga' || k === 'viga_musgo', bau: k => /^bau/.test(k) }, OF_PEDE = { piso: 'tijolo', viga: 'viga', bau: 'bau' };
// pega(x, y, z) devolve o nome do bloco naquela posição relativa. Resultado: a direção que falta menos, o que falta nela, o baú e se o miolo está livre.
function OF_oficina(pega) {
  const bau = OF_BAUS.find(p => OF_SERVE.bau(pega(...p))) || null, tampa = [1, 2].map(y => [0, y, 0]).filter(p => pega(...p) !== 'ar'); let melhor = null;
  for (let d = 0; d < 4; d++) { const falta = OF_PLANTA.map(q => [...OF_gira(q, d), q[3]]).filter(([x, y, z, t]) => !OF_SERVE[t](pega(x, y, z))); if (!melhor || falta.length < melhor.falta.length) melhor = { d, falta }; }
  if (!bau) melhor.falta.push([...(OF_BAUS.map(p => OF_gira(p, melhor.d)).find(p => pega(...p) === 'ar') || OF_gira(OF_BAUS[0], melhor.d)), 'bau']); return { ...melhor, bau, tampa, pronta: !melhor.falta.length && !tampa.length };
}
const OF_resumo = falta => Object.entries(falta.reduce((o, q) => (o[q[3]] = (o[q[3]] || 0) + 1, o), {})); // [['piso', 3], ['viga', 2]]

/* ---------- montagem: quatro encaixes ---------- */
const OF_PASSOS = ['chassi', 'motor', 'bateria', 'modulos'], OF_NOME = { chassi: 'Chassi', motor: 'Motor', bateria: 'Bateria', modulos: 'Módulos' };
// Por robô: o que cada encaixe gasta e quais juntas do modelo aprovado ele traz. A soma é a receita do robô, e cada junta entra uma vez só.
// baixo: juntas que ficam embaixo do corpo e sobem da mesa em vez de descer com a garra. afunda: quanto o corpo fica mais baixo enquanto não tem pernas, rodas ou esteiras. pilha: onde a bateria fica à vista até os módulos: [junta, x, y, z].
const OF_patas = ['c', 'b', 'p'].flatMap(q => ['f', 't'].flatMap(z => ['D', 'E'].map(l => q + z + l))), OF_MONTA = {
  semeador: { chassi: { usa: { ferro: 4 }, juntas: ['corpo', 'pernaD', 'pernaE'] }, motor: { usa: { cobre: 4 }, juntas: ['dutoD', 'dutoE', 'heliceD', 'heliceE'] }, bateria: { usa: { celula: 1 }, juntas: [] }, modulos: { usa: { regador: 1 }, juntas: ['broto', 'folhaD', 'folhaE', 'bico'] }, baixo: ['bico'], pilha: ['corpo', 0, .235, .04] },
  lenhador: { chassi: { usa: { ferro: 6 }, juntas: ['corpo', 'cauda', 'lenha0', 'lenha1', 'lenha2'] }, motor: { usa: { cobre: 3 }, juntas: OF_patas }, bateria: { usa: { celula: 1 }, juntas: [] }, modulos: { usa: { mac_cobre: 1 }, juntas: ['cabeca', 'braco1', 'braco2', 'serra', 'capa'] }, afunda: .13, pilha: ['corpo', 0, .24, .06] },
  sentinela: { chassi: { usa: { ferro: 4 }, juntas: ['miolo'] }, motor: { usa: { ferro: 2, prisma: 1 }, juntas: ['f0', 'f1', 'f2', 't0', 't1', 't2'] }, bateria: { usa: { celula: 1 }, juntas: [] }, modulos: { usa: { prisma: 1, essencia: 6 }, juntas: ['canhao', 'antena', 'petala0', 'petala1', 'petala2', 'petala3', 'petala4'] }, baixo: ['canhao'], afunda: .14, pilha: ['miolo', 0, .24, .04] },
  escavador: { chassi: { usa: { ferro: 5 }, juntas: ['corpo', 'carga'] }, motor: { usa: { ferro: 3 }, juntas: ['estD', 'estE', 'roD0', 'roD1', 'roD2', 'roE0', 'roE1', 'roE2'] }, bateria: { usa: { celula: 1 }, juntas: [] }, modulos: { usa: { pic_ferro: 1, prisma: 2 }, juntas: ['cabeca', 'braco', 'broca'] }, afunda: .15, pilha: ['corpo', 0, .23, -.07] },
  carregador: { chassi: { usa: { ferro: 4 }, juntas: ['chassi', 'p0', 'p1', 'p2'] }, motor: { usa: { cobre: 3 }, juntas: ['rD0', 'rD1', 'rE0', 'rE1'] }, bateria: { usa: { celula: 1 }, juntas: [] }, modulos: { usa: { bau: 1, cobre: 1 }, juntas: ['cabeca', 'garfo', 'mastro', 'bandeira'] }, afunda: .07, pilha: ['chassi', 0, .18, .13] },
  explorador: { chassi: { usa: { ferro: 4 }, juntas: ['corpo'] }, motor: { usa: { prisma: 2 }, juntas: ['aro', 'asaD0', 'asaD1', 'asaE0', 'asaE1'] }, bateria: { usa: { celula: 1 }, juntas: [] }, modulos: { usa: { lanterna: 4 }, juntas: ['cauda', 'prato'] }, pilha: ['corpo', 0, .27, .1] },
  pescador: { chassi: { usa: { ferro: 3 }, juntas: ['corpo'] }, motor: { usa: { cobre: 4 }, juntas: ['boia', 'helice'] }, bateria: { usa: { celula: 1 }, juntas: [] }, modulos: { usa: { vara: 1 }, juntas: ['braco', 'vara', 'peixe'] }, afunda: .1, pilha: ['corpo', 0, .5, .02] },
  construtor: { chassi: { usa: { ferro: 8 }, juntas: ['tronco', 'bacia'] }, motor: { usa: { cobre: 6 }, juntas: ['coxaD', 'coxaE', 'canelaD', 'canelaE', 'peD', 'peE'] }, bateria: { usa: { celula: 1 }, juntas: [] }, modulos: { usa: { prisma: 2 }, juntas: ['bracoD', 'bracoE', 'anteD', 'anteE', 'maoD', 'maoE', 'tijolo'] }, afunda: .17, pilha: ['tronco', 0, .06, .3] },
  cuidador: { chassi: { usa: { ferro: 4 }, juntas: ['corpo', 'cauda'] }, motor: { usa: { cobre: 4 }, juntas: OF_patas }, bateria: { usa: { celula: 1 }, juntas: [] }, modulos: { usa: { tesoura: 1 }, juntas: ['pescoco', 'cabeca', 'orelhaD', 'orelhaE'] }, afunda: .14, pilha: ['corpo', 0, .27, .02] },
};
// O percurso da garra num encaixe, em segundos. bau e alvo: [x, z]; topoBau e topo: alturas em que ela fecha. A peça só se solta em OF_T.encaixa, e é nesse instante que o material sai.
const OF_T = { bau: 1.2, desce: 2, pega: 2.4, sobe: 3.3, leva: 4.9, encaixa: 6.4, larga: 6.9, fim: 8 }, OF_ALTO = 2.34, OF_DESCANSO = [-1.05, .75];
const OF_liso = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); }, OF_entre = (a, b, k) => a + (b - a) * k;
function OF_curso(T, bau, topoBau, topo, alvo = [0, 0]) {
  const q = OF_T, a = OF_liso(0, q.bau, T), c = OF_liso(q.sobe, q.leva, T), f = OF_liso(q.larga + .35, q.fim, T), em = i => OF_entre(OF_entre(OF_entre(OF_DESCANSO[i], bau[i], a), alvo[i], c), OF_DESCANSO[i], f);
  const y = T < q.pega ? OF_entre(OF_ALTO, topoBau, OF_liso(q.bau, q.desce, T)) : T < q.leva ? OF_entre(topoBau, OF_ALTO, OF_liso(q.pega, q.sobe, T)) : T < q.larga ? OF_entre(OF_ALTO, topo, OF_liso(q.leva, q.encaixa, T)) : OF_entre(topo, OF_ALTO, OF_liso(q.larga, q.larga + .6, T));
  return { x: em(0), z: em(1), y, aberta: 1 - OF_liso(q.desce, q.pega, T) + OF_liso(q.encaixa, q.larga, T), leva: T >= q.desce + .15 && T < q.encaixa };
}
const OF_certo = T => Math.abs(T - OF_T.encaixa) <= .32; // janela do toque opcional

/* ---------- registros nos baús de lugar ---------- */
// De que lugar é um baú, pela mesma conta que o gerador usou para pô-lo ali. g: o gerador do mundo.
function OF_lugarDe(g, x, y, z) {
  if (g.estruturasPerto(x, z).some(s => s.tipo === 'ruina' && x === s.x - 2 && y === s.h + 1 && z === s.z - 2)) return 'ruina';
  if (g.minasPerto(x, z).some(m => m.seg.some(s => s.fim && x === s.x + s.dx * s.n && z === s.z + s.dz * s.n && y === m.y + (s.sobe || 0)))) return 'mina';
  return g.cavernasPerto(x, z).some(s => s.tipo === 'vila' && Math.abs(x - s.x) <= 17 && z >= s.z - 21 && z <= s.z + 17 && y > s.y && y <= s.y + 20) ? 'vila' : null;
}

/* ---------- especializações ---------- */
// Uma por robô, escolhida na mesa, com troca livre. Cada uma ganha de um lado e perde do outro; sem nenhuma, o robô é o de sempre.
// muda: números e listas do ofício que ela troca; op: opções de partida; sem: opções que somem da tela; tempo e gasto: quanto cada ação demora e gasta de bateria em relação ao robô comum.
// usa: só material sem qualidade, carga nem desgaste, para a troca devolver exatamente o que saiu.
const OF_ESP = {
  semeador: {
    irrigador: { n: 'Irrigador', mais: 'Tanque em dobro e rega 5 × 5', menos: 'Demora o dobro para colher', usa: { placa_vidro: 2, cobre: 3 }, muda: { tanque: 24, rega: 2 }, tempo: { colher: 2 } },
    colhedor: { n: 'Colhedor', mais: 'Colhe e planta em metade do tempo', menos: 'Não rega', usa: { ferro: 3, corda: 1 }, muda: { tanque: 0 }, tempo: { colher: .5, plantar: .5 } },
  },
  cuidador: {
    criador: { n: 'Criador', mais: 'Cria o dobro de animais de cada tipo e trata em metade do tempo', menos: 'Não tosa', usa: { tabua: 8, corda: 2 }, muda: { lote: 2, semTosa: true, frases: { esperando: 'Todos cuidados. Ele confere de novo sozinho.', trabalhando: 'Recolhe e alimenta quem está no cercado.' } }, tempo: { tratar: .5 } },
    tosador: { n: 'Tosador', mais: 'Tosa em metade do tempo, e a felpa volta antes', menos: 'Não cria filhotes', usa: { ferro: 3, couro: 1 }, muda: { pelado: 120, frases: { esperando: 'Todos tosados. Ele confere de novo sozinho.', trabalhando: 'Tosa e recolhe a felpa de quem está no cercado.' } }, op: { cria: '' }, sem: ['cria', 'lote'], tempo: { tosar: .5 } },
  },
  pescador: {
    paciente: { n: 'Paciente', mais: 'Seis em cada dez peixes saem bons ou perfeitos', menos: 'Demora metade a mais por peixe', usa: { cobre: 2, corda: 3 }, muda: { sorte: [.4, .85] }, tempo: { pescar: 1.5 } },
    rede: { n: 'Rede', mais: 'Pesca em metade do tempo', menos: 'Só traz peixe comum', usa: { corda: 6, ferro: 1 }, muda: { sorte: [1, 1] }, tempo: { pescar: .5 } },
  },
  lenhador: {
    viveirista: { n: 'Viveirista', mais: 'A muda que ele planta cresce em metade do tempo', menos: 'Corta mais devagar', usa: { tijolo: 4, cobre: 2 }, muda: { broto: .5 }, tempo: { cortar: 1.6 } },
    serrador: { n: 'Serrador', mais: 'Corta quase no dobro do ritmo e, se você quiser, entrega em tábuas', menos: 'Gasta o dobro de bateria em cada corte', usa: { ferro: 5 }, muda: { serra: true }, op: { tabua: '' }, tempo: { cortar: .55 }, gasto: { cortar: 2 } },
  },
  carregador: {
    duplo: { n: 'Baú duplo', mais: 'Leva o dobro por viagem', menos: 'Anda mais devagar', usa: { tabua: 12, ferro: 3 }, muda: { slots: 12, vel: 2.1 } },
    expresso: { n: 'Expresso', mais: 'Anda quase no dobro da velocidade', menos: 'Leva metade por viagem', usa: { cobre: 5 }, muda: { slots: 3, vel: 5.4 } },
  },
  construtor: {
    mestre: { n: 'Mestre de obras', mais: 'Aceita áreas de até 17 × 17', menos: 'Assenta mais devagar', usa: { couro: 2, cobre: 3 }, muda: { lado: 17 }, tempo: { assentar: 1.5 } },
    pontes: { n: 'Pontes', mais: 'Monta ponte com mureta, em faixas de até 17 blocos', menos: 'Até 5 de largura, e não monta cabana', usa: { viga: 4, corda: 2 }, muda: { lado: 17, ladoMin: 1, largo: 5, plantas: { ponte: 'Ponte', piso: 'Piso', muro: 'Muro' } }, op: { planta: 'ponte' } },
  },
  explorador: {
    farol: { n: 'Farol', mais: 'Luz bem mais forte, e gasta metade da bateria', menos: 'Sem sonar', usa: { placa_vidro: 2, prisma: 1 }, muda: { farol: 1.35, gasta: .5, sonar: 0, frases: { seguindo: 'Ilumina o caminho. Sem sonar.', esperando: 'Na estação. Ele sai quando você pedir para acompanhar.' } }, sem: ['veio'] },
    prospector: { n: 'Prospector', mais: 'O sonar alcança 10 blocos', menos: 'Luz fraca', usa: { cobre: 4, prisma: 1 }, muda: { sonar: 10, farol: .6, frases: { seguindo: 'No subsolo, o sonar aponta veios a até 10 blocos.', esperando: 'Na estação. Ele sai quando você pedir para acompanhar.' } } },
  },
  escavador: {
    perfurador: { n: 'Perfurador', mais: 'Cava em metade do tempo', menos: 'Só poços de 3 × 3', usa: { ferro: 4, prisma: 1 }, muda: { lado: 3 }, tempo: { minerar: .5 } },
    peneira: { n: 'Peneira', mais: 'Guarda só minério e gasta metade da bateria para cavar', menos: 'Cava mais devagar e descarta a pedra', usa: { ferro: 3, corda: 3 }, muda: { peneira: true, frases: { pronto: 'Chegou ao fundo pedido. Marque outra área ou aumente a profundidade.', trabalhando: 'Cava, peneira e guarda só o minério.' } }, tempo: { minerar: 1.4 }, gasto: { minerar: .5 } },
  },
  sentinela: {
    escudo: { n: 'Escudo', mais: 'Carcaça em dobro', menos: 'Atira menos', usa: { ferro: 6, couro: 2 }, muda: { vida: 48, ritmo: 2 } },
    vigia: { n: 'Vigia', mais: 'Enxerga a 18 blocos e atira a 12', menos: 'Carcaça mais frágil', usa: { placa_vidro: 2, prisma: 1 }, muda: { vista: 18, tiro: 12, vida: 14, frases: { guarda: 'Cuida do que chegar a até 18 blocos da estação.' } } },
  },
};
