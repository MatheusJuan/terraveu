/* ---------- painel da arena dos inimigos do Véu: só existe na prévia, colado por montar.cjs ---------- */
{
  const caixa = document.createElement('div'); caixa.id = 'revisao'; const NOME = 'Arena do Véu', A = [25, 1], R_ = 17; let fixo = null, imune = false, soltos_ = false, vel = 1, Y = null;
  const b = (r, v, n) => `<button data-r="${r}" data-v="${v}">${n}</button>`, FEITOS = IN_NO_JOGO, QUEM = { vigia: 'Sentinela prismática', vulto: 'Espreitador espectral', cisma: 'Fragmento vivo', arauto: 'Arauto' };
  caixa.innerHTML = `<style>#revisao{position:fixed;right:14px;top:14px;z-index:35;width:300px;max-height:calc(100vh - 28px);overflow:auto;padding:12px 14px;border-radius:14px;background:#120f22ee;color:#ece8fa;font:13px/1.35 system-ui,sans-serif}#revisao header{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:15px}#revisao h4{margin:10px 0 5px;font-size:12px;color:#c9b2ff}#revisao .l{display:flex;flex-wrap:wrap;gap:5px}#revisao button{border:0;border-radius:8px;padding:6px 9px;background:#2c2548;color:inherit;font:inherit;cursor:pointer}#revisao button:hover{background:#3d3365}#revisao button.on{background:#a884f5;color:#160c2c}#revisao button:focus-visible{outline:2px solid #c9b2ff}#revisao p{margin:9px 0 0;color:#bdb4d8}#revisao[data-fechado]{width:auto;padding:6px 10px;opacity:.75}#revisao[data-fechado]>*:not(header),#revisao[data-fechado] header span{display:none}</style>
    <header><span>Inimigos do Véu</span><button data-r="painel"><kbd>P</kbd></button></header>
    <h4>Chamar</h4><div class="l">${FEITOS.map(k => b('chama', k, QUEM[k])).join('')}${FEITOS.length > 1 ? b('todos', '', FEITOS.length === 4 ? 'Os quatro juntos' : 'Todos juntos') : ''}</div>
    <div class="l" style="margin-top:5px">${FEITOS.includes('arauto') ? b('corte', '', 'Arauto com três aliados') : ''}${b('atuais', '', 'Hostis atuais ao lado')}${b('limpa', '', 'Limpar a arena')}</div>
    <h4>Luta</h4><div class="l">${b('imune', '', 'Não me ferir')}${b('kit', '', 'Equipar')}${b('cura', '', 'Curar')}</div>
    <h4>Velocidade</h4><div class="l">${b('vel', 1, 'Real')}${b('vel', .5, 'Metade')}${b('vel', .2, 'Bem lenta')}</div>
    <h4>Hora</h4><div class="l">${b('hora', .75, 'Noite')}${b('hora', .5, 'Entardecer')}${b('hora', .2, 'Dia (o sol os desfaz)')}</div>
    <h4>Mundo</h4><div class="l">${b('arena', '', 'Voltar à arena')}${b('soltos', '', 'Deixar nascer sozinhos')}</div><p></p>`; document.body.append(caixa);
  const fala = t => { caixa.querySelector('p').textContent = t; };
  // Laje de pedra com anéis de basalto e quatro pilares, para se cobrir. Fica gravada no mundo da prévia.
  function erguer() {
    const [X, Z] = A, y = Y - 1; for (let a = -R_; a <= R_; a++) for (let c = -R_; c <= R_; c++) { const d = Math.hypot(a, c); if (d > R_) continue; for (let q = 16; q > 0; q--) if (J.m.get(X + a, y + q, Z + c)) por(X + a, y + q, Z + c, 0, false); for (let q = -3; q <= 0; q++) por(X + a, y + q, Z + c, q ? B.pedra : [2, 9, 16].some(r => Math.abs(d - r) < .5) ? B.basalto : acaso(7, X + a, Z + c) < .8 ? B.tijolo : B.pedra, false); }
    for (const [a, c] of [[7, 5], [-7, 5], [7, -6], [-7, -6]]) for (let q = 1; q <= 3; q++) for (const [i, k] of [[0, 0], [1, 0]]) por(X + a + i, y + q, Z + c + k, q === 3 ? B.basalto : B.tijolo, false);
  }
  function mundo(faz) {
    const pronto = () => { if (!J.pronto || !J.j) return setTimeout(pronto, 120); if (Y === null) { Y = J.g.coluna(...A).h + 1; if (J.m.get(A[0] + 2, Y - 1, A[1]) !== B.basalto) erguer(); } J.t = .75; faz?.(); };
    if (J.j) return pronto(); const s = ler('mundos', []).find(w => w.nome === NOME); if (s) carregar(s.id); else criarMundo(NOME, '2024', 1); OP.guia = 0; J.clima.chove = false; J.clima.t = 1e9; const [x, z] = A; J.chegada = [x, J.g.coluna(x, z).h + 1, z + 9]; Object.assign(J.j, { p: [x + .5, J.g.coluna(x, z).h + 1.2, z + 9.5], v: [0, 0, 0], yaw: 0, pit: -.05, inv0: 3 }); J.lista = null; J.pronto = false; pronto();
  }
  const chama = (k, x, z) => { const m = criarMob(k, [A[0] + x + .5, Y + .02, A[1] + z + .5]); m.previa = true; m.yaw = m.alvoYaw = Math.atan2(m.p[0] - J.j.p[0], m.p[2] - J.j.p[2]); return m; }, limpa = () => { if (Math.hypot(J.j.p[0] - A[0], J.j.p[2] - A[1]) > 10.5 || Math.abs(J.j.p[1] - Y) > 3) volta(); for (const m of MG.ativas) MG_encerra(m); J.mobs = J.mobs.filter(m => !m.previa && !m.parte); };
  function volta() { Object.assign(J.j, { p: [A[0] + .5, Y + .1, A[1] + 7.5], v: [0, 0, 0], yaw: 0, pit: -.05, pico: Y }); } // o feixe empurra: quem saiu do meio volta, para o próximo inimigo o ver
  const LUGAR = { vigia: [0, -7], vulto: [5, -5], cisma: [-4, -5], arauto: [0, -11] };
  const FAZ = {
    painel() { fixo = caixa.hasAttribute('data-fechado'); }, chama(k) { mundo(() => { limpa(); chama(k, ...LUGAR[k]); fala(BICHOS[k][0]); }); }, todos() { mundo(() => { limpa(); for (const k of FEITOS) chama(k, ...LUGAR[k]); fala('Um de cada vez é o jeito mais fácil: comece por quem estiver mais perto.'); }); },
    corte() { mundo(() => { limpa(); chama('arauto', 0, -12); chama('espreita', -4, -7); chama('lascado', 4, -8); chama('cascudo', 0, -7); fala('O fio de luz mostra quem ele fortalece. Bater nele corta os três.'); }); },
    atuais() { mundo(() => { limpa(); const l = ['espreita', 'lascado', 'cascudo', 'escorpiao', 'lobo', 'aranha', ...FEITOS]; l.forEach((k, i) => { const m = chama(k, -9 + i * 18 / (l.length - 1), -6); m.d = Object.create(m.d, { ia: { value: () => true } }); m.yaw = m.alvoYaw = Math.PI; m.vitrine = true; }); fala('Parados, só para comparar o tamanho e o desenho.'); }); },
    limpa() { mundo(limpa); }, imune() { imune = !imune; }, cura() { if (J.j) { J.j.vida = 20; J.j.fome = 20; } }, vel(v) { vel = +v; }, hora(v) { mundo(() => { J.t = +v; }); }, soltos() { soltos_ = !soltos_; },
    kit() { mundo(() => { ['esp_ferro', 'estilingue', 'lasca', 'carne_assada', 'elixir', 'pedra'].forEach((k, i) => { if (itens[k]) J.j.inv[i + 1] = novo(k, itens[k].max > 1 ? Math.min(30, itens[k].max) : 1); }); J.j.veste = ['elmo_ferro', 'peito_ferro', 'bota_ferro'].map(k => novo(k)); fala('Lâmina e armadura de ferrite, estilingue, comida e pedra para se cobrir.'); }); },
    arena() { mundo(volta); },
  };
  const simula0 = simular; simular = dt => simula0(dt * vel); // só nesta cópia: câmera lenta
  caixa.addEventListener('click', e => { const q = e.target.closest('[data-r]'); if (!q) return; FAZ[q.dataset.r](q.dataset.v); if (q.dataset.r !== 'painel' && J.estado === 'pausa') $('[data-faz=seguir]').click(); });
  addEventListener('keydown', e => { if (e.code === 'Escape') fixo = null; if (!e.repeat && e.code === 'KeyP' && !e.target.matches?.('input')) FAZ.painel(); });
  setInterval(() => {
    caixa.toggleAttribute('data-fechado', fixo === null ? J.estado === 'jogo' || J.estado === 'tela' : !fixo); const on = (r, v) => { for (const q of caixa.querySelectorAll(`[data-r=${r}]`)) q.classList.toggle('on', typeof v === 'function' ? v(q.dataset.v) : v); }; on('imune', imune); on('soltos', soltos_); on('vel', v => +v === vel);
    if (J.j && imune) J.j.inv0 = Math.max(J.j.inv0 || 0, 1); if (J.j && !soltos_) J.mobs = J.mobs.filter(m => m.previa || m.parte || !m.d.mau); if (J.j) { J.clima.chove = false; J.clima.t = 1e9; }
    const p = caixa.querySelector('p'); if (!p.textContent) p.textContent = 'Escolha um inimigo. Esta prévia tem o próprio mundo e não toca nos seus. Esc solta o mouse para usar o painel; V troca a vista.';
  }, 120);
}
