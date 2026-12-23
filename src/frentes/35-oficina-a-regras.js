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
  if (antes) req.push({ tipo: 'antes', t: antes, ok: OF_feito(o, antes) }); req.push({ tipo: 'reparo', n: ctx.pede, ok: ctx.livre || ctx.reparo >= ctx.pede });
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
