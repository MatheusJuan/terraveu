/* ====================== PAINEL DE REVISÃO (só na prévia) ====================== */
// Um botão por criatura: leva ao lugar dela e põe algumas na frente. F2 mostra e esconde. Nada disto vai para o jogo.
{
  const NOVAS = Object.keys(MOB).filter(k => typeof MOB[k].ia === 'function' && /^BI_/.test(MOB[k].ia.name)), pausa = ms => new Promise(f => setTimeout(f, ms)); let imortal = true, viajando = false;
  const css = document.createElement('style'); css.textContent = `#painelBiomas{position:fixed;right:14px;top:190px;width:236px;max-height:calc(100vh - 210px);overflow:auto;scrollbar-width:thin;scrollbar-color:#cddef055 transparent;z-index:60;padding:12px;background:#131a26f2;border:1px solid #cddef040;border-radius:10px;color:#f4f8fc;font:500 14px/1.35 Bahnschrift,"Segoe UI",system-ui,sans-serif}#painelBiomas h2{font-size:16px;margin:0 0 2px}#painelBiomas p{margin:0 0 8px;color:#b9c8d8;font-size:13px}#painelBiomas h3{font-size:13px;font-weight:500;color:#b9c8d8;margin:10px 0 4px}#painelBiomas div{display:grid;grid-template-columns:1fr 1fr;gap:4px}#painelBiomas button{font:inherit;color:inherit;background:#ffffff12;border:1px solid transparent;border-radius:6px;min-height:34px;padding:4px 8px;text-align:left;cursor:pointer}#painelBiomas button:hover{border-color:#cddef070}#painelBiomas button:focus-visible{outline:2px solid #7ff0cf}#painelBiomas button[aria-pressed=true]{background:#7ff0cf;color:#0d1f1a}#painelBiomas .largo{grid-column:1/-1}#avisoBiomas{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:60;padding:6px 12px;border-radius:8px;background:#131a26e0;color:#f4f8fc;font:500 14px Bahnschrift,"Segoe UI",system-ui,sans-serif;pointer-events:none}`; document.head.append(css);
  // Onde procurar cada uma: f(coluna, x, z) acha o lugar no mapa; depois, com o terreno carregado, a melhor vista por perto. chao: o pé do jogador serve? alvo: onde a criatura fica.
  const seco = (x, y, z) => SOLIDO[J.m.get(x, y - 1, z)] && !J.m.get(x, y, z) && !J.m.get(x, y + 1, z), topo = (x, z, y = Nucleo.H - 3) => { while (y > 2 && !SOLIDO[J.m.get(x, y - 1, z)]) y--; return y; };
  const VAI = {
    ra: { f: (c, x, z) => BI_ehBrejo(c) && c.h === BI_MAR, n: 4, longe: 6, alvo: (x, y, z) => BI_naBeira({ x, y, z }), dica: 'À noite elas cantam e o papo acende. Agachado dá para chegar perto.' },
    salamandra: { f: c => c.bio === BI_BIO.VULCAO && c.vul > .58 && c.vul < .82 && c.brasa, n: 2, longe: 6, alvo: (x, y, z) => !!BI_perto(x, z, 4, (a, b) => LAVA[J.m.get(a, y - 1, b)]), dica: 'Espere um pouco: ela gosta de entrar na lava.' },
    eremita: { sala: 'cristal', n: 2, longe: 5, alvo: (x, y, z) => FA_naGruta(x, y, z), dica: 'Chegue perto e ele fecha a porta. Fique parado e ele espia.' },
  };
  // Salão mais perto de um tipo de caverna grande.
  const salao = tipo => { const [px, , pz] = J.j.p, v = new Map(); for (let x = px - 900; x <= px + 900; x += 176) for (let z = pz - 900; z <= pz + 900; z += 176) for (const s of J.g.cavernasPerto(x, z)) if (s.tipo === tipo) v.set(s.x + ',' + s.z, s); return [...v.values()].sort((a, c) => Math.hypot(a.x - px, a.z - pz) - Math.hypot(c.x - px, c.z - pz))[0]; };
  const espiral = f => { for (let r = 0; r < 330; r++) for (let i = -r; i <= r; i++) for (const [a, b] of [[i, -r], [i, r], [-r, i], [r, i]]) { const x = a * 8, z = b * 8; if (f(J.g.coluna(x, z), x, z)) return [x, z]; } return null; };
  async function carrega(x, y, z) { const j = J.j; j.barco = null; J.voa = false; Object.assign(j, { p: [x + .5, y, z + .5], v: [0, 0, 0], pico: y, inv0: 3, ar: 12 }); J.mobs = J.mobs.filter(m => m.manso); J.lista = null; J.pronto = false; $('#carga').hidden = false; for (let i = 0; i < 900 && !J.pronto; i++) await pausa(50); await pausa(700); }
  // Pé seco a uns blocos do alvo, com o caminho aberto entre os dois e sem copa por cima (a árvore do Véu não aparece na conta por bloco).
  function vista(x0, z0, y0, v) {
    let bom = null; const copas = []; for (let a = -24; a <= 24; a++) for (let b = -24; b <= 24; b++) for (let q = -4; q <= 6; q++) if (blocos[J.m.get(x0 + a, y0 + q, z0 + b)].tronco) { copas.push([x0 + a, z0 + b]); break; }
    for (let i = 0; i < 260; i++) {
      const x = Math.floor(x0 + sorte(-18, 18)), z = Math.floor(z0 + sorte(-18, 18)), y = topo(x, z, y0 + 10); if (!seco(x, y, z) || !v.alvo(x, y, z)) continue;
      for (let k = 0; k < 8; k++) { const a = k * .785, px = Math.floor(x + Math.sin(a) * v.longe), pz = Math.floor(z + Math.cos(a) * v.longe), py = topo(px, pz, y0 + 10); if (!seco(px, py, pz) || Math.abs(py - y) > 2) continue; let nota = -Math.abs(py - y - .5) * 3; for (let q = 1; q < v.longe + 5; q++) { const t = 1 - q / v.longe, X = Math.floor(x + Math.sin(a) * v.longe * t), Z = Math.floor(z + Math.cos(a) * v.longe * t); if (SOLIDO[J.m.get(X, py + 1, Z)]) nota -= q < v.longe ? 12 : 2; } for (const [X, Z] of copas) { const d = Math.hypot(X - px, Z - pz); if (d < 5) nota -= (5 - d) * 4; } if (!bom || nota > bom.nota) bom = { nota, alvo: [x, y, z], de: [px, py, pz], yaw: a }; }
    } return bom;
  }
  async function ir(k) {
    if (viajando || !J.j) return; viajando = true; const v = VAI[k]; try {
      dizer('Procurando ' + MOB[k].n); await pausa(30); if (v.vai) { await v.vai(carrega); return; } const s = v.sala && salao(v.sala), q = v.sala ? s && [s.x, s.z] : espiral(v.f), h = s ? s.y + 2 : q && J.g.coluna(...q).h; if (!q) return dizer('Não há esse lugar perto daqui'); await carrega(q[0], h + 3, q[1]);
      const b = vista(q[0], q[1], h, v); if (!b) return dizer('Não achei um ponto bom; tente de novo'); Object.assign(J.j, { p: [b.de[0] + .5, b.de[1] + .02, b.de[2] + .5], v: [0, 0, 0], yaw: b.yaw, pit: -.12, pico: b.de[1] });
      for (let i = 0, n = 0; i < 60 && n < v.n; i++) { const x = Math.floor(b.alvo[0] + (i && sorte(-3.5, 3.5))), z = Math.floor(b.alvo[2] + (i && sorte(-3.5, 3.5))), y = topo(x, z, b.alvo[1] + 3); if (seco(x, y, z) && Math.abs(y - b.alvo[1]) < 3 && Math.hypot(x - b.de[0], z - b.de[2]) > 4) { criarMob(k, [x + .5, y + .02, z + .5]); n++; } }
      dizer(v.dica); await pausa(3500);
    } finally { viajando = false; await pausa(200); dizer(''); }
  }
  const el = document.createElement('section'); el.id = 'painelBiomas'; el.hidden = true; const b = (k, v, n, c = '') => `<button data-${k}="${v}" class="${c}">${n}</button>`, lista = mau => NOVAS.filter(k => !!MOB[k].mau === mau && VAI[k]).map(k => b('ir', k, MOB[k].n, 'largo')).join('');
  el.innerHTML = `<h2>Fauna dos biomas</h2><p>Cada botão leva ao lugar da criatura. F2 mostra e esconde; clique no jogo para voltar a jogar.</p><h3>Pacíficas</h3><div>${lista(false)}</div>${lista(true) ? `<h3>Hostis</h3><div>${lista(true)}</div>` : ''}<h3>Hora</h3><div>${b('hora', .2, 'Dia')}${b('hora', .72, 'Noite')}</div><h3>Ajustes</h3><div>${b('liga', 'imortal', 'Não morrer', 'largo')}${b('liga', 'limpa', 'Tirar as criaturas', 'largo')}</div>`;
  const aviso = document.createElement('p'); aviso.id = 'avisoBiomas'; aviso.hidden = true; document.body.append(el, aviso); const dizer = t => { aviso.hidden = !t; aviso.textContent = t || ''; }, pinta = () => el.querySelector('[data-liga=imortal]').setAttribute('aria-pressed', imortal);
  const abre = q => { el.hidden = !q; if (q) { J.semTrava = true; document.exitPointerLock?.(); } }; el.addEventListener('mousedown', e => e.stopPropagation());
  el.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; e.target.closest('button').blur(); if (d.ir) ir(d.ir); else if (d.hora) J.t = +d.hora; else if (d.liga === 'imortal') { imortal = !imortal; pinta(); } else if (d.liga === 'limpa') J.mobs.length = 0; });
  addEventListener('keydown', e => { if (e.code !== 'F2') return; e.preventDefault(); if (J.j) abre(el.hidden); }); pinta(); let visto = false;
  setInterval(() => { const jogando = !!J.j && J.estado !== 'menu'; el.style.visibility = J.tela ? 'hidden' : ''; if (jogando && !visto) { visto = true; abre(true); } if (!jogando) { el.hidden = true; visto = false; } if (jogando && imortal && J.estado === 'jogo') { J.j.vida = Math.max(J.j.vida, 12); J.j.fome = Math.max(J.j.fome, 14); J.j.ar = Math.max(J.j.ar, 6); } }, 200);
  window.PAINEL_BI = { ir, VAI, vista, salao, espiral };
  // Entrada direta: na semente "terra", brejo, pântano, vulcão e mar fundo ficam a menos de 400 blocos do início.
  const botao = document.createElement('button'); botao.className = 'op forte'; botao.textContent = 'Revisar a fauna dos biomas'; botao.onclick = () => { Som.iniciar(); criarMundo('Fauna dos biomas', 'terra', 1); }; document.querySelector('#inicio')?.prepend(botao);
}
