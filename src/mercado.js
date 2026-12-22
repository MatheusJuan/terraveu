/* ====================== MERCADORES ====================== */
// Fazendeiro e minerador, cada um no seu posto pelo mapa. O montar cola este arquivo no jogo.js.
// Cada oferta: [o que você entrega, quantos, o que recebe, quantos, trocas por dia].
// Ícone de trigo, para a fazenda; a mineração usa a picareta de ICONES.
const TRIGO = 'M11 22v-8c-4 0-6-2-6-6 4 0 6 2 6 5V9C8 7 8 4 12 1c4 3 4 6 1 8v4c0-3 2-5 6-5 0 4-2 6-6 6v8z';
const MERCADORES = {
  fazendeiro: { n: 'Fazendeiro', fala: 'Colheita boa vale coisa boa.', cor: '#ffd84d', icone: TRIGO, ofertas: [
    ['espiga', 10, 'ferro', 2, 3], ['cenoura', 8, 'semente_algodao', 4, 3], ['abobora', 3, 'torta', 2, 3], ['algodao', 6, 'felpa', 3, 3],
    ['felpa', 5, 'muda_fruta', 1, 1], ['maca', 5, 'adubo', 4, 3], ['cobre', 3, 'regador', 1, 1], ['carvao', 6, 'semente_abobora', 3, 3], ['ferro', 1, 'batata', 6, 3]] },
  minerador: { n: 'Minerador', fala: 'Do fundo da terra eu entendo.', cor: '#ff8a3d', icone: 2, ofertas: [
    ['carvao', 12, 'lanterna', 6, 3], ['cobre', 6, 'ferro', 3, 3], ['pedra', 20, 'corda', 6, 3], ['pao', 3, 'carvao', 8, 3],
    ['cobre', 4, 'pa_cobre', 1, 1], ['ferro', 5, 'pic_ferro', 1, 1], ['ferro', 8, 'prisma', 1, 1], ['prisma', 4, 'pic_prisma', 1, 1]] },
};
// À noite é perigoso demais: eles se recolhem ao anoitecer e voltam quando o sol nasce.
const atendem = () => J.t < .48;
// Assuntos que só um dos dois conta: [trocas necessárias, pergunta, resposta].
const PROPRIAS = {
  fazendeiro: [
    [0, 'Como vai a lavoura?', 'Depende da água. Canteiro molhado dá gosto de ver. Seco, a planta fica ali, pensando na vida.'],
    [0, 'O que você sabe dos bichos?', 'Bolim é manso e dá felpa. Galhudo é arisco e tem couro. Pipoco pula e, às vezes, deixa semente para trás.'],
    [1, 'Como é o tempo por aqui?', 'Quando chove, a terra agradece e a fogueira reclama. Ponha um teto nela se quiser brasa de manhã.'],
    [3, 'Você conhece o minerador?', 'Bom sujeito. Cheira a fumaça e acha que sol faz mal. Trocamos pão por carvite desde que me lembro.']],
  minerador: [
    [0, 'O que tem lá embaixo?', 'Galerias antigas, corda pendurada, baú esquecido e coisa que não gosta de visita. Desça com luz.'],
    [0, 'De quem são as ruínas?', 'Da primeira leva da frota. Fizeram casa de tijolo, depois o Véu rachou e sobrou o que você vê.'],
    [1, 'Esse meu traje aguenta?', 'Aguenta mais do que parece. Trate a broca bem e reforce a armadura: a sombra deixa essência, e ela serve para isso.'],
    [3, 'Você conhece o fazendeiro?', 'Gente boa. Fala com planta, mas faz o melhor pão deste lado da lua. Não conte que eu disse.']],
};
// Informações úteis, uma por vez.
const DICAS = {
  fazendeiro: ['Semente cai do capim. Are a relva com o arador ou a enxada e plante.', 'O regador enche quando você o usa na água. Canteiro molhado rende melhor.', 'Adubo é semente com carne crua. Vai no canteiro antes de a planta brotar.',
    'Colha a planta madura e o canteiro já fica replantado.', 'Três trigálios fazem um pão, sem precisar de bancada.', 'Carne e peixe assados enchem muito mais. Uma fogueira resolve.', 'Essência de sombra com três bagas vira elixir de vigor.', 'Quer macieira? A muda eu troco por felpa.'],
  minerador: ['Carvite e cuprel saem com a broca Mk I. Ferrite pede a Mk II, prisma a Mk III e adamante a Mk IV.', 'Prisma só abaixo do nível 15. Olhe o Y no canto da tela.', 'Adamante fica quase no fundo do mundo, entre os níveis 2 e 12.',
    'Cascudo tem casca grossa: a broca resolve, a lâmina mal arranha.', 'Se o laser travar, aperte R quando o risco passar no verde.', 'Painel solar dorme à noite. Para descer fundo, leve uma célula reserva.', 'Marque a entrada da mina com uma fogueira: o mapa deixa viajar entre elas.', 'Lanterna na mão esquerda, com F, ilumina e deixa a outra mão livre.'],
};
const SAUDACOES = {
  fazendeiro: ['Colheita boa vale coisa boa.', 'Olha quem brotou por aqui.', 'Chegou na hora: acabei de separar as sementes.', 'Terra úmida, barriga cheia. Do que precisa?', 'Ainda inteiro? Então o Véu gosta de você.'],
  minerador: ['Do fundo da terra eu entendo.', 'Pisa leve, que o chão aqui é oco.', 'Se veio atrás de minério, veio no lugar certo.', 'Mais um dia sem desabar. Fala.', 'Esse traje brilha demais para uma mina.'],
};
const assuntos = tipo => [...CONVERSAS.map(c => [c[0], c[1], c[tipo === 'fazendeiro' ? 2 : 3]]), ...PROPRIAS[tipo]];
const sementeDe = k => [...k].reduce((s, c) => s + c.charCodeAt(0), 0);
function saudacao(p, k) {
  const f = p.tipo === 'fazendeiro';
  if (J.clima?.i > .5) return f ? 'Chuva boa! Entre antes que molhe as ideias.' : 'Chuva lá em cima, goteira lá embaixo.';
  if (J.t > .4) return f ? 'O sol está baixando. Seja rápido, que já vou recolher.' : 'Quase noite. Negócio rápido e cada um para o seu canto.';
  if ((p.trocas || 0) >= AMIGO && J.dia % 2) return f ? 'Meu freguês preferido! Guardei um preço bom.' : 'Para você o preço é de amigo, você sabe.';
  return SAUDACOES[p.tipo][(sementeDe(k) + J.dia) % SAUDACOES[p.tipo].length];
}
// Até quatro perguntas por vez, as que você ainda não ouviu primeiro.
function paginaDe(p) {
  const ouviu = p.ouviu || [], todas = assuntos(p.tipo).map((a, x) => [a, x]).filter(([a]) => a[0] <= (p.trocas || 0)).map(([, x]) => x);
  // Intercala os assuntos comuns com os que só este mercador conta.
  const vez = x => x < CONVERSAS.length ? x * 2 : (x - CONVERSAS.length) * 2 + 1; todas.sort((a, b) => vez(a) - vez(b));
  return [...todas.filter(x => !ouviu.includes(x)), ...todas.filter(x => ouviu.includes(x))];
}
function dica(k) {
  const p = postoDe(k), l = DICAS[p.tipo]; J.tela.dica = l[(sementeDe(k) + (p.dicas = (p.dicas || 0) + 1)) % l.length]; J.tela.falou = 'dica'; J.mudou = true; Som.tom(p.tipo === 'minerador' ? 170 : 260, p.tipo === 'minerador' ? 130 : 330, .16, .12, 'triangle'); telaTroca(k);
}
// Conversas sobre o mundo. Cada item: [trocas necessárias, pergunta, resposta do fazendeiro, resposta do minerador].
const CONVERSAS = [
  [0, 'Onde eu caí?',
    'Numa lua, forasteiro. Aquele gigante de anéis no céu é quem manda aqui; a gente só gira em volta dele. Chamamos de Terravéu.',
    'Numa rocha que gira em volta do grandão dos anéis. Por baixo é pedra, cristal e lava. Por cima, o Véu.'],
  [0, 'O que é o Véu?',
    'A luz que dança à noite. Minha avó dizia que ela segura o vazio lá fora. Sem ela, nem semente vingava.',
    'Um escudo. Ninguém daqui sabe quem acendeu. Só sei que antes ele não tinha rachaduras.'],
  [0, 'Por que a noite é tão perigosa?',
    'Escureceu, as coisas descem pelas rachaduras. Elas não gostam de claridade: cerque sua casa de luz e durma numa cama.',
    'No escuro elas brotam, de dia o sol as queima. Fogueira e lanterna são o que separa você de virar jantar. No subsolo é sempre noite.'],
  [1, 'Você viu minha cápsula cair?',
    'Vi um risco no céu, bem onde o Véu está mais fino. Ninguém chega por ali... quase ninguém.',
    'Senti o chão tremer. Essa lataria é igual à das ruínas antigas. Você caiu como os nossos avós caíram.'],
  [1, 'Quem são vocês?',
    'Netos da frota. Os velhos caíram aqui, perderam as naves e aprenderam a plantar. A gente ficou.',
    'Filhos de quem sobreviveu à queda. Uns foram para a terra, eu fui para o fundo dela.'],
  [3, 'O que vocês não contam a ninguém?',
    'Que o Guardião não começou como inimigo. Os antigos diziam que ele remendava o Véu. Alguma coisa mudou.',
    'Nas noites em que o Guardião aparece, as rachaduras param de crescer. Pense bem antes de derrubar ele.'],
];
function perguntar(k, n) {
  const p = postoDe(k), a = assuntos(p.tipo)[n]; if (!a || a[0] > (p.trocas || 0)) return;
  J.tela.falou = n; (p.ouviu || (p.ouviu = [])).includes(n) || p.ouviu.push(n); J.mudou = true; Som.tom(p.tipo === 'minerador' ? 170 : 260, p.tipo === 'minerador' ? 130 : 330, .16, .12, 'triangle'); telaTroca(k);
}
// Anoiteceu com a conversa aberta: o posto fecha.
function fecharPosto() { fecharTela(); travar(); recado('Escureceu: o mercador se recolheu. Volte quando o sol nascer.'); }
const postos = () => J.g.estruturasPerto(J.j.p[0], J.j.p[2]).filter(e => MERCADORES[e.tipo]);
const lugarDe = e => [e.x + .5, e.h + 1, e.z + .5];
const caixaMercador = e => { const [x, y, z] = lugarDe(e); return [x - .4, y, z - .4, x + .4, y + 1.9, z + .4]; };
function mercadorNaMira() {
  const o = olho(), f = frente(); let achou = null, t = 4.5;
  for (const e of postos()) { const h = raioCaixa(o, f, caixaMercador(e)); if (h && h.t < t) { t = h.t; achou = e; } }
  return achou;
}
// Quem você já viu fica no mapa maior. Só o favorito vai também para o minimapa e a bússola.
const AMIGO = 3;
const chavePosto = p => p.p[0] + ',' + p.p[2];
const meusPostos = () => J.j.postos || (J.j.postos = []);
const postoDe = k => meusPostos().find(p => chavePosto(p) === k);
const favorito = () => J.j.postoFav ? postoDe(J.j.postoFav) : null;
function registrarPosto(e) {
  const k = e.x + ',' + e.z; if (!postoDe(k)) { meusPostos().push({ p: [e.x, e.h, e.z], tipo: e.tipo }); J.mudou = true; recado(`${MERCADORES[e.tipo].n} encontrado: marcado no mapa`); Som.tom(660, 990, .2, .15, 'triangle'); }
  return k;
}
function lembrarPostos() {
  for (const e of postos()) if (Math.hypot(e.x - J.j.p[0], e.z - J.j.p[2]) <= 30 && Math.abs(e.h - J.j.p[1]) <= 20) registrarPosto(e);
}
function favoritar(k) { J.j.postoFav = J.j.postoFav === k ? null : k; J.mudou = true; Som.tom(520, 780, .1, .14, 'triangle'); }
const botaoFavorito = k => `<button class="favorito${J.j.postoFav === k ? ' on' : ''}" data-favorito="${k}" aria-pressed="${J.j.postoFav === k}">${J.j.postoFav === k ? '★ Favorito' : '☆ Favoritar'}</button>`;
const PELE = hex('#d99a72').map(v => v * v), PALHA = hex('#e0c060').map(v => v * v), CAMISA = hex('#4f8a4a').map(v => v * v), MACACAO = hex('#3d5f9a').map(v => v * v),
  COLETE = hex('#8a5a32').map(v => v * v), CALCA = hex('#4a4458').map(v => v * v), CAPACETE = hex('#e8a33a').map(v => v * v), BARBA = hex('#6b4a36').map(v => v * v), ESCURO = [.02, .015, .03],
  NARIZ = PELE.map(v => v * .82), BOLSO = MACACAO.map(v => v * 1.35);
// Peças: x, y, z, largura, altura, fundo, cor, redondo. A frente é +z.
const CORPO = (tronco, braco, perna) => [
  ...[-1, 1].flatMap(s => [[s * .147, .095, .035, .26, .19, .34, ESCURO, .3], [s * .147, .4, 0, .22, .5, .27, perna],
    [s * .37, .915, 0, .2, .54, .23, braco, .3], [s * .37, .57, .01, .17, .16, .19, PELE, .35], [s * .113, 1.45, .212, .085, .1, .03, ESCURO]]),
  [0, .91, 0, .54, .6, .32, tronco], [0, 1.41, 0, .49, .42, .42, PELE], [0, 1.37, .235, .09, .08, .07, NARIZ, .35]];
const TRAJE = {
  fazendeiro: [...CORPO(CAMISA, CAMISA, MACACAO), [0, .77, .095, .56, .35, .19, MACACAO], [0, .65, 0, .56, .1, .34, MACACAO], [-.165, 1.07, .157, .085, .26, .045, MACACAO], [.165, 1.07, .157, .085, .26, .045, MACACAO],
    [0, .8, .187, .3, .21, .05, BOLSO, .35], [0, 1.6, 0, .92, .095, .8, PALHA, .5], [0, 1.69, 0, .52, .1, .46, MACACAO], [0, 1.8, 0, .5, .15, .44, PALHA, .35]],
  minerador: [...CORPO(BARBA, COLETE, CALCA), [0, .665, 0, .57, .09, .36, ESCURO], [-.25, .95, 0, .06, .5, .34, COLETE], [.25, .95, 0, .06, .5, .34, COLETE],
    [-.133, .83, .17, .18, .17, .05, COLETE, .35], [.133, .83, .17, .18, .17, .05, COLETE, .35], [0, 1.25, .2, .36, .17, .08, BARBA, .3],
    [0, 1.6, .02, .67, .09, .62, CAPACETE, .45], [0, 1.74, 0, .55, .23, .5, CAPACETE, .45], [0, 1.72, .255, .17, .17, .06, ESCURO, .3]],
};
function desenharMercadores(t) {
  if (J.tela?.t === 'troca') { if (!atendem()) fecharPosto(); else encarar(); }
  if (!atendem()) return;
  for (const e of postos()) {
    if (Math.hypot(e.x - J.j.p[0], e.z - J.j.p[2]) > 70 || !J.m.chunk(e.x >> 4, e.z >> 4)) continue;
    const [x, y, z] = lugarDe(e), perto = Math.hypot(x - J.j.p[0], z - J.j.p[2]) < 9, giro = perto ? Math.atan2(J.j.p[0] - x, J.j.p[2] - z) : 0;
    const luz = luzEm([x, y + 1.2, z]); monta(mA, x, y + Math.sin(t * 1.6 + e.x) * .012, z, 0, giro, 0, 1, 1, 1);
    for (const [a, b, c, sx, sy, sz, cor, redondo = .2] of TRAJE[e.tipo]) { monta(mB, a, b, c, 0, 0, 0, sx, sy, sz); mB.premultiply(mA); R.peca(mB, cor, luz, { redondo }); }
    if (e.tipo === 'minerador') { monta(mB, 0, 1.72, .295, 0, 0, 0, .095, .095, .04); mB.premultiply(mA); R.peca(mB, [2, 1.7, .8], [15, 0, 0], { redondo: .5, brilho: 1 }); }
  }
}
const nomesMercadores = () => postos().filter(e => Math.hypot(e.x - J.j.p[0], e.z - J.j.p[2]) < 9).map(e => [atendem() ? `${MERCADORES[e.tipo].n} · clique direito` : `${MERCADORES[e.tipo].n} · volta ao amanhecer`, e.x + .5, e.h + 3.25, e.z + .5]);
function usadas() { const j = J.j; if (j.trocas?.dia !== J.dia) j.trocas = { dia: J.dia, n: {} }; return j.trocas.n; }
// Amigo mercador paga cerca de 25% a menos nas ofertas que pedem 4 unidades ou mais.
const preco = (p, q) => (p.trocas || 0) >= AMIGO && q >= 4 ? Math.round(q * .75) : q;
// Diálogo cinematográfico: a câmera vira para o mercador, a fala aparece embaixo e as respostas em lista.
const POSTO = { fazendeiro: ['Posto da lavoura', 'O fazendeiro limpa a terra das mãos e ergue os olhos para você.'], minerador: ['Posto de mineração', 'O minerador apoia a picareta e mede você de cima a baixo.'] };
function telaTroca(k) {
  const p = postoDe(k), m = MERCADORES[p.tipo], T = J.tela, n = usadas(), trocas = p.trocas || 0, amigo = trocas >= AMIGO, vendo = T.aba === 'trocas';
  const i = T.falou, ouviu = p.ouviu || [], lista = assuntos(p.tipo), falta = lista.map(a => a[0]).filter(n => n > trocas).sort((a, b) => a - b)[0];
  if (!T.lista || T.confianca !== trocas) { T.lista = paginaDe(p); T.pagina = 0; T.confianca = trocas; }
  T.ola ??= saudacao(p, k); const paginas = Math.ceil(T.lista.length / 4), daVez = T.lista.slice(T.pagina * 4, T.pagina * 4 + 4);
  const fala = vendo ? `Veja o que eu tenho. O estoque volta a cada dia.` : i === undefined ? T.ola + ' O que quer saber?' : i === 'dica' ? T.dica : lista[i][2];
  const opcao = (dado, texto, classe = '') => `<button class="opcao ${classe}" ${dado}><kbd></kbd>${texto}</button>`;
  const fig = (item, q, antes) => `<span class="troca-item"><img src="${icone(item)}" alt=""><span>${antes > q ? `<s>${antes}×</s> ` : ''}<b>${q}×</b> ${esc(itens[item].n)}</span></span>`;
  const ofertas = !vendo ? '' : `<div class="ofertas">${m.ofertas.map(([de, q, para, r, max], o) => {
    const custo = preco(p, q), tem = contar(J.j.inv, de), resta = max - (n[k + ':' + o] || 0);
    return `<button class="oferta" data-troca="${o}" ${tem >= custo && resta > 0 ? '' : 'disabled'}>${fig(de, custo, q)}<i>→</i>${fig(para, r)}<small>${resta > 0 ? `você tem ${tem} · restam ${resta}` : 'esgotado hoje'}</small></button>`;
  }).join('')}</div>`;
  const opcoes = vendo ? opcao('data-ver="conversa"', 'Voltar à conversa') : daVez.map(x => opcao(`data-pergunta="${x}"`, lista[x][1], x === i ? 'on' : ouviu.includes(x) ? 'ouvida' : '')).join('') + (paginas > 1 ? opcao('data-outros', 'Outros assuntos') : '') + opcao('data-dica', 'Tem alguma dica?', i === 'dica' ? 'on' : '') + opcao('data-ver="trocas"', 'Vamos negociar', 'troca-ir');
  $('#tela').innerHTML = `<div class="dialogo${vendo ? ' negociando' : ''}" style="--npc:${m.cor}">
    <header class="quem"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="${ICONES[m.icone] || m.icone}" fill="currentColor"/></svg><div><h2>${m.n}</h2><small>${POSTO[p.tipo][0]}</small>
      <p class="amizade${amigo ? ' on' : ''}" aria-label="Confiança ${Math.min(trocas, AMIGO)} de ${AMIGO}">${Array.from({ length: AMIGO }, (_, x) => `<i class="${x < trocas ? 'cheio' : ''}"></i>`).join('')}<span>${amigo ? 'Amigo mercador · 25% de desconto' : 'Confiança'}</span></p></div></header>
    <div class="cantos">${botaoFavorito(k)}<button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></div>
    ${ofertas}
    <section class="conversa" aria-live="polite">
      ${vendo ? '' : i === undefined ? `<p class="narra">${POSTO[p.tipo][1]}</p>` : `<p class="eu"><b>Você</b>${i === 'dica' ? 'Tem alguma dica?' : lista[i][1]}</p>`}
      <p class="fala" aria-label="${esc(fala)}"></p>
      <div class="perguntas">${opcoes}${opcao('data-acao="fechar"', 'Até a próxima')}</div>
      ${!vendo && falta !== undefined ? `<small class="dica">${falta >= AMIGO ? 'Vire Amigo mercador' : 'Faça uma troca'} para ganhar confiança e perguntar mais.</small>` : ''}
    </section></div>`;
  document.body.classList.add('emDialogo');
  $('#tela').querySelectorAll('.opcao kbd').forEach((e, x) => { e.textContent = x + 1; });
  digitar(fala);
}
// A fala é escrita aos poucos; o resto já ocupa o lugar, para nada pular na tela.
let relFala = 0;
function digitar(texto) {
  clearInterval(relFala); const T = J.tela; let c = T.dito === texto ? texto.length : 0; T.dito = texto;
  const pinta = () => { const e = $('#tela .fala'); if (!e) return clearInterval(relFala); e.innerHTML = `<span>${esc(texto.slice(0, c))}</span><span class="resto">${esc(texto.slice(c))}</span>`; if (c >= texto.length) clearInterval(relFala); else c += 2; };
  T.terminar = () => { c = texto.length; pinta(); }; pinta(); if (c < texto.length) relFala = setInterval(pinta, 22);
}
// A câmera se volta para o mercador; na negociação ele fica à esquerda, abrindo espaço para a lista.
function encarar() {
  const p = postoDe(J.tela.k), o = olho(), dx = p.p[0] + .5 - o[0], dz = p.p[2] + .5 - o[2], dy = p.p[1] + 2.05 - o[1], j = J.j;
  const giro = Math.atan2(-dx, -dz) - (J.tela.aba === 'trocas' ? .42 : 0) - j.yaw;
  j.yaw += Math.atan2(Math.sin(giro), Math.cos(giro)) * .09; j.pit += (Math.atan2(dy, Math.hypot(dx, dz)) - .2 - j.pit) * .09;
}
addEventListener('keydown', e => { if (J.tela?.t !== 'troca') return; const n = /^(Digit|Numpad)([1-9])$/.exec(e.code); if (n) $('#tela').querySelectorAll('.opcao')[n[2] - 1]?.click(); });
function trocar(k, i) {
  const p = postoDe(k), [de, q, para, r, max] = MERCADORES[p.tipo].ofertas[i], n = usadas(), custo = preco(p, q); if (contar(J.j.inv, de) < custo || (n[k + ':' + i] || 0) >= max) return;
  tirar(J.j.inv, de, custo); const sobra = guardar(J.j.inv, novo(para, r)); if (sobra) soltar(novo(para, sobra), [J.j.p[0], J.j.p[1] + 1, J.j.p[2]]);
  n[k + ':' + i] = (n[k + ':' + i] || 0) + 1; p.trocas = (p.trocas || 0) + 1; conta('trocas'); J.mudou = true; Som.tom(520, 880, .15, .16, 'triangle');
  if (p.trocas === AMIGO) { recado(`Agora você é Amigo mercador do ${MERCADORES[p.tipo].n}`); [523, 659, 880].forEach((f, a) => Som.tom(f, f, .3, .18, 'triangle', a * .1)); }
  telaTroca(k);
}
$('#tela').addEventListener('click', e => {
  const f = e.target.closest('[data-favorito]'); if (f) { favoritar(f.dataset.favorito); return J.tela.t === 'troca' ? telaTroca(J.tela.k) : telaMapa(); }
  if (e.target.closest('.conversa .fala')) return J.tela.terminar?.();
  const v = e.target.closest('[data-ver]'); if (v && J.tela?.t === 'troca') { J.tela.aba = v.dataset.ver; Som.tom(380, 520, .08, .1, 'triangle'); return telaTroca(J.tela.k); }
  if (J.tela?.t === 'troca' && e.target.closest('[data-dica]')) return dica(J.tela.k);
  if (J.tela?.t === 'troca' && e.target.closest('[data-outros]')) { J.tela.pagina = (J.tela.pagina + 1) % Math.ceil(J.tela.lista.length / 4); Som.tom(380, 520, .08, .1, 'triangle'); return telaTroca(J.tela.k); }
  const q = e.target.closest('[data-pergunta]'); if (q && J.tela?.t === 'troca') return perguntar(J.tela.k, +q.dataset.pergunta);
  const b = e.target.closest('[data-troca]'); if (b && J.tela?.t === 'troca') trocar(J.tela.k, +b.dataset.troca);
});
// Um baú de mina já aberto continua existindo mesmo que a geração atual não o coloque mais ali.
function preservarBaus() {
  for (const [k, c] of J.cont) {
    if (c.t !== 'bau' || c.slots.length !== 24) continue; const [x, y, z] = k.split(',').map(Number); if (y > 30) continue;
    const ch = chave(x >> 4, z >> 4), i = x & 15 | (z & 15) << 4 | y << 8; if (!J.ed.has(ch)) J.ed.set(ch, new Map()); if (!J.ed.get(ch).has(i)) J.ed.get(ch).set(i, B.bau);
  }
}
