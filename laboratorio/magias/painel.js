/* ---------- painel da galeria de magias: só existe na prévia, colado por montar.cjs ---------- */
{
  const caixa = document.createElement('div'); caixa.id = 'revisao'; const NOME = 'Galeria de magias', BRASA = { prende: [1.25, .3, .05], fere: [1.3, .72, .12], saida: [.5, 1.05, .8], nucleo: [1.9, 1.45, .9] };
  let fixo = null, vel = 1, luz = true, contra = false, brasa = false, repete = null, falta = 0; const b = (r, v, n) => `<button data-r="${r}" data-v="${v}">${n}</button>`, NOMES = { selo: 'Selo que detona', feixe: 'Feixe alinhado', chuva: 'Chuva de fragmentos', portal: 'Portal', campo: 'Campo de gravidade', coroa: 'Fase final' };
  caixa.innerHTML = `<style>#revisao{position:fixed;right:14px;top:14px;z-index:35;width:300px;max-height:calc(100vh - 28px);overflow:auto;padding:12px 14px;border-radius:14px;background:#120f22ee;color:#ece8fa;font:13px/1.35 system-ui,sans-serif}#revisao header{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:15px}#revisao h4{margin:10px 0 5px;font-size:12px;color:#c9b2ff}#revisao .l{display:flex;flex-wrap:wrap;gap:5px}#revisao button{border:0;border-radius:8px;padding:6px 9px;background:#2c2548;color:inherit;font:inherit;cursor:pointer}#revisao button:hover{background:#3d3365}#revisao button.on{background:#a884f5;color:#160c2c}#revisao button:focus-visible{outline:2px solid #c9b2ff}#revisao p{margin:9px 0 0;color:#bdb4d8}#revisao[data-fechado]{width:auto;padding:6px 10px;opacity:.75}#revisao[data-fechado]>*:not(header),#revisao[data-fechado] header span{display:none}#revisao kbd{padding:1px 5px;border-radius:5px;background:#453a70;font:inherit}</style>
    <header><span>Galeria de magias</span><button data-r="painel"><kbd>P</kbd></button></header>
    <h4>Feitiço (teclas F1 a F6)</h4><div class="l">${Object.entries(NOMES).map(([k, n]) => b('lanca', k, n)).join('')}</div>
    <h4>Onde cai</h4><div class="l">${b('contra', 0, 'À minha frente')}${b('contra', 1, 'Em mim')}${b('repete', '', 'Repetir')}${b('limpa', '', 'Desfazer')}</div>
    <h4>Velocidade</h4><div class="l">${b('vel', 1, 'Real')}${b('vel', .5, 'Metade')}${b('vel', .2, 'Bem lenta')}</div>
    <h4>Lugar</h4><div class="l">${b('lugar', 'campina', 'Campina')}${b('lugar', 'neve', 'Neve')}${b('lugar', 'dunas', 'Dunas')}${b('lugar', 'caverna', 'Caverna')}</div>
    <h4>Hora</h4><div class="l">${b('hora', .2, 'Dia')}${b('hora', .47, 'Tarde')}${b('hora', .72, 'Noite')}</div>
    <h4>Comparar</h4><div class="l">${b('luz', '', 'Luz no ambiente')}${b('part', '', 'Partículas no ar')}${b('calmo', '', 'Movimento reduzido')}${b('brasa', '', 'Paleta de brasa')}</div><p></p>`; document.body.append(caixa);
  const fala = t => { caixa.querySelector('p').textContent = t; }, LUGAR = { campina: [25, 1, -.8], neve: [-145, -84, -.9], dunas: [193, 1, .6] };
  // Os interruptores mexem só nesta cópia do jogo.
  const passo0 = MG_passo, acende0 = MG_acende, calmo0 = CALMO.matches; let calmo = calmo0; MG_passo = (m, dt) => passo0(m, dt * vel); MG_acende = dt => { if (!luz) MG_T.luzes.length = 0; acende0(dt); }; Object.defineProperty(CALMO, 'matches', { get: () => calmo });
  function mundo() { if (J.j) return; const s = ler('mundos', []).find(w => w.nome === NOME); if (s) carregar(s.id); else criarMundo(NOME, '2024', 1, 1); J.dif = 0; J.t = .72; OP.guia = 0; J.clima.chove = false; J.clima.t = 1e9; }
  function levar(x, y, z, giro) { J.lista = null; J.pronto = false; $('#carga').hidden = false; $('#carga p').textContent = 'Viajando'; J.chegada = [x, y, z]; Object.assign(J.j, { p: [x + .5, y + .2, z + .5], v: [0, 0, 0], pico: y, yaw: giro, pit: -.05, barco: null, inv0: 3 }); }
  function lanca(k) {
    if (!J.pronto || !J.j) return fala('Espere o lugar carregar.'); const j = J.j, f = [-Math.sin(j.yaw), -Math.cos(j.yaw)], em = (d, l = 0) => { const x = j.p[0] + f[0] * d - f[1] * l, z = j.p[2] + f[1] * d + f[0] * l; return [x, MG_chao(x, z, j.p[1]), z]; }, o = { paleta: brasa ? BRASA : undefined }; repete = k; for (const m of MG.ativas) MG_encerra(m);
    if (k === 'feixe') { const p = contra ? em(13, 2) : em(9, -8); p[1] += 2; const alvo = em(9, 9); MG_lanca(k, p, { ...o, dir: [1, 0, 0], segue: 9, mira: () => contra ? [J.j.p[0], J.j.p[1] + 1, J.j.p[2]] : [alvo[0], alvo[1] + 1.6, alvo[2]] }); }
    else if (k === 'portal') MG_lanca(k, em(contra ? 6 : 8), { ...o, dir: [-f[0], 0, -f[1]] }); else if (k === 'coroa') { const p = em(7), m = MG_lanca(k, p, o); setTimeout(() => MG_encerra(m), 7000 / vel); }
    else MG_lanca(k, contra ? em(k === 'campo' ? 2 : 0) : em(k === 'selo' ? 7 : 12), { ...o, alvo: k === 'chuva' && contra ? [...j.p] : undefined }); if (falta !== null) falta = 0; // só repete quem ligou o botão
  }
  const FAZ = {
    painel() { fixo = caixa.hasAttribute('data-fechado'); }, lanca(k) { mundo(); lanca(k); }, contra(v) { contra = !!+v; if (repete) lanca(repete); }, vel(v) { vel = +v; }, hora(v) { mundo(); J.t = +v; }, luz() { luz = !luz; }, part() { OP.particulas = +!OP.particulas; }, calmo() { calmo = !calmo; }, brasa() { brasa = !brasa; if (repete) lanca(repete); },
    repete() { falta = falta === null ? 0 : null; }, limpa() { repete = null; for (const m of MG.ativas) MG_encerra(m); },
    lugar(k) { mundo(); if (k !== 'caverna') { const [x, z, g] = LUGAR[k]; return levar(x, J.g.coluna(x, z).h + 1, z, g); } let c; for (let r = 0; r < 20 && !c; r++) c = J.g.cavernasPerto(r * 200, 0)[0] || J.g.cavernasPerto(-r * 200, 0)[0]; levar(Math.floor(c.pe[0]), Math.floor(c.pe[1]) + 1, Math.floor(c.pe[2]), .5); },
  }; falta = null; // null: não repete sozinho
  caixa.addEventListener('click', e => { const q = e.target.closest('[data-r]'); if (!q) return; FAZ[q.dataset.r](q.dataset.v); if (q.dataset.r !== 'painel' && J.estado === 'pausa') $('[data-faz=seguir]').click(); });
  addEventListener('keydown', e => { if (e.code === 'Escape') fixo = null; if (e.repeat || e.target.matches?.('input')) return; if (e.code === 'KeyP') FAZ.painel(); const i = /^F([1-6])$/.exec(e.code); if (i && J.j) { e.preventDefault(); lanca(Object.keys(NOMES)[i[1] - 1]); } });
  setInterval(() => {
    caixa.toggleAttribute('data-fechado', fixo === null ? J.estado === 'jogo' || J.estado === 'tela' : !fixo); const on = (r, v) => { for (const q of caixa.querySelectorAll(`[data-r=${r}]`)) q.classList.toggle('on', typeof v === 'function' ? v(q.dataset.v) : v); }; on('luz', luz); on('part', !!OP.particulas); on('calmo', calmo); on('brasa', brasa); on('contra', v => !!+v === contra); on('vel', v => +v === vel); on('repete', falta !== null); on('lanca', v => v === repete && MG.ativas.length > 0);
    if (falta !== null && repete && !MG.ativas.length && J.estado === 'jogo' && ++falta > 4) lanca(repete); if (J.mobs?.length) for (const m of J.mobs.filter(m => m.invocada)) J.mobs.splice(J.mobs.indexOf(m), 1);
    const p = caixa.querySelector('p'); if (!p.textContent) p.textContent = 'Escolha um lugar e um feitiço. A tecla V troca a vista. Aqui nada fere, e estes mundos não são os seus. Esc solta o mouse para usar o painel.';
  }, 150);
}
