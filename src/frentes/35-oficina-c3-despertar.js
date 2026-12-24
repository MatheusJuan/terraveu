/* ====================== OFICINA: O PRIMEIRO DIA DO AUTÔMATO ====================== */
// Recém-montado, ele acorda na estação de energia que já existe: carrega, abre os olhos, testa as juntas, faz uma primeira tarefa curta e espera um nome. Só então trabalha.
// r.com = { f: fase, t: segundos nela } vai no salvamento do robô. Robô que já existia não tem r.com, e nada disto roda para ele.
const OF_novoDespertar = () => ({ f: 'carga', t: 0 }), OF_DESPERTO = 25, OF_FASES = ['carga', 'olhos', 'juntas', 'estreia', 'nome'];
// Movimentos do teste de juntas: as ações que cada um já sabe posar, sem efeito no mundo.
const OF_GESTOS = { semeador: ['regar', 'colher'], lenhador: ['cortar', 'mudar'], escavador: ['minerar'], carregador: ['pegar', 'entregar'], pescador: ['juntar'], construtor: ['assentar'], cuidador: ['tosar'], explorador: [], sentinela: [] };
RO_ACOES.estreia = { cima: true, alc: 1.2, dur: 1.4, gasto: 0, durante(r, f, dt) { if (Math.random() < dt * 14) part(r.p[0] + sorte(-.25, .25), r.p[1] + .5, r.p[2] + sorte(-.25, .25), [.5, 2.2, 1.7], { v: [sorte(-.5, .5), sorte(.6, 1.6), sorte(-.5, .5)], vida: .6, tam: .05, g: 2, brilho: 1.4 }); }, fim() {} };
function OF_faseSegue(r, f) { r.com = { f, t: 0 }; r.tarefa = null; r._.rk = null; r._.rota = null; J.mudou = true; }
// Primeira tarefa: a do ofício, se já houver o que fazer; senão, um passeio curto até o lado da estação.
function OF_primeira(r) {
  const T = RO_TIPOS[r.t], q = !T.semInicio && !T.acompanha && (!T.precisaArea || r.area) ? T.decidir(r) : null; if (q && typeof q === 'object') return q;
  const [x, y, z] = r.e; for (const d of [3, 2, 4]) for (const [a, c] of RO_LADOS) { const p = [x + a * d, y, z + c * d]; if (RO_livre(r, ...p) && RO_pisa(...p) && RO_livre(r, p[0], y + 1, p[2])) return { a: 'estreia', p }; } return null;
}
function OF_desperta(r, dt) {
  const c = r.com, v = r._; c.t += dt; r.anda = 0; if (!r.lig) return RO_estado(r, 'desligado');
  if (c.f === 'carga') { // sem energia ele continua dormindo, sem prazo
    const veio = RO_puxar(r, Math.min(RO_CARGA * dt, RO_BAT - r.bat)); r.bat += veio; v.semT = veio > 0 ? 0 : (v.semT || 0) + dt; if (veio > 0 && r.est !== 'carregando') RO_som(r.p, g => efeito('recarga', g)); RO_estado(r, v.semT > 1.5 ? 'sem_energia' : 'carregando');
    if (r.bat >= OF_DESPERTO && c.t > 2.2 && veio > 0) OF_faseSegue(r, 'olhos'); return; // a carga que veio da montagem não dispensa a estação
  }
  if (c.f === 'olhos') { if (c.t - dt < .5 && c.t >= .5) RO_som(r.p, g => efeito('opcao', g)); RO_estado(r, c.t < .5 || c.t > .75 && c.t < .95 ? 'desligado' : c.t < 1.7 ? 'esperando' : 'trabalhando'); if (c.t > 2.4) OF_faseSegue(r, 'juntas'); return; } // abre, pisca de sono, abre de vez e sorri
  if (c.f === 'juntas') { const g = OF_GESTOS[r.t] || [], i = Math.floor(c.t / 1.5); RO_estado(r, 'trabalhando'); if (i >= g.length + 1) return OF_faseSegue(r, 'estreia'); if (r.tarefa?.a !== g[i]) { r.tarefa = g[i] ? { a: g[i], f: 1, t: 0, dur: 9 } : null; RO_som(r.p, q => efeito('botao', q)); } r.yaw += Math.sin(c.t * 2.1) * dt * .9; return; }
  if (c.f === 'estreia') {
    if (!c.foi) { r.tarefa = OF_primeira(r); c.foi = true; if (!r.tarefa) return OF_faseSegue(r, 'nome'); RO_estado(r, 'trabalhando'); }
    if (r.tarefa && c.t < 20) { RO_executar(r, dt); if (r.est === 'bloqueado') r.tarefa = null; return; } if (!RO_naDoca(r) && c.t < 40) { r.tarefa = { a: 'voltar' }; c.t = Math.max(c.t, 20.01); RO_estado(r, 'voltando'); if (RO_ir(r, r.tarefa, dt) === 'bloqueado') r.p = RO_doca(r); return; } r.p = RO_doca(r); return OF_faseSegue(r, 'nome');
  }
  RO_estado(r, 'esperando'); if (c.avisou) return; c.avisou = true; const perto = RO_dist(...r.p, J.j.p) < 9; efeito('missao'); if (perto && J.estado === 'jogo') abrirTela('robo', r.k); else recado(`${RO_TIPOS[r.t].n} acordou. Vá até ele e dê um nome`);
}
// O nome, e com ele o primeiro dia de trabalho. Em branco, fica o nome do tipo.
function OF_batiza(r, nome) { const n = nome.trim().slice(0, 16); if (n) r.nome = n; delete r.com; r._.pensa = .3; J.mudou = true; efeito('placa'); recado(`${n || RO_TIPOS[r.t].n} começou a trabalhar${RO_TIPOS[r.t].semInicio ? '. Marque a área na tela dele' : RO_marcasDe(RO_TIPOS[r.t]).includes('de') ? '. Escolha origem e destino na tela dele' : ''}`); }
document.head.append(el('style', '', `.of-nome{display:flex;gap:16px;align-items:center}.of-nome img{width:96px;height:96px;border-radius:16px;background:radial-gradient(circle at 50% 35%,rgba(127,200,240,.22),rgba(14,21,32,.45));border:1px solid var(--linha)}.of-nome p{margin:0;font-size:13.5px;color:var(--fraco)}`));
function OF_telaNome(r) {
  const n = RO_TIPOS[r.t].n; $('#tela').innerHTML = `<div class="painel placa"><header class="topo-tela"><h2>${n} acordou</h2><span></span><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header><div class="of-nome"><img src="${icone('robo_' + r.t)}" alt=""><p>Dê um nome a ele para o trabalho começar. Se preferir, deixe em branco.</p></div><form id="escrever"><input id="nomeRobo" maxlength="16" autocomplete="off" placeholder="${n}" aria-label="Nome do robô"><button class="mini">Começar</button></form><div hidden><div class="ficha"></div><small id="ocupado"></small></div></div>`;
  $('#escrever').onsubmit = e => { e.preventDefault(); if (r.com) OF_batiza(r, $('#nomeRobo').value); fecharTela(); travar(); }; $('#nomeRobo').focus();
}
