// Painel de revisão do clima. Só existe na prévia: previa.cjs o cola numa cópia do jogo.
(() => {
  const espera = setInterval(() => { if (window.T?.CL && document.body.classList.contains('ok')) { clearInterval(espera); abrir(); } }, 100);
  function abrir() {
    const { J, R, OP, Nucleo: N } = T, $ = s => document.querySelector(s);
    // Lugares da semente 2024: x, z, giro.
    const LUGARES = [['Campina', 25, 1, -.8], ['Bosque rubro', -69, 19, .6], ['Praia', -58, 331, 1.75], ['Geada', -145, -84, -.9], ['Picos', -473, 173, 1.2], ['Dunas', 193, 1, .6], ['Pântano (não chove)', 217, 152, .6], ['Vulcão (não chove)', -347, -1298, .6]];
    let lugar = -1, fixo = null; // fixo: aberto ou fechado por P; sem ele, abre na pausa e se recolhe no jogo
    const caixa = document.createElement('div'); caixa.id = 'revisao';
    caixa.innerHTML = `<style>#revisao{position:fixed;right:14px;top:14px;z-index:35;width:312px;padding:12px 14px;border-radius:14px;background:#101826e8;color:#e8eef7;font:13px/1.35 system-ui,sans-serif}#revisao[data-fechado]{width:auto;padding:6px 10px}#revisao[data-fechado]{opacity:.72}#revisao[data-fechado]>*:not(.curto):not(header),#revisao[data-fechado] header span,#revisao:not([data-fechado]) .curto{display:none}#revisao[data-fechado]{display:flex;flex-direction:row-reverse;gap:10px;align-items:center}#revisao header{display:flex;justify-content:space-between;align-items:center;gap:10px;font-weight:700}#revisao h4{margin:8px 0 4px;font-size:12px;font-weight:600;color:#9db2cc}#revisao .l{display:flex;flex-wrap:wrap;gap:5px}#revisao button{font:inherit;padding:5px 9px;border:1px solid #ffffff2a;border-radius:8px;background:#ffffff14;color:inherit;cursor:pointer}#revisao button:hover{background:#ffffff2b}#revisao button.on{background:#ffb648;color:#1a2330;border-color:#ffb648}#revisao kbd{padding:0 5px;border-radius:4px;background:#ffffff22;font:inherit}#revisao p{margin:8px 0 0;color:#b9c7da}</style>
      <header><span>Revisão do clima</span><button data-r="painel"><kbd>P</kbd></button></header>
      <div class="curto"><kbd>Z</kbd> lugar <kbd>X</kbd> força do tempo <kbd>H</kbd> hora</div><h4>Lugar (<kbd>Z</kbd> próximo)</h4><div class="l">${LUGARES.map((l, i) => `<button data-r="lugar" data-v="${i}">${l[0]}</button>`).join('')}<button data-r="caverna">Caverna grande</button></div>
      <h4>Tempo (<kbd>X</kbd> passa pelas forças)</h4><div class="l"><button data-r="forca" data-v="0">Aberto</button><button data-r="forca" data-v="1">Força 1</button><button data-r="forca" data-v="2">Força 2</button><button data-r="forca" data-v="3">Força 3</button><button data-r="ja">Chegar já</button></div>
      <h4>Hora (<kbd>H</kbd> alterna)</h4><div class="l"><button data-r="hora" data-v=".2">Dia</button><button data-r="hora" data-v=".45">Tarde</button><button data-r="hora" data-v=".72">Noite</button></div>
      <h4>Abrigo</h4><div class="l"><button data-r="casa">Casa aqui</button><button data-r="salao">Salão alto aqui</button></div>
      <h4>Qualidade</h4><div class="l">${['baixa', 'media', 'alta', 'ultra'].map((q, i) => `<button data-r="qual" data-v="${q}">${['Baixa', 'Média', 'Alta', 'Ultra'][i]}</button>`).join('')}</div>
      <h4>Partículas no ar</h4><div class="l"><button data-r="part" data-v="1">Ligadas</button><button data-r="part" data-v="0">Desligadas</button></div><p></p>`;
    document.body.append(caixa);
    const topo = (x, z) => { for (let y = N.H - 1; y > 0; y--) { const v = J.m.get(x, y, z); if (N.SOLIDO[v] || N.NIVEL[v]) return y; } return 60; };
    // O mundo da revisão é criado uma vez, no modo Construtor, dentro do espaço da prévia.
    function mundo() {
      if (J.j) return true; const salvo = JSON.parse(localStorage.getItem('terraveu-previa-clima-153:mundos') || '[]').find(w => w.nome === 'Revisão do clima');
      if (salvo) T.carregar(salvo.id); else { T.criarMundo('Revisão do clima', '2024', 1, 1); J.dif = 0; } OP.guia = 0; J.t = .2; return true;
    }
    function levar(x, y, z, giro) { J.lista = null; J.pronto = false; $('#carga').hidden = false; $('#carga p').textContent = 'Viajando'; J.chegada = [x, y, z]; Object.assign(J.j, { p: [x + .5, y + .2, z + .5], v: [0, 0, 0], pico: y, yaw: giro, pit: -.04, barco: null, inv0: 2 }); }
    // Casa ou salão de tábua em volta do jogador, com uma porta larga para onde ele olha.
    function erguer(r, h) { if (!J.j) return; const [x, , z] = J.j.p.map(Math.floor), y = topo(x, z) + 1, f = [-Math.sin(J.j.yaw), -Math.cos(J.j.yaw)], fx = Math.abs(f[0]) > Math.abs(f[1]) ? Math.sign(f[0]) : 0, fz = fx ? 0 : Math.sign(f[1]), B = N.B; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let q = -1; q < h; q++) { const borda = Math.abs(a) === r || Math.abs(b) === r, frente = (fx ? a * fx : b * fz) === r, lado = Math.abs(fx ? b : a); T.por(x + a, y + q, z + b, q === -1 || q === h - 1 ? B.tabua : frente && lado < 2 && q < 3 ? 0 : borda ? B.tabua : 0, false); } Object.assign(J.j, { p: [x + .5, y + .01, z + .5], v: [0, 0, 0], pico: y }); }
    const F = {
      painel() { fixo = caixa.hasAttribute('data-fechado'); },
      lugar(v) { if (v === undefined) v = lugar + 1; lugar = +v % LUGARES.length; mundo(); const [, x, z, giro] = LUGARES[lugar]; levar(x, Math.max(J.g.coluna(x, z).h, N.MAR) + 1, z, giro); },
      caverna() { mundo(); lugar = -1; let c; for (let r = 0; r < 20 && !c; r++) c = J.g.cavernasPerto(r * 200, 0)[0] || J.g.cavernasPerto(-r * 200, 0)[0]; levar(Math.floor(c.pe[0]), Math.floor(c.pe[1]) + 1, Math.floor(c.pe[2]), .5); },
      forca(v) { mundo(); const c = J.clima, n = v === undefined ? (c.chove ? ((c.n || 1) + 1) % 4 : 1) : +v; c.chove = n > 0; if (n) c.n = n; c.t = 1e5; },
      ja() { mundo(); J.clima.i = J.clima.chove ? 1 : 0; },
      hora(v) { mundo(); J.t = +(v ?? (J.t < .4 ? .45 : J.t < .6 ? .72 : .2)); },
      casa() { erguer(3, 5); }, salao() { erguer(9, 24); },
      qual(v) { OP.qual = v; R.qualidade(v); J.lista = null; if (J.m) for (const c of J.m.c.values()) c.sujo = true; T.aplicarOpcoes(); },
      part(v) { OP.particulas = +v; },
    };
    // Um clique no painel volta para o jogo: a pausa só existe porque o mouse foi solto.
    caixa.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; F[b.dataset.r](b.dataset.v); if (b.dataset.r !== 'painel' && J.estado === 'pausa') $('[data-faz=seguir]').click(); });
    addEventListener('keydown', e => { if (e.code === 'Escape') fixo = null; if (e.repeat || e.target.matches?.('input,select') || J.estado === 'tela') return; const f = { KeyP: 'painel', KeyZ: 'lugar', KeyX: 'forca', KeyH: 'hora' }[e.code]; if (f && (J.j || f === 'painel')) F[f](); });
    setInterval(() => {
      const on = (r, v, s) => caixa.querySelector(`[data-r=${r}]${v === undefined ? '' : `[data-v="${v}"]`}`)?.classList.toggle('on', s);
      caixa.toggleAttribute('data-fechado', fixo === null ? J.estado === 'jogo' || J.estado === 'tela' : !fixo);
      LUGARES.forEach((_, i) => on('lugar', i, !!J.j && i === lugar)); for (const v of [0, 1, 2, 3]) on('forca', v, !!J.j && (J.clima.chove ? J.clima.n || 1 : 0) === v);
      for (const q of ['baixa', 'media', 'alta', 'ultra']) on('qual', q, R.nomeQ === q); for (const v of [0, 1]) on('part', v, +!!OP.particulas === v);
      caixa.querySelector('p').textContent = J.j ? `${Math.round(R.fps)} quadros por segundo, resolução ${Math.round(R.escala * 100)}%. Esc solta o mouse para usar o painel.` : 'Escolha um lugar para começar. Esta prévia tem os próprios mundos e não toca nos seus.';
    }, 250);
  }
})();
