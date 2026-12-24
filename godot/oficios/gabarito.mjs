// Gabarito da frente ofícios: o jogo original, no Node, segue um roteiro; godot/provas/oficios_contas.gd segue o mesmo e compara o estado depois de cada passo.
//   node godot/oficios/gabarito.mjs && node godot/ferramentas/vez.mjs leve provas/oficios_contas.gd [-- cena]
// O dt é 1/64, exato: o leitor de JSON do Godot erraria o último bit de 1/60.
// Passo: [função, argumentos, vezes]. "@mob0" é a criatura 0; "=caminho" escreve no J; "sorte" recomeça o sorteio.
import { abrirJogo, gravar } from '../ferramentas/comum.mjs';
const T = await abrirJogo(), A = T.avalia, J = T.J, N = T.Nucleo, B = N.B, H = N.H, MAR = N.MAR, copia = v => JSON.parse(JSON.stringify(v ?? null));
const sai = (n, v) => gravar('provas/oficios/' + n, v), CH = MAR + 1; // o chão: a relva fica no nível do mar, e anda-se em CH

/* ---------- o lugar: campo, um lago fundo a leste e um poço raso ao norte ---------- */
const chunks = new Map(), por = (x, y, z, k) => { chunks.get((x >> 4) + ',' + (z >> 4))[x & 15 | (z & 15) << 4 | y << 8] = B[k]; }, caixa = (x0, y0, z0, x1, y1, z1, k) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) por(x, y, z, k); };
for (let a = -3; a < 3; a++) for (let b = -3; b < 3; b++) chunks.set(a + ',' + b, new Uint8Array(256 * H));
caixa(-48, 0, -48, 47, 0, 47, 'matriz'); caixa(-48, 1, -48, 47, MAR - 1, 47, 'rocha'); caixa(-48, MAR, -48, 47, MAR, 47, 'relva'); caixa(8, MAR - 11, -40, 47, MAR, 40, 'agua'); caixa(-20, MAR, -20, -18, MAR, -18, 'agua');
caixa(-30, CH, 10, -30, CH + 3, 14, 'rocha'); caixa(-40, CH + 4, -40, -36, CH + 4, -36, 'rocha');
const ordem = [...chunks.keys()]; sai('mundo.bin', Buffer.concat(ordem.map(k => Buffer.from(chunks.get(k)))));
const POSTOS = [{ tipo: 'fazendeiro', x: -8, h: MAR, z: 20 }, { tipo: 'minerador', x: -30, h: MAR, z: 30 }, { tipo: 'ruina', x: 0, h: MAR, z: 0 }];
const piso = (a, b) => ((a % b) + b) % b;

/* ---------- roda ---------- */
let r = N.sorteio(1); Math.random = () => r(); const recados = []; A('recado = t => { globalThis._rec.push(t); }; desenharAve = (...a) => { globalThis._aves.push(a); }', globalThis._rec = recados, globalThis._aves = []); globalThis._rec = recados; globalThis._aves = [];
A('desenharAve = (...a) => { globalThis._aves.push(a); }');
const limpa = h => h.replace(/<[^>]*>/g, ''), arred = v => typeof v === 'number' ? +v.toFixed(5) : v;
const seletor = s => A(`$('${s}')`);
const lista = (h, chave) => [...h.matchAll(new RegExp(`<div class="missao([^"]*)" data-${chave}="([^"]*)">.*?<span>(.*?)<small>(.*?)</small></span></div>`, 'g'))].map(m => [m[2], m[1].includes('feita'), m[3], m[4]]);
// O que devolve HTML no original sai aqui no formato que o porte devolve.
const FEITIO = {
  telaMissoes: h => lista(h, 'missao'), telaPlantio: h => [lista(h, 'meta'), lista(h, 'cultura')], botaoViagem: h => h ? [limpa(h), !/disabled/.test(h)] : [], dicaViagem: limpa,
  mercadorNaMira: e => e && e.tipo, postoDe: p => p && p.tipo, favorito: p => p && p.tipo, fogoPerto: f => f && f.nome, especiePara: e => e && e.nome, categoria: v => v,
};
const J_ = () => ({
  p: J.j.p, v: J.j.v, yaw: J.j.yaw, pit: J.j.pit, pico: J.j.pico, golpe: J.golpe, stats: J.j.stats || {}, inv: J.j.inv.map(s => s && [s.k, s.n, s.d ?? null]), pontos: J.j.pontos, xp: J.j.xp, nivel: J.j.nivel, sel: J.j.sel, barco: J.j.barco ?? null, ar: J.j.ar, feitas: [Object.keys(J.j.missoes || {}), Object.keys(J.j.metas || {})],
  solto: J.solto.map(o => [o.s.k, o.s.n, ...o.p]), cresce: Object.fromEntries(J.cresce), plantas: Object.fromEntries(J.plantas), solo: Object.fromEntries(J.solo), clima: [J.clima.chove, J.clima.i, J.clima.n, J.clima.t], cont: Object.fromEntries(J.cont), ed: Object.fromEntries([...J.ed].map(([k, m]) => [k, Object.fromEntries(m)])),
  pesca: J.pesca && { p: J.pesca.p, t: J.pesca.t, janela: J.pesca.janela, e: J.pesca.e?.nome ?? null, jogo: J.pesca.jogo ? ['tipo', 'zona', 'vz', 'f', 'alvo', 'troca', 'prog', 'dentro', 'total'].map(k => J.pesca.jogo[k]) : null },
  peixes: J.peixes.map(f => [...f.p, f.yaw, f.fase, f.tam, f.vira, f.e.nome]), barcos: J.barcos.map(b => [...b.p, b.yaw, b.v]), mobs: J.mobs.map(m => [m.t, ...m.p, m.l, m.h, m.vida, !!m.manso, ...['amor', 'cria', 'pelado', 'filhote'].map(k => m[k] > 0 ? m[k] : 0)]), rebanho: J.rebanho.map(m => [m.t, ...m.p]),
  postos: J.j.postos || [], fav: J.j.postoFav ?? null, trocas: J.j.trocas || null, tela: J.tela ? ['t', 'k', 'lista', 'pagina', 'confianca', 'ola', 'dica', 'falou', 'aba'].map(k => J.tela[k] ?? null) : null, dito: J.tela?.dito ?? null, t: J.t, estado: J.estado, chegada: J.chegada, recados: [...recados],
});
const saida = { ordem, postos: POSTOS, cenas: [] };
function cena(nome, ini, passos) {
  r = N.sorteio(7); T.mundo(100, { gen: 4, criativo: !!ini.criativo }); for (const k of ordem) { const [a, b] = k.split(',').map(Number); J.m.entrar(a, b, Uint8Array.from(chunks.get(k)), CH + 6); }
  Object.assign(J.g, { coluna: (x, z) => ({ bio: piso(Math.floor(x / 40) + 3 * Math.floor(z / 40), 9), h: MAR + piso(x, 5), brasa: piso(x, 7) === 0 }), sumidouro: () => null, estruturasPerto: () => POSTOS, cavernasPerto: () => [] });
  J.j = T.novoJogador(ini.p || [0.5, CH, 0.5]); J.t = .2; J.dia = 1; J.livre = true; J.clima = { chove: false, i: 0, n: 1, t: 400 }; for (const k of ['relFogo', 'relPlantio', 'relRemo']) J[k] = 0; J.tecla = {}; J.rato = [false, false, false]; J.alvo = J.alvoMob = J.tela = J.pesca = J.chegada = null; J.golpe = 0; J.pronto = true; recados.length = 0;
  for (const k of ['mobs', 'solto', 'barcos', 'rebanho', 'peixes']) J[k] = []; for (const k of ['cont', 'ed', 'cresce', 'plantas', 'solo']) J[k] = new Map(); r = N.sorteio(7);
  let antes = {}; const fotos = [];
  for (const [f, args = [], vezes = 1] of passos) {
    let volta = null;
    if (f === 'sorte') r = N.sorteio(args[0]);
    else if (f[0] === '=') { const q = f.slice(1).split('.'), alvo = q.slice(0, -1).reduce((o, k) => o[k], J); alvo[q.at(-1)] = alvo[q.at(-1)] instanceof Map ? new Map(Object.entries(args[0])) : copia(args[0]); }
    else if (f === 'mao') J.j.inv[J.j.sel] = args[0] && { ...T.avalia('novo')(args[0], args[1] || 1) };
    else if (f === 'alvo') J.alvo = { x: args[0], y: args[1], z: args[2], id: J.m.get(...args.slice(0, 3)), n: args[3] || [0, 1, 0], t: 2 };
    else if (f === 'mob') T.criarMob(...copia(args));
    else if (f === 'fogueira') { A('por')(...args[0], B.fogueira); J.j.fogueiras.push({ p: args[0], nome: args[1], cor: 0, icone: 0 }); }
    else if (f === 'pescador') for (let n = 0; n < args[0] && J.pesca; n++) { const g = J.pesca.jogo; J.rato[2] = n % args[1] === 0 ? g.f > g.zona + .14 : J.rato[2]; A('linha')(1 / 64); } // segura quando o peixe está acima do meio da barra; args[1]: de quantos em quantos quadros ele reage
    else if (f === 'bloco') A('por')(...args.slice(0, 3), B[args[3]]);
    else { const a = args.map(x => typeof x === 'string' && x.startsWith('@mob') ? J.mobs[+x.slice(4)] : x); for (let n = 0; n < vezes; n++) volta = A(f)(...copiaRasa(a)); volta = FEITIO[f] ? FEITIO[f](volta) : f.startsWith('desenhar') || volta && typeof volta === 'object' && !Array.isArray(volta) ? null : typeof volta === 'function' ? null : volta; }
    const s = copia(J_()), muda = {}; for (const k in s) if (JSON.stringify(s[k]) !== JSON.stringify(antes[k])) muda[k] = s[k]; antes = s;
    fotos.push({ volta: copia(typeof volta === 'number' ? arred(volta) : volta), muda });
  }
  saida.cenas.push({ nome, ini, passos, fotos });
}
const copiaRasa = a => a.map(x => Array.isArray(x) ? [...x] : x);

/* ---------- cenas ---------- */
const AGUA = -Math.PI / 2; // olhando para o lago
cena('clima e fogueira', { p: [-60.5 + 20, CH, -38.5] }, [['novoClima'], ['sorteiaNivel', [], 5], ['fogueira', [[-10, CH, -10], 'Fogueira 1']], ['fogueira', [[-38, CH, -38], 'Coberta']], ['=clima.t', [.4]], ['clima', [.5], 20], ['clima', [.5], 40], ['clima', [.5], 60], ['tempoEm', [-10, -10]], ['exposto', [-38, CH, -38]], ['exposto', [-10, CH, -10]],
  ['alvo', [-10, CH, -10]], ['usarVida'], ['=clima.i', [0]], ['usarVida'], ['sorte', [5]], ['clima', [5], 60], ['fogoPerto']]);
cena('clima parado no construtor', { criativo: true }, [['=clima.fixo', [true]], ['clima', [1], 30], ['=clima.tipo', ['neve']], ['tempoEm', [0, 0]], ['=clima.fixo', [false]], ['=clima.t', [1]], ['clima', [1], 30]]);
cena('biomas e tempo', {}, [0, 40, 80, 120, 160, 200, 240, 280, 320].flatMap(x => [['biomaEm', [x + .5, 3]], ['tempoEm', [x + .5, 3]]]));
cena('cercas e tochas', {}, [['bloco', [-5, CH, 5, 'cerca0']], ['bloco', [-4, CH, 5, 'cerca0']], ['bloco', [-5, CH, 6, 'cerca0']], ['bloco', [-5, CH, 4, 'rocha']], ['bloco', [-6, CH, 5, 'vidro']], ['bloco', [-4, CH, 5, 'ar']], ['bloco', [-10, CH, 5, 'rocha']], ['bloco', [-11, CH, 5, 'tocha_w0']], ['bloco', [-10, CH, 5, 'ar']], ['dirFrente'], ['=j.yaw', [2.6]], ['dirFrente'], ['=j.yaw', [-1.4]], ['dirFrente']]);
const CULT = Object.keys(A('CULTURAS')), PLANTAR = { trigo: 'semente', cenoura: 'cenoura', batata: 'batata', abobora: 'semente_abobora', algodao: 'semente_algodao' };
for (const [i, c] of CULT.entries()) for (const perto of [true, false]) { const x = perto ? 5 : -10, z = 8 + i; // de 5 ao lago são três blocos
  cena(`plantar ${c} ${perto ? 'na beira' : 'no seco'}`, {}, [['bloco', [x, MAR, z, 'arada']], ['mao', [PLANTAR[c], 5]], ['alvo', [x, MAR, z]], ['textoAlvo'], ['usarFazenda'], ['plantio', [.5], 5], ['alvo', [x, CH, z]], ['textoAlvo'], ...perto ? [] : [['mao', ['regador']], ['usarFazenda'], ['textoAlvo']], ['mao', ['adubo', 2]], ['usarFazenda'], ['textoAlvo'], ['usarFazenda'], ['plantio', [1], 12], ['avancar', [x, CH, z]], ['plantio', [1], 30], ['alvo', [x, CH, z]], ['usarFazenda'], ['avancar', [x, CH, z]], ['plantio', [1], 130], ['dormirPlantas'], ['alvo', [x, CH, z]], ['textoAlvo'], ['mao', [null]], ['usarFazenda'], ['alvo', [x, CH, z]], ['textoAlvo'], ['colher', [x, CH, z, B[A('CULTURAS')[c].bloco + '0']]], ['telaPlantio'], ['missoesPlantio']]); }
cena('colher em cada qualidade', {}, [0, 1, 2, 3, 4, 5, 6].flatMap(q => [['bloco', [-12, MAR, q, q % 2 ? 'arada_adubo' : 'arada']], ['bloco', [-12, CH, q, 'cenoura3']], ['=plantas', [{ [`-12,${CH},${q}`]: { m: 0, t: 0, p: q } }]], ['colher', [-12, CH, q, B.cenoura3]]]));
cena('regador', { p: [6.5, CH, .5] }, [['bloco', [-10, MAR, 2, 'arada']], ['bloco', [-9, MAR, 2, 'arada']], ['mao', ['regador']], ['=j.inv.0.d', [1]], ['alvo', [-10, MAR, 2]], ['usarFazenda'], ['usarFazenda'], ['=j.yaw', [AGUA]], ['=j.pit', [-.6]], ['miraAgua', [5]], ['usarFazenda'], ['plantio', [1], 130], ['molhado', [-10, MAR, 2]], ['aguaPerto', [4, MAR, 0]], ['aguaPerto', [3, MAR, 0]]]);
cena('mudas e árvores', {}, [['bloco', [-15, CH, -5, 'muda_fruta']], ['brotarArvore', [-15, CH, -5]], ['bloco', [-25, CH + 2, -5, 'rocha']], ['brotarArvore', [-25, CH, -5]], ['brotarDoVeu', [-25, CH, -5, B.arv_lumeira]], ['brotarDoVeu', [-25, CH, 5, B.arv_lumeira]], ['alvo', [-15, CH + 2, -5]], ['textoAlvo'], ['alvo', [-15, CH + 2, -7]], ['usarFazenda'], ...[-1, 0, 1].flatMap(a => [2, 3, 4].flatMap(h => [['alvo', [-15 + a, CH + h, -4, [1, 0, 0]]], ['usarFazenda']]))]);
cena('missões de plantação', {}, [['=j.stats', [{ h_trigo: 10, boas: 12, adubadas: 14, h_cenoura: 1, h_batata: 1, h_abobora: 2, h_algodao: 1, perfeitas: 21, q_trigo: 2, q_batata: 1 }]], ['missoesPlantio'], ['telaPlantio'], ['=j.stats.adubadas', [15]], ['missoesPlantio']]);
cena('missões', {}, [['telaMissoes'], ['missoes'], ['=j.stats', [{ peixes: 3, remou: 1, tosas: 1, crias: 1, viagens: 1, chefes: 1 }]], ['missoes', [], 3], ['fogueira', [[-3, CH, 3], 'F']], ['missoes', [], 3], ['=j.mod.pic', [4]], ['=j.diario', [{ a: 1, b: 1, c: 1 }]], ['missoes', [], 6], ['telaMissoes']]);
for (const s of [3, 11, 29]) cena('peixes ' + s, { p: [18.5, CH, 2.5] }, [['sorte', [s]], ...Array(8).fill(['peixes', [1 / 30], 6])]);
cena('peixes: sorteio da espécie', {}, [1, 2, 3, 4, 6, 8, 12, 20, 24].flatMap(p => [['especiePara', [p, {}], 1], ['especiePara', [p, {}], 3], ['especiePara', [p, { gruta: true }]]]));
for (const [s, aperta] of [[2, [20, 14]], [5, [9, 9]], [8, [30, 5]], [13, [6, 12]], [21, [12, 10]]]) cena('pesca ' + s, { p: [6.5, CH, .5] }, [['mao', ['vara']], ['=j.yaw', [AGUA]], ['=j.pit', [-.45]], ['sorte', [s]], ['miraAgua'], ['usarVida'], ['linha', [.1], 95], ['linha', [.1], 10], ['=pesca.janela', [1]], ['usarVida'], ...Array(14).fill(0).flatMap(() => [['=rato', [[false, false, true]]], ['linha', [1 / 64], aperta[0]], ['=rato', [[false, false, false]]], ['linha', [1 / 64], aperta[1]]])]);
for (const [s, lento] of [[2, 1], [5, 4], [8, 9], [13, 13], [34, 1], [40, 6]]) cena('peixe na linha ' + s, { p: [6.5, CH, .5] }, [['mao', ['vara']], ['=j.yaw', [AGUA]], ['=j.pit', [-.45]], ['sorte', [s]], ['pescar'], ['=pesca.janela', [1]], ['pescar'], ...Array(12).fill(['pescador', [100, lento]])]);
cena('pesca que não dá', {}, [['mao', ['vara']], ['pescar'], ['=j.p', [[6.5, CH, .5]]], ['=j.yaw', [AGUA]], ['=j.pit', [-.45]], ['pescar'], ['pescar'], ['pescar'], ['=j.sel', [1]], ['linha', [.1]]]);
cena('barco', { p: [6.5, CH, .5] }, [['mao', ['barco', 2]], ['usarVida'], ['=j.yaw', [AGUA]], ['=j.pit', [-.6]], ['usarVida'], ['barcoNaMira'], ['usarVida'], ['=tecla', [{ KeyW: 1 }]], ['navegar', [1 / 64], 90], ['=tecla', [{ KeyW: 1, KeyA: 1 }]], ['navegar', [1 / 64], 40], ['=tecla', [{ KeyS: 1, KeyD: 1 }]], ['navegar', [1 / 64], 90], ['=tecla', [{ KeyW: 1 }]], ['navegar', [1 / 64], 300], ['=tecla', [{ KeyC: 1 }]], ['navegar', [1 / 64]], ['barcoNaMira'], ['recolherBarco']]);
cena('barco encosta e desembarca', { p: [6.5, CH, .5] }, [['mao', ['barco', 1]], ['=j.yaw', [AGUA]], ['=j.pit', [-.6]], ['usarVida'], ['recolherBarco'], ['mao', ['barco', 1]], ['usarVida'], ['embarcar', [0]], ['=barcos.0.yaw', [1.57]], ['=tecla', [{ KeyW: 1 }]], ['navegar', [1 / 64], 60], ['usarVida'], ['=j.barco', [7]], ['navegar', [.1]]]);
cena('criação', {}, [['mob', ['bolim', [-2, CH, 0]]], ['mob', ['bolim', [-3, CH, 1]]], ['mob', ['galhudo', [-4, CH, 4]]], ['mao', ['tesoura']], ['tratar', ['@mob0']], ['tratar', ['@mob0']], ['tratar', ['@mob2']], ['mao', ['espiga', 9]], ['atraido', ['@mob0']], ['atraido', ['@mob2']], ['tratar', ['@mob0']], ['tratar', ['@mob0']], ['atraido', ['@mob0']], ['tratar', ['@mob1']], ['atraido', ['@mob0']], ['tratar', ['@mob2']], ['criacao', [.1]], ['tratar', ['@mob3']], ['escalaDe', ['@mob3']], ['escalaDe', ['@mob0']], ['criacao', [5], 30], ['criacao', [5], 20], ['escalaDe', ['@mob3']], ['rebanhoCheio']]);
cena('rebanho guardado', {}, [['=rebanho', [[{ t: 'bolim', p: [-3, CH, 2], vida: 4, pelado: 30, cria: 5 }, { t: 'pipoco', p: [-12, CH, 2], vida: 3, filhote: 100 }, { t: 'galhudo', p: [90, CH, 2], vida: 8 }]]], ['criacao', [.1]], ['=rebanho', [Array(29).fill({ t: 'bolim', p: [500, 60, 0], vida: 8 })]], ['rebanhoCheio'], ['mob', ['pipoco', [-1, CH, 1]]], ['mao', ['semente', 3]], ['tratar', ['@mob2']]]);
cena('viagem', {}, [['fogueira', [[-3, CH, 3], 'Casa']], ['fogueira', [[-29, CH, 12], 'Longe']], ['botaoViagem', [[-29, CH, 12], 2]], ['dicaViagem'], ['=j.pontos', [5]], ['dicaViagem'], ['botaoViagem', [[-29, CH, 12], 2]], ['botaoViagem', [[-29, CH, 12], 1]], ['botaoViagem', [[-3, CH, 3], 2]], ['viajar', [[-29, CH, 12], 2]], ['chegar'], ['=j.p', [[20.5, CH, .5]]], ['botaoViagem', [[-3, CH, 3], 2]], ['dicaViagem'], ['viajar', [[-3, CH, 3], 2]], ['=chegada', [[30, CH, 0]]], ['chegar']]);
for (const [i, e] of POSTOS.slice(0, 2).entries()) { const k = e.x + ',' + e.z, of = A('MERCADORES')[e.tipo].ofertas;
  cena('mercado ' + e.tipo, { p: [e.x + .5, CH, e.z + 3.5] }, [['lembrarPostos'], ['=j.postos', [[]]], ['mercadorNaMira'], ['=j.yaw', [0]], ['mercadorNaMira'], ['nomesMercadores'], ['usarVida'], ['encarar', [], 10], ['perguntar', [k, 0]], ['perguntar', [k, 5]], ['perguntar', [k, 1]], ['perguntar', [k, 6]], ['dica', [k]], ['dica', [k]], ...of.flatMap((q, o) => [['mao', [q[0], q[1] * 4]], ['trocar', [k, o], 2]]), ['=tela.aba', ['trocas']], ['encarar', [], 10], ['usadas'], ['=dia', [2]], ['mao', [of[0][0], 60]], ['trocar', [k, 0], 5], ['perguntar', [k, 5]], ['favoritar', [k]], ['favorito'], ['botaoFavorito_', []], ['favoritar', [k]], ['favorito'], ['=t', [.6]], ['atendem'], ['nomesMercadores'], ['=tela', [null]], ['usarVida']].filter(p => p[0] !== 'botaoFavorito_')); }
cena('saudações e preços', {}, [0, 1, 2].flatMap(d => [['=dia', [d]], ...['fazendeiro', 'minerador'].flatMap(tipo => [0, 3].flatMap(trocas => [['saudacao', [{ tipo, trocas }, '12,-7']], ['saudacao', [{ tipo, trocas }, '-120,44']], ['paginaDe', [{ tipo, trocas, ouviu: [0, 7] }]]]))]).concat([['=t', [.45]], ['saudacao', [{ tipo: 'fazendeiro' }, '1,1']], ['=clima.i', [.9]], ['saudacao', [{ tipo: 'minerador' }, '1,1']]], [1, 3, 4, 5, 6, 7, 8, 10, 12, 20].flatMap(q => [['preco', [{ trocas: 3 }, q]], ['preco', [{ trocas: 2 }, q]]])));
cena('construtor', { criativo: true }, [['kitConstrutor'], ['darItem', ['rocha']], ['darItem', ['rocha', 999]], ['darItem', ['tabua']], ['darItem', ['tabua', 10]], ['darItem', ['multi', 10]], ['darItem', ['ferro', 32]], ['alvo', [-5, MAR, 0]], ['copiarBloco'], ['alvo', [-5, MAR - 3, 0]], ['copiarBloco'], ...[0, .02, .1, .25, .333, .49, .62, .75, .755, .995].map(t => ['relogio', [t]]), ...[1, 1.25, 1.5, 2, 2.75, 3].map(v => ['vezes', [v]]), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(b => ['acharBioma', [b]]), ['teleportar', [4]], ['chegar']]);

/* ---------- catálogo: cada aba e algumas buscas ---------- */
saida.catalogo = [...A('CATEGORIAS').map(c => [c, '']), ['Blocos', 'pão'], ['Blocos', 'ESSENCIA'], ['Blocos', 'véu'], ['Blocos', 'zzz']].map(([c, q]) => { A(`catAtual = ${JSON.stringify(c)}; catBusca = ${JSON.stringify(q)}; pecasCatalogo()`); return [c, q, [...String(seletor('#catalogo').innerHTML).matchAll(/data-dar="([^"]+)"/g)].map(m => m[1])]; });

/* ---------- desenho: barco, linha de pesca e aves ---------- */
T.mundo(100, { gen: 4 }); J.clima.i = 0; J.g.sumidouro = () => null; const R = T.R, pecas = f => { R.anota = true; R.pecasDe.length = 0; f(); R.anota = false; return R.pecasDe.map(p => [p.M.elements.filter((_, i) => i % 4 < 3).map(arred), p.cor.map(arred), p.redondo ?? null, p.brilho ?? null]); };
J.barcos = [{ p: [12.5, MAR + .86, 3.25], yaw: .7, v: 0 }, { p: [20, MAR + .86, -8], yaw: -2.2, v: 1 }]; J.pesca = { p: [10.5, MAR + .9, .5], janela: 0 };
saida.desenho = [0, 1.7, 33.3].map(t => { const l = [t, pecas(() => A('desenharBarcos')(t))]; J.pesca.janela = t > 1 ? 1 : 0; l.push(J.pesca.janela, pecas(() => A('desenharLinha')(t))); return l; });
J.j.p = [100, 70, -40]; J.aveC = null; R.dia = 1; J.livre = true; R.cam.position.set(100, 72, -40);
saida.aves = [0, 5.5, 61.2].map(t => { globalThis._aves.length = 0; if (t === 61.2) J.j.p = [130, 70, -40]; A('desenharAves')(t); return [t, copia(globalThis._aves)]; });
console.log(`${saida.cenas.length} cenas, ${saida.cenas.reduce((s, c) => s + c.passos.length, 0)} passos, ${(sai('contas.json', JSON.stringify(saida)) / 1024).toFixed(0)} KB`); process.exit(0);
