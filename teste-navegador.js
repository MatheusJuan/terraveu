// Roteiro de teste no navegador. Abra terraveu.html?teste por um servidor local e, no console:
//   await import('/teste-navegador.js').then(m => m.default())
export default async function () {
  const { J, Nucleo: N } = T, B = N.B, r = {}, falhas = [];
  const confere = (nome, ok, info) => { r[nome] = ok ? 'ok' : 'FALHOU'; if (!ok) falhas.push([nome, info]); };
  const espera = async () => { for (let i = 0; i < 900 && !J.pronto; i++) { T.quadro(1); await new Promise(f => setTimeout(f, 12)); } if (!J.pronto) throw new Error('mundo não carregou'); };
  const passa = (n = 60) => T.simular(n), inv = () => J.j.inv.filter(Boolean).map(s => s.k + ':' + s.n).join(' '), tem = k => N.contar(J.j.inv, k);
  const o = b => ({ bubbles: true, cancelable: true, button: b }), cv = document.querySelector('#jogo');
  const clica = (e, b = 0, shiftKey = false) => { if (!e) throw new Error('elemento não encontrado'); for (const t of ['mousedown', 'mouseup', ...(b ? [] : ['click'])]) e.dispatchEvent(new MouseEvent(t, { ...o(b), shiftKey })); };
  const tecla = (code, t = 'keydown') => dispatchEvent(new KeyboardEvent(t, { code, bubbles: true }));
  const baixa = b => { J.semTrava = true; cv.dispatchEvent(new MouseEvent('mousedown', o(b))); }, solta = b => dispatchEvent(new MouseEvent('mouseup', o(b))), usa = () => { baixa(2); solta(2); passa(20); };
  const rec = n => [...document.querySelectorAll('.rec')].find(e => e.querySelector('strong').textContent.startsWith(n) && !e.disabled), grupo = n => clica([...document.querySelectorAll('[data-grupo]')].find(e => e.textContent === n));
  const esp = (l, k) => [...document.querySelectorAll(`#tela .esp[data-l=${l}]`)].find(e => e.dataset.g?.startsWith(k + '|'));

  document.querySelector('#novo [name=semente]').value = '2024'; document.querySelector('#novo form').requestSubmit(); J.semTrava = true; await espera(); J.t = .2;
  let j = J.j; const px = Math.floor(j.p[0]), y = Math.floor(j.p[1] + .01), pz = Math.floor(j.p[2]), dentro = (...a) => a.join(',');
  const zera = () => { Object.assign(j, { p: [px + .5, y + .001, pz + .5], v: [0, 0, 0], yaw: 0, pit: 0, pico: y }); J.mobs.length = 0; for (let a = -4; a <= 4; a++) for (let b = -5; b <= 4; b++) T.por(px + a, y - 1, pz + b, B.terra); }; // refaz o chão que a mineração cavou
  const da = (k, n = 1) => { T.soltar(N.novo(k, n), [px + .5, y + .5, pz + .5], [0, 0, 0]); passa(50); }, sel = k => { const i = j.inv.findIndex(s => s?.k === k); if (i < 0) throw new Error('sem ' + k); if (i > 7) { [j.inv[7], j.inv[i]] = [j.inv[i], j.inv[7]]; j.sel = 7; } else j.sel = i; };
  for (let a = -4; a <= 4; a++) for (let b = -5; b <= 4; b++) for (let c = -1; c < 5; c++) T.por(px + a, y + c, pz + b, c < 0 ? B.terra : 0);

  zera(); T.por(px, y + 1, pz - 2, B.tronco_mar); passa(3); baixa(0); passa(110); solta(0); confere('minerar tronco com a mão', J.m.get(px, y + 1, pz - 2) === 0);
  j.p[2] = pz - 1; passa(90); confere('coletar item', tem('tronco_mar') === 1, inv());
  da('tronco_mar', 4); da('pedra', 8); tecla('KeyE'); clica(rec('Tábua'), 0, true); clica(rec('Fabricador da cápsula')); clica(rec('Graveto')); clica(rec('Graveto')); confere('criar com a mão', tem('tabua') === 8 && tem('fabricador') === 1 && tem('graveto') === 8, inv()); tecla('KeyE'); confere('E fecha a mochila', J.estado === 'jogo');
  zera(); sel('fabricador'); j.pit = -.65; passa(3); usa(); confere('colocar bloco', J.alvo?.id === B.fabricador, J.alvo); usa(); confere('abrir fabricador', J.tela?.t === 'fab' && !!document.querySelector('.traje'), J.tela);
  const antes = j.inv.map(s => s && { ...s });
  da('tabua', 30); da('pedra', 40); da('carvao', 6); T.abrirTela('fab', J.tela.k); const toca = s => document.querySelector(s).click();
  confere('broca presa antes do reparo', document.querySelector('[data-mod=pic]').disabled);
  toca('[data-reparo]'); confere('primeiro reparo', j.fab === 1, j.fab); toca('[data-aba=refinar]'); confere('refinaria ainda fechada', J.tela.t === 'fab' && !!document.querySelector('#aba .dica'));
  toca('[data-aba=traje]'); toca('[data-reparo]'); confere('módulo pede cuprel', document.querySelector('[data-mod=pic]').disabled);
  da('cobre', 4); T.abrirTela('fab', J.tela.k); toca('[data-aba=traje]'); toca('[data-mod=pic]'); confere('broca Mk II', j.mod.pic === 2, j.mod);
  j.veste = [null, N.novo('peito_ferro'), null]; da('essencia', 2); T.abrirTela('fab', J.tela.k); toca('[data-aba=traje]'); toca('[data-armadura="1"]');
  confere('armadura Mk II protege mais', j.veste[1].mk === 2 && N.defesaDe(j.veste[1]) > N.itens.peito_ferro.def, j.veste[1]); j.veste = [null, null, null];
  toca('[data-aba=refinar]'); confere('refinaria na aba', J.tela?.t === 'forno' && J.cont.get(J.tela.k).fab === true && !!document.querySelector('[data-aba=traje]'), J.tela);
  { const guarda = j.inv.slice(9, 13); j.inv.fill(null, 9, 13); da('ferro', 4); da('cobre', 4); T.abrirTela('fab', J.tela.k); toca('[data-aba=traje]'); toca('[data-refino]'); toca('[data-aba=refinar]');
    confere('refinaria do fabricador vira Mk II', j.refino === 2 && J.cont.get(J.tela.k).mk2 && J.cont.get(J.tela.k).slots.length === 5 && document.querySelectorAll('.forja .anel').length === 2, [j.refino, J.cont.get(J.tela.k)]); j.refino = 1; j.inv.splice(9, 4, ...guarda); }
  { const sel = j.sel, barra = j.inv[0], pic = j.mod.pic, fixo = j.fixo; j.inv[0] = T.Nucleo.novo('multi'); j.sel = 0; j.mod.pic = 1; j.fixo = null;
    confere('avisa a broca que falta', T.faltaPara(B.v_ferro) === 'Precisa da Broca Mk II' && T.faltaPara(B.v_diamante) === 'Precisa da Broca Mk IV' && T.faltaPara(B.v_cobre) === '' && T.faltaPara(B.terra) === '', [T.faltaPara(B.v_ferro), T.faltaPara(B.v_cobre)]);
    j.mod.pic = 2; j.fixo = 'mac'; confere('avisa para trocar de módulo', T.faltaPara(B.v_ferro) === 'Troque para a Broca (Tab)', T.faltaPara(B.v_ferro));
    j.inv[0] = null; confere('de mão vazia pede picareta', T.faltaPara(B.v_ferro) === 'Precisa de picareta de pedra ou melhor', T.faltaPara(B.v_ferro));
    j.fixo = fixo; j.mod.pic = 1; T.abrirTela('fab', J.tela.k); toca('[data-aba=traje]'); const e = [...document.querySelectorAll('.libera span')].map(x => x.textContent); confere('traje mostra o que cada broca colhe', e.length === 4 && e[1] === '✕ ferrite · Mk II', e); j.mod.pic = pic; j.inv[0] = barra; j.sel = sel; }
  toca('[data-aba=criar]'); confere('volta para fabricar', J.tela?.t === 'fab' && !!document.querySelector('.rec'), J.tela); T.fecharTela();
  j.fab = 0; j.mod = N.modulosNovos();
  // Caminho clássico, sem a multiferramenta: bancada de criação, ferramentas e processador.
  j.inv.fill(null); da('tabua', 20); da('graveto', 6); da('pedra', 12); T.abrirTela('bancada'); grupo('Ferramentas'); clica(rec('Picareta de madeira')); confere('bancada faz ferramenta', tem('pic_madeira') === 1, inv());
  grupo('Casa'); clica(rec('Processador')); confere('bancada faz o processador', tem('fornalha') === 1, inv()); T.fecharTela();
  confere('nomes próprios', N.itens.cobre.n === 'Barra de cuprel' && N.itens.elmo_ferro.n === 'Elmo de ferrite' && N.itens.pic_cobre.n === 'Picareta de cuprel' && N.itens.espiga.n === 'Trigálio', [N.itens.cobre.n, N.itens.elmo_ferro.n]);
  { const posto = [Math.floor(j.p[0]) + 3, Math.floor(j.p[1]) + 6, Math.floor(j.p[2])], k = posto.join(); T.por(...posto, B.refinador);
    j.inv.fill(null); da('cobre_bruto', 3); da('ferro_bruto', 3); da('carvao', 2); J.cont.set(k, { t: 'forno', mk2: true, slots: [null, null, null, null, null], fogo: 0, total: 0, prog: 0, prog2: 0, xp: 0 }); T.abrirTela('forno', k);
    confere('tela do Mk II tem duas linhas', document.querySelectorAll('.forja .anel').length === 2 && /Refinador Mk II/.test(document.querySelector('#tela h2').textContent), document.querySelector('#tela h2').textContent);
    for (const poe of ['0|cobre_bruto', '0|ferro_bruto', '1|carvao']) toca('[data-poe="' + poe + '"]'); const s = J.cont.get(k).slots; confere('cada minério vai para uma linha', s[0]?.k === 'cobre_bruto' && s[3]?.k === 'ferro_bruto' && s[1]?.k === 'carvao', s);
    T.simular(600, 1 / 30); confere('funde os dois e acende o bloco', s[2]?.k === 'cobre' && s[4]?.k === 'ferro' && J.m.get(...posto) === B.refinador_on, [s, J.m.get(...posto)]);
    T.fecharTela(); J.estado = 'jogo'; T.por(...posto, 0); confere('quebrar o Mk II solta o que estava dentro', !J.cont.has(k) && J.solto.some(o => o.s.k === 'ferro'), J.solto.map(o => o.s.k)); J.solto.length = 0; }
  j.inv = antes;
  // As ferramentas soltas seguem valendo em mundos antigos; os testes abaixo usam as de madeira.
  da('pic_madeira'); da('esp_madeira');
  const bx = J.alvo; T.por(bx.x, bx.y, bx.z, B.rocha); passa(2); j.sel = j.inv.findIndex(s => !s); baixa(0); passa(600); solta(0); confere('rocha não cai sem picareta', !J.m.get(bx.x, bx.y, bx.z) && !tem('pedra'), [inv(), J.minera]); passa(60);
  zera(); T.por(px, y, pz - 2, B.rocha); j.pit = -.55; sel('pic_madeira'); passa(3); baixa(0); passa(112); solta(0); zera(); J.solto.forEach(s => { s.p = [px + .5, y + .5, pz + .5]; }); passa(60); confere('picareta tira pedra e gasta', tem('pedra') === 1 && j.inv.find(s => s?.k === 'pic_madeira').d === 59, inv());

  zera(); T.por(px, y, pz - 2, B.fornalha); da('ferro_bruto', 3); da('carvao', 4); j.pit = -.5; passa(3); usa(); confere('abrir fornalha', J.tela?.t === 'forno'); clica(esp('inv', 'ferro_bruto'), 0, true); clica(esp('inv', 'carvao'), 0, true); T.fecharTela(); passa(60);
  confere('fornalha acende e ilumina', J.m.get(px, y, pz - 2) === B.fornalha_on && J.m.luz(px, y, pz - 1, 1) >= 12); passa(60 * 26); usa(); const xp = j.xp + j.nivel * 100; clica(esp('cont', 'ferro'), 0, true); confere('fundir com a tela fechada', tem('ferro') === 3 && j.xp + j.nivel * 100 > xp, inv()); T.fecharTela();
  T.quebrar(px, y, pz - 2); passa(60); T.por(px, y, pz - 2, B.bau); passa(3); usa(); T.quadro(30); confere('baú de mina com itens', J.tela?.t === 'bau' && J.cont.get(dentro(px, y, pz - 2)).slots.some(Boolean)); clica(esp('inv', 'ferro'), 0, true); const guardado = JSON.stringify(J.cont.get(dentro(px, y, pz - 2))); confere('guardar no baú', !tem('ferro')); T.fecharTela();

  da('carne_assada', 2); sel('carne_assada'); j.fome = 10; j.yaw = Math.PI; j.pit = .5; passa(3); baixa(2); passa(100); solta(2); confere('comer', j.fome > 17 && tem('carne_assada') === 1, j.fome);
  da('enx_madeira'); da('semente', 2); sel('enx_madeira'); j.pit = -.9; passa(3); usa(); const h = J.alvo; confere('arar', h?.id === B.arada, h); sel('semente'); usa(); const c = dentro(h.x, h.y + 1, h.z); confere('plantar', J.m.get(h.x, h.y + 1, h.z) === B.grao0); for (let i = 0; i < 6 && J.m.get(h.x, h.y + 1, h.z) !== B.grao3; i++) { J.cresce.set(c, .01); passa(20); } confere('plantação cresce', J.m.get(h.x, h.y + 1, h.z) === B.grao3, [J.m.get(h.x, h.y + 1, h.z), B.grao0, c, J.cresce.get(c), J.m.luz(h.x, h.y + 1, h.z, 0), J.solo.get(c), J.estado]); T.quebrar(h.x, h.y + 1, h.z); passa(60); confere('colher espiga', tem('espiga') > 0, inv());

  zera(); sel('esp_madeira'); const m = T.criarMob('bolim', [px + .5, y + .01, pz + 2.6]); j.yaw = Math.PI; j.pit = -.4; passa(1); for (let i = 0; i < 12 && J.mobs.includes(m); i++) { m.p = [px + .5, y + .01, pz + 2.6]; m.v = [0, 0, 0]; passa(1); baixa(0); solta(0); passa(28); } confere('vencer criatura passiva', !J.mobs.includes(m) && j.abates === 1, [m.vida, j.abates]);
  for (const t of ['espreita', 'cascudo', 'lascado']) { zera(); j.vida = 20; j.inv0 = 0; J.t = .7; T.criarMob(t, [px + .5, y + .2, pz - 4]); for (let i = 0; i < 40 && j.vida >= 20; i++) { j.p[0] = px + .5; j.p[2] = pz + .5; passa(10); } confere('ataque: ' + t, j.vida < 20, J.mobs.map(m => m.p)); }
  zera(); J.t = .2; j.vida = 20; da('estilingue'); da('lasca', 5); sel('estilingue'); const alvo = T.criarMob('galhudo', [px + .5, y + .01, pz - 4]); j.pit = -.12; const v = alvo.vida; passa(1); baixa(2); solta(2); passa(30); confere('estilingue acerta', alvo.vida < v, alvo.vida);
  zera(); da('peito_ferro'); sel('peito_ferro'); usa(); confere('vestir', j.veste[1]?.k === 'peito_ferro'); j.nivel = 0; j.xp = 0; j.pontos = 0; T.ganhar(9); confere('subir de nível', j.nivel === 1 && j.pontos === 1); tecla('KeyE'); clica(document.querySelector('[data-aba=talentos]')); clica(document.querySelector('[data-tal=vigor]')); confere('talento', j.tal.vigor === 1 && !j.pontos); tecla('KeyE');
  zera(); j.vida = 20; j.inv0 = 0; j.veste = [null, null, null]; j.p[1] = y + 9; j.pico = j.p[1]; passa(120); confere('dano de queda', j.vida < 17, j.vida);
  zera(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let k = 0; k < 3; k++) T.por(px + a, y + k, pz + b, N.AGUA); j.vida = 20; j.ar = .2; J.tecla.KeyC = true; passa(150); confere('afogamento', j.vida < 20 && J.subm, j.vida); J.tecla.KeyC = false; for (let a = -4; a <= 4; a++) for (let b = -5; b <= 4; b++) for (let k = 0; k < 4; k++) if (!(a === 0 && b === -2)) T.por(px + a, y + k, pz + b, 0); passa(120);
  T.por(px + 2, y, pz, B.magma); T.por(px + 2, y + 1, pz, N.AGUA); passa(240); confere('água vira magma em basalto', J.m.get(px + 2, y, pz) === B.basalto, J.m.get(px + 2, y, pz)); for (let a = -4; a <= 4; a++) for (let b = -5; b <= 4; b++) for (let k = 0; k < 4; k++) if (!(a === 0 && b === -2)) T.por(px + a, y + k, pz + b, 0);

  { zera(); T.por(px + 2, y - 1, pz, B.magma); const a = [j.abates, j.nivel, j.xp].join(), q = T.criarMob('bolim', [px + 2.5, y - .9, pz + .5]); for (let i = 0; i < 12; i++) { q.p = [px + 2.5, y - .9, pz + .5]; passa(10); } confere('magma mata sem dar abate nem experiência', !J.mobs.includes(q) && a === [j.abates, j.nivel, j.xp].join(), [a, j.abates, j.xp, q.vida]); }
  J.solto.length = 0; T.soltar(N.novo('ferro', 5), [px + 2000.5, 20.5, pz + .5], [0, 0, 0]); passa(240); const seg = s => T.simular(Math.ceil(s * 30), 1 / 30), chao = () => JSON.stringify(J.solto.map(s => [s.s, s.p])), noChao = chao(); confere('item longe espera no lugar', J.solto.length === 1 && J.solto[0].p[1] === 20.5, noChao);
  zera(); j.vida = 20; const id = J.id, foto = inv(); confere('salvar', T.salvar()); T.J.id = null; T.carregar(id); await espera(); j = J.j; confere('carregar mundo igual', inv() === foto && J.m.get(px, y, pz - 2) === B.bau && JSON.stringify(J.cont.get(dentro(px, y, pz - 2))) === guardado && chao() === noChao, [noChao, chao(), foto, inv(), J.m.get(px, y, pz - 2)]);
  j.inv0 = 0; T.ferir(99, 'testou'); confere('morrer solta os itens', J.estado === 'morto' && J.j.inv.every(s => !s || s.k === 'multi') && J.solto.length > 3); document.querySelector('#renascer').click(); J.semTrava = true; await espera(); confere('renascer', J.estado === 'jogo' && J.j.vida >= 20);
  // Baú de mina quebrado sem abrir ainda solta o saque.
  { j = J.j; const bx = Math.floor(j.p[0]) + 2, by = Math.floor(j.p[1]) + 3, bz = Math.floor(j.p[2]); T.por(bx, by, bz, B.bau); J.solto.length = 0; T.quebrar(bx, by, bz); confere('baú fechado solta o saque', J.solto.length > 1, J.solto.map(s => s.s.k)); J.solto.length = 0; }
  // Morrer, salvar e recarregar mantém a tela de morte.
  { j.inv0 = 0; T.ferir(99, 'testou'); const w = J.id; T.salvar(); J.id = null; T.carregar(w); await espera(); confere('recarregar morto continua morto', J.estado === 'morto' && J.j.vida <= 0, [J.estado, J.j.vida]); document.querySelector('#renascer').click(); J.semTrava = true; await espera(); j = J.j; J.solto.length = 0; }
  // A árvore cai inteira, com a mão ou com o machado; tronco posto pelo jogador não desaba.
  { const bases = [B.arv_lumeira, B.arv_chorao, B.arv_cristalino, B.arv_bulbeira], c = j.p.map(Math.floor), achar = () => { for (let x = -40; x <= 40; x++) for (let z = -40; z <= 40; z++) for (let y = c[1] - 6; y < c[1] + 12; y++) if (bases.includes(J.m.get(c[0] + x, y, c[2] + z))) return [c[0] + x, y, c[2] + z]; return null; };
    const coluna = ([x, y, z]) => { let n = 0; while (N.blocos[J.m.get(x, y + n, z)].tronco) n++; return n; };
    const [x, y, z] = achar(), base = J.m.get(x, y, z), madeira = N.blocos[base].drop, alto = coluna([x, y, z]), caule = J.m.get(x, y + 1, z);
    j.inv.fill(null); J.solto.length = 0; j.p = [x - 3.5, y + .001, z + .5]; T.quebrar(x, y + 1, z); confere('com a mão a árvore cai inteira', coluna([x, y, z]) === 0 && J.quedas.length === 1, [alto, coluna([x, y, z])]); passa(100); confere('com a mão cai toda a madeira', J.solto.filter(s => s.s.k === madeira).reduce((n, s) => n + s.s.n, 0) + tem(madeira) >= alto, alto); j.inv.fill(null); J.solto.length = 0; T.por(x, y, z, base); for (let k = 1; k < alto; k++) T.por(x, y + k, z, caule);
    j.inv[0] = N.novo('mac_ferro'); j.sel = 0; J.solto.length = 0; j.p = [x - 6.5, y + .001, z + .5]; T.quebrar(x, y + 1, z); confere('árvore começa a cair', J.quedas.length === 1 && coluna([x, y, z]) === 0, [alto, coluna([x, y, z])]); passa(100);
    const caiu = J.solto.filter(s => s.s.k === madeira).reduce((n, s) => n + s.s.n, 0) + tem(madeira); confere('cai toda a madeira', !J.quedas.length && caiu >= alto - 1, [alto, caiu]);
    confere('cai muda para replantar', J.solto.some(s => s.s.k.startsWith('muda_')) || j.inv.some(s => s?.k.startsWith('muda_')), J.solto.map(s => s.s.k));
    T.por(x, y - 1, z, B.terra); for (let k = 1; k < 4; k++) T.por(x, y + k, z, 0); T.por(x, y, z, B.muda_lumeira); J.cresce.set([x, y, z].join(), .05); passa(60); confere('muda vira lumeira', J.m.get(x, y, z) === B.arv_lumeira && coluna([x, y, z]) === 4, coluna([x, y, z]));
    J.solto.length = 0; T.tombarDoVeu(T.arvoreDoVeu(x, y + 2, z), [x - 4, y, z], 0); const saiu = coluna([x, y, z]) === 0 && J.quedas.length === 1; passa(100); confere('queda só de cena não solta nada', saiu && !J.quedas.length && !J.solto.some(s => /^(muda_|tronco_|graveto)/.test(s.s.k)), J.solto.map(s => s.s.k));
    confere('toda árvore do Véu dá a própria muda', ['lumeira', 'chorao', 'cristalino', 'bulbeira'].every(t => T.presentesDe(t)[0][0] === 'muda_' + t && N.blocos[B['muda_' + t]].muda === 'arv_' + t));
    for (let k = 0; k < 4; k++) T.por(x, y + 20 + k, z, B.tronco_mar); T.quebrar(x, y + 20, z); confere('construção não desaba', J.m.get(x, y + 21, z) === B.tronco_mar && !J.quedas.length); for (let k = 0; k < 4; k++) T.por(x, y + 20 + k, z, 0); J.solto.length = 0; j.inv.fill(null); }
  // Lanterna na mão esquerda.
  { j.inv[1] = N.novo('lanterna', 2); j.sel = 1; tecla('KeyF'); tecla('KeyF', 'keyup'); confere('F leva a lanterna para a esquerda', j.mao2[0]?.k === 'lanterna' && !j.inv[1]); T.quadro(40); confere('lanterna na mão ilumina', T.U.uMao.value > .9, T.U.uMao.value); }
  // Estilingue: segurar carrega, soltar atira.
  { j.p[1] += 20; j.inv[2] = N.novo('estilingue'); j.inv[3] = N.novo('lasca', 5); j.sel = 2; j.pit = .6; J.proj.length = 0; J.usou = 0; baixa(2); passa(60); confere('carrega sem atirar', J.tiro && !J.proj.length && tem('lasca') === 5); solta(2); passa(1); confere('atira ao soltar', J.proj.length === 1 && tem('lasca') === 4 && Math.hypot(...J.proj[0].v) > 36, J.proj[0]?.v); }
  // Talentos mostram a porcentagem atual; organizar junta as pilhas.
  { j.pontos = 2; j.tal = {}; j.inv[9] = N.novo('terra', 5); j.inv[20] = N.novo('terra', 7); tecla('KeyE'); const antes = tem('terra'); clica(document.querySelector('[data-acao=organizar]')); confere('organizar mochila', tem('terra') === antes && j.inv.slice(8).filter(s => s?.k === 'terra').length === 1, inv()); clica(document.querySelector('[data-aba=talentos]')); clica(document.querySelector('[data-tal=minerar]')); const v = () => document.querySelector('[data-cartao=minerar] .valor').textContent; confere('talento mostra porcentagem', v().startsWith('+15%'), v()); clica(document.querySelector('[data-tal=minerar]')); confere('porcentagem sobe', v().startsWith('+30%'), v()); tecla('KeyE'); }
  // Cama e porta ocupam dois blocos; quebrar um lado tira os dois e solta um item só.
  { zera(); j.vida = 20; j.mao2 = [null]; const k = (z, h = 0) => N.blocos[J.m.get(px, y + h, z)].k, soltos = n => J.solto.filter(s => s.s.k === n).reduce((a, s) => a + s.s.n, 0);
    for (let a = -1; a <= 1; a++) for (let b = -4; b <= 0; b++) for (let c = 0; c < 3; c++) T.por(px + a, y + c, pz + b, 0);
    j.inv[0] = N.novo('catre'); j.sel = 0; j.pit = -.65; passa(3); usa(); const zs = [-1, -2, -3, -4].filter(d => k(pz + d).startsWith('catre'));
    confere('cama ocupa dois blocos', zs.length === 2 && j.cama && !j.inv[0], [zs, j.cama]);
    J.solto.length = 0; T.quebrar(px, y, pz + zs[1]); confere('quebrar a cama tira as duas partes', !J.m.get(px, y, pz + zs[0]) && soltos('catre') === 1 && !j.cama, [soltos('catre'), j.cama]);
    { const guarda = [J.t, J.dia, j.vida, j.fome, j.bat, [...j.nasce], J.mobs]; Object.assign(j, { vida: 3, fome: 2, bat: 7 }); J.mobs = []; T.R.noite = 1; T.dormir({ x: px, y, z: pz }); await new Promise(f => setTimeout(f, 1900));
      confere('dormir recupera vida e fome, mas não a bateria', j.vida >= 20 && j.fome === 20 && j.bat < 12, [j.vida, j.fome, j.bat]); [J.t, J.dia, j.vida, j.fome, j.bat, j.nasce, J.mobs] = guarda; j.cama = null; }
    { const guarda = [j.inv.slice(), J.mobs, [...j.p], J.criativo, J.cont], base = [px, y + 12, pz], pos = (a, b, c) => [base[0] + a, base[1] + b, base[2] + c];
      j.p = [base[0] + .5, base[1], base[2] + .5]; J.cont = new Map(); j.inv.fill(null);
      T.por(...pos(3, 0, 0), B.bau); const bau = { t: 'bau', slots: Array(24).fill(null) }; bau.slots[5] = N.novo('tabua', 3); bau.slots[1] = N.novo('tabua', 4); J.cont.set(pos(3, 0, 0).join(), bau);
      T.abrirTela('mao'); const i = N.receitas.findIndex(r => r.k === 'graveto'), usa = N.receitas[i].usa; document.querySelector('[data-grupo="' + N.receitas[i].grupo + '"]').click();
      confere('avisa que conta o baú', /1 baú por perto/.test(document.querySelector('.estoque')?.textContent), document.querySelector('.estoque')?.textContent);
      document.querySelector('.rec[data-r="' + i + '"]').click(); confere('fabrica com o que está no baú', N.contar(j.inv, 'graveto') > 0 && N.contar(bau.slots, 'tabua') === 7 - usa.tabua, [N.contar(j.inv, 'graveto'), N.contar(bau.slots, 'tabua'), usa]); T.fecharTela();
      T.abrirTela('bau', pos(3, 0, 0).join()); document.querySelector('[data-acao=arrumar]').click(); confere('organizar o baú junta as pilhas', bau.slots[0]?.k === 'tabua' && bau.slots.filter(Boolean).length === 1, bau.slots.filter(Boolean)); T.fecharTela(); J.estado = 'jogo';
      T.por(...pos(3, 0, 0), 0); const hostil = (a, c) => ({ d: { mau: true }, p: [j.p[0] + a, j.p[1], j.p[2] + c] }); J.criativo = false; const yaw = j.yaw; j.yaw = 0; J.mobs = [hostil(6, 0), hostil(0, 60)];
      const h = T.hostisPerto(); confere('só o hostil perto é avisado, do lado certo', h.length === 1 && Math.abs(h[0].r - 90) < 1, h);
      T.perigo(); confere('seta e ponto na bússola', document.querySelectorAll('#perigo i').length === 1 && document.querySelectorAll('#rumoMobs i').length === 1); J.mobs = []; T.perigo(); j.yaw = yaw;
      confere('a céu aberto não é abrigo', !T.abrigo());
      for (let a = -2; a <= 2; a++) for (let b = -1; b <= 3; b++) for (let c = -2; c <= 2; c++) T.por(...pos(a, b, c), Math.abs(a) === 2 || Math.abs(c) === 2 || b === -1 || b === 3 ? B.pedra : 0);
      const casa = T.abrigo(); confere('casa fechada é abrigo', casa && casa.size === 27 && !casa.has(pos(4, 0, 0).join()), casa?.size);
      for (let a = -2; a <= 2; a++) for (let b = -1; b <= 3; b++) for (let c = -2; c <= 2; c++) T.por(...pos(a, b, c), 0);
      [j.p, J.criativo, J.cont] = [guarda[2], guarda[3], guarda[4]]; J.mobs = guarda[1]; guarda[0].forEach((s, n) => j.inv[n] = s); }
    zera(); J.solto.length = 0; j.inv[0] = N.novo('porta'); j.sel = 0; j.pit = -.65; passa(3); usa(); const dz = [-1, -2, -3].find(d => k(pz + d).startsWith('porta'));
    confere('porta tem dois blocos de altura', dz && k(pz + dz) === 'porta_x' && k(pz + dz, 1) === 'porta_x_cima', [dz, dz && k(pz + dz, 1)]);
    j.usou = 0; J.usou = 0; j.pit = -.5; passa(3); usa(); confere('porta abre inteira', k(pz + dz) === 'porta_z' && k(pz + dz, 1) === 'porta_z_cima', [k(pz + dz), k(pz + dz, 1)]);
    T.quebrar(px, y + 1, pz + dz); confere('quebrar a porta tira as duas partes', !J.m.get(px, y, pz + dz) && soltos('porta') === 1, soltos('porta')); J.solto.length = 0; }
  // Bússola: norte é -z, e o marcador segue a cama.
  { const txt = () => [...document.querySelectorAll('#rumos b')].filter(e => !e.hidden && e.style.left === '50%').map(e => e.textContent).join(); j.yaw = 0; T.quadro(1); const n = txt(); j.yaw = -Math.PI / 2; T.quadro(1); const l = txt(); confere('bússola: norte e leste', n === 'N' && l === 'L', [n, l]);
    j.cama = [Math.floor(j.p[0]) + 40, y, Math.floor(j.p[2])]; T.quadro(1); const m = document.querySelector('#rumoCama'); confere('bússola aponta para a cama', !m.hidden && Math.abs(parseFloat(m.style.left) - 50) < 3 && /4\d m|39 m/.test(m.textContent), [m.style.left, m.textContent]);
    T.OP.bussola = 0; T.quadro(1); confere('bússola pode ser escondida', document.querySelector('#bussola').hidden); T.OP.bussola = 1; j.cama = null; }
  // Diário: registra quem chega perto, não quem está atrás de parede.
  { zera(); j.diario = {}; J.t = .2; for (let a = -4; a <= 4; a++) for (let b = -5; b <= 4; b++) for (let c = 0; c < 3; c++) T.por(px + a, y + c, pz + b, b === -2 ? B.rocha : 0);
    T.criarMob('galhudo', [px + .5, y + .01, pz - 3.5]); passa(30); const antes = !!j.diario.galhudo; J.mobs.length = 0; T.criarMob('bolim', [px + .5, y + .01, pz + 3]); passa(30); confere('diário registra quem está à vista', !antes && !!j.diario.bolim, j.diario);
    tecla('KeyJ'); confere('J abre o diário', J.tela?.t === 'diario' && document.querySelector('[data-bicho=bolim] strong').textContent === 'Bolim' && document.querySelector('[data-bicho=galhudo] strong').textContent === '???'); tecla('KeyJ'); confere('J fecha o diário', J.estado === 'jogo'); J.mobs.length = 0; }
  // Placa de vidro: areia vira vidro, vidro vira placa; a placa deixa a luz passar.
  { zera(); j.vida = 20; j.mao2 = [null]; J.t = .2; const limpa = () => { for (let a = -4; a <= 4; a++) for (let b = -5; b <= 3; b++) for (let c = 0; c < 4; c++) T.por(px + a, y + c, pz + b, 0); }; limpa();
    const f = { slots: [N.novo('areia', 3), N.novo('carvao', 1), null], fogo: 0, total: 0, prog: 0, xp: 0 }; for (let i = 0; i < 300; i++) N.tickFornalha(f, .1); confere('areia funde em vidro', f.slots[2]?.k === 'vidro' && f.slots[2].n === 3, f.slots);
    confere('receita da placa', N.receitas.some(r => r.k === 'placa_vidro' && r.usa.vidro));
    j.inv[0] = N.novo('placa_vidro', 2); j.sel = 0; j.pit = -.65; passa(3); usa(); const dz = [-1, -2, -3].find(d => N.blocos[J.m.get(px, y, pz + d)].k === 'placa_x');
    confere('colocar placa de vidro', !!dz, dz); if (dz) { confere('vidro passa luz', J.m.luz(px, y, pz + dz, 0) === 15); const c = J.m.chunk(px >> 4, (pz + dz) >> 4); confere('vidro tem malha própria', !!c.g?.vid); J.solto.length = 0; T.quebrar(px, y, pz + dz); confere('placa volta ao quebrar', J.solto.some(s => s.s.k === 'placa_vidro')); } J.solto.length = 0;
    // Baú grande: dois blocos, 48 espaços, um item só ao quebrar.
    zera(); j.inv[0] = N.novo('bau_grande'); j.sel = 0; j.pit = -.65; passa(3); usa(); const partes = []; for (let a = -2; a <= 2; a++) for (let b = -3; b <= -1; b++) if (N.blocos[J.m.get(px + a, y, pz + b)].bauG) partes.push([px + a, y, pz + b]);
    confere('baú grande ocupa dois blocos', partes.length === 2, partes);
    if (partes.length === 2) { const prim = partes.find(p => !N.blocos[J.m.get(...p)].bauG.cabeca), sec = partes.find(p => p !== prim), c = J.cont.get(prim.join()); confere('baú grande tem 48 espaços', c?.slots.length === 48, c?.slots.length);
      c.slots[47] = N.novo('ferro', 9); T.abrirTela('bau', prim.join()); confere('tela do baú grande', document.querySelectorAll('#tela .esp[data-l=cont]').length === 48); T.fecharTela();
      J.solto.length = 0; T.quebrar(...sec); const q = k => J.solto.filter(s => s.s.k === k).reduce((n, s) => n + s.s.n, 0); confere('quebrar baú grande solta tudo', !J.m.get(...prim) && !J.m.get(...sec) && q('bau_grande') === 1 && q('ferro') === 9 && !J.cont.has(prim.join()), [q('bau_grande'), q('ferro')]); }
    J.solto.length = 0; J.mobs.length = 0;
    // Bichos evitam a água e saem dela.
    for (let a = -7; a <= 7; a++) for (let b = -9; b <= 3; b++) { T.por(px + a, y - 3, pz + b, B.terra); for (let c = -2; c < 4; c++) T.por(px + a, y + c, pz + b, c >= 0 ? 0 : b <= -3 ? N.AGUA : B.terra); }
    j.p = [px + .5, y + .001, pz + 2.5]; const molhado = q => !!N.NIVEL[J.m.get(Math.floor(q.p[0]), Math.floor(q.p[1] + .3), Math.floor(q.p[2]))];
    const a1 = T.criarMob('bolim', [px + .5, y + .01, pz - .5]); let entrou = false; for (let i = 0; i < 90; i++) { a1.alvoYaw = 0; a1.passeia = true; a1.pensa = 9; a1.medo = 0; passa(4); entrou ||= molhado(a1); } confere('bicho evita a água', !entrou, a1.p);
    J.mobs.length = 0; const a2 = T.criarMob('bolim', [px + .5, y - 1.5, pz - 4.5]); passa(600); confere('bicho sai da água', !molhado(a2) && a2.p[1] >= y - .1, a2.p); J.mobs.length = 0; }
  // Fogueira: ilumina, funde, entra na bússola e no mapa; baú abre antes da tela.
  { zera(); j.vida = 20; j.mao2 = [null]; J.t = .2; j.fogueiras = []; J.cont.clear(); J.mapa.clear(); for (let a = -4; a <= 4; a++) for (let b = -5; b <= 3; b++) { T.por(px + a, y - 1, pz + b, B.rocha); for (let c = 0; c < 4; c++) T.por(px + a, y + c, pz + b, 0); }
    j.p = [px + .5, y + .001, pz + .5]; j.v = [0, 0, 0]; j.yaw = 0;
    confere('receita da fogueira', N.receitas.some(r => r.k === 'fogueira' && r.em === 'mao'));
    j.inv[0] = N.novo('fogueira'); j.sel = 0; j.pit = -.65; passa(3); usa(); const dz = [-1, -2, -3].find(d => J.m.get(px, y, pz + d) === B.fogueira);
    confere('fogueira colocada e marcada', dz && j.fogueiras.length === 1 && J.m.luz(px, y, pz + dz, 0) >= 13, [dz, j.fogueiras]);
    T.quadro(2); confere('fogueira na bússola', document.querySelectorAll('#rumoFogos span').length === 1);
    j.pit = -.55; passa(3); j.usou = 0; J.usou = 0; usa(); confere('abre a fogueira', J.tela?.t === 'forno' && !!document.querySelector('#nomeFogo'), J.tela);
    const campo = document.querySelector('#nomeFogo'); campo.value = 'Acampamento'; campo.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-cor="4"]').click(); document.querySelector('[data-icone="1"]').click();
    confere('nome, cor e ícone da fogueira', j.fogueiras[0].nome === 'Acampamento' && j.fogueiras[0].cor === 4 && j.fogueiras[0].icone === 1, j.fogueiras[0]);
    j.inv[1] = N.novo('carne_crua', 2); j.inv[2] = N.novo('carvao', 2); T.abrirTela('forno', J.tela.k); document.querySelector('[data-poe="0|carne_crua"]').click(); document.querySelector('[data-poe="1|carvao"]').click(); passa(1200);
    const c = J.cont.get([px, y, pz + dz].join()); confere('fogueira cozinha', c.slots[2]?.k === 'carne_assada' && c.slots[2].n === 2, c.slots); confere('fogueira continua fogueira', J.m.get(px, y, pz + dz) === B.fogueira); T.fecharTela();
    tecla('KeyM'); confere('M abre o mapa', J.tela?.t === 'mapa' && !!document.querySelector('#cartografia') && J.mapa.size > 0 && document.querySelector('.marcas').textContent.includes('Acampamento'), J.mapa.size); tecla('KeyM'); confere('M fecha o mapa', J.estado === 'jogo');
    J.solto.length = 0; T.quebrar(px, y, pz + dz); const q = k => J.solto.filter(s => s.s.k === k).reduce((n, s) => n + s.s.n, 0); confere('quebrar a fogueira solta tudo e tira a marca', q('fogueira') === 1 && q('carne_assada') === 2 && !j.fogueiras.length && !J.cont.has([px, y, pz + dz].join()), [q('fogueira'), q('carne_assada')]); J.solto.length = 0;
    T.por(px, y, pz - 2, B.bau); J.cont.set([px, y, pz - 2].join(), { t: 'bau', slots: Array(24).fill(null) }); j.inv.fill(null); j.pit = -.55; passa(3); j.usou = 0; J.usou = 0; usa(); confere('baú anima antes da tela', J.estado === 'jogo' && J.m.get(px, y, pz - 2) === B.bau_ab, J.estado);
    T.quadro(30); confere('tela abre com a tampa aberta', J.tela?.t === 'bau'); T.fecharTela(); T.quadro(30); confere('baú volta a fechar', !J.bau && J.m.get(px, y, pz - 2) === B.bau); T.por(px, y, pz - 2, 0); J.solto.length = 0; }
  // Minimapa: aparece no canto, esconde com N, muda o zoom e é configurável no mapa.
  { zera(); const mini = () => document.querySelector('#mini'), antes = { ...T.OP }; T.OP.mini = 1; T.OP.miniZoom = 1; T.quadro(2);
    const r = mini().getBoundingClientRect(); confere('minimapa no canto inferior esquerdo', !mini().hidden && r.left < 40 && r.bottom > innerHeight - 200 && document.querySelector('#coords').getBoundingClientRect().top >= r.bottom, [r.left, r.bottom]);
    tecla('KeyN'); T.quadro(2); confere('N esconde o minimapa', mini().hidden); tecla('KeyN'); T.quadro(2); confere('N mostra de novo', !mini().hidden);
    tecla('Equal'); confere('+ aproxima', T.OP.miniZoom === 2, T.OP.miniZoom); tecla('Minus'); confere('- afasta', T.OP.miniZoom === 1, T.OP.miniZoom);
    tecla('KeyM'); document.querySelector('[data-mini="miniForma:1"]').click(); document.querySelector('[data-mini="miniGira:0"]').click(); tecla('KeyM'); T.quadro(2);
    confere('menu do mapa configura o minimapa', mini().classList.contains('quadrado') && T.OP.miniGira === 0 && JSON.parse(localStorage.getItem('terraveu-teste:opcoes')).miniForma === 1, T.OP);
    Object.assign(T.OP, antes); T.quadro(2); }
  // Mundo vivo: construção, placa, viagem, clima, água, criação, chefe e missões.
  { const limpa = () => { if (J.tela) T.fecharTela(); J.mobs.length = 0; J.solto.length = 0; J.proj.length = 0; J.tecla = {}; for (let a = -8; a <= 8; a++) for (let b = -13; b <= 6; b++) for (let c = -4; c < 6; c++) T.por(px + a, y + c, pz + b, c < 0 ? B.terra : 0, false); Object.assign(j, { p: [px + .5, y + .001, pz + .5], v: [0, 0, 0], yaw: 0, pit: 0, pico: y, vida: 20, fome: 20, barco: null, inv0: 0 }); passa(3); };
    const poe = (k, n = 1) => { j.inv.fill(null); j.inv[0] = N.novo(k, n); j.sel = 0; }, mira = (x, yy, z) => { const e = [j.p[0], j.p[1] + 1.6, j.p[2]], d = [x - e[0], yy - e[1], z - e[2]]; j.yaw = Math.atan2(-d[0], -d[2]); j.pit = Math.atan2(d[1], Math.hypot(d[0], d[2])); passa(2); }, aperta = () => { J.usou = 0; T.usar(); }, nb = id => N.blocos[id].k;
    J.t = .2; J.dia = 1; J.dif = 1; J.clima = { chove: false, i: 0, t: 1e6 }; j.fogueiras = []; j.cama = null; j.missoes = {}; j.stats = {};
    limpa(); T.por(px, y, pz - 2, B.degrau_tabua); J.tecla.KeyW = true; passa(24); J.tecla = {}; confere('sobe no meio bloco andando', Math.abs(j.p[1] - y - .5) < .05 || j.p[2] < pz - 2, j.p);
    limpa(); T.por(px, y, pz - 2, B.escada_pedra3); T.por(px, y, pz - 3, B.pedra); J.tecla.KeyW = true; passa(40); J.tecla = {}; confere('sobe a escada sem pular', j.p[1] > y + .9, j.p);
    limpa(); T.por(px, y, pz - 2, B.cerca0); T.por(px + 1, y, pz - 2, B.cerca0); confere('cercas se ligam', nb(J.m.get(px, y, pz - 2)) === 'cerca1' && nb(J.m.get(px + 1, y, pz - 2)) === 'cerca2', [nb(J.m.get(px, y, pz - 2)), nb(J.m.get(px + 1, y, pz - 2))]);
    J.tecla.KeyW = true; J.tecla.Space = true; passa(90); J.tecla = {}; confere('não se pula a cerca', j.p[2] > pz - 1.6, j.p);
    limpa(); T.por(px, y + 1, pz - 2, B.pedra); poe('lanterna'); mira(px + .5, y + 1.5, pz - 1); aperta(); const tw = J.m.get(px, y + 1, pz - 1); confere('tocha na parede', nb(tw).startsWith('tocha_w') && J.m.luz(px, y + 1, pz, 1) > 8, nb(tw)); T.por(px, y + 1, pz - 2, 0); confere('tocha cai sem apoio', !J.m.get(px, y + 1, pz - 1));
    limpa(); poe('letreiro', 2); mira(px + .5, y, pz - 1.5); aperta(); confere('placa abre o texto', J.tela?.t === 'placa', J.tela); const cp = document.querySelector('#textoPlaca'); if (cp) { cp.value = 'Minérios'; document.querySelector('#escrever').requestSubmit(); } passa(3); mira(px + .5, y + .5, pz - 1.5); T.quadro(2); confere('placa mostra o nome', [...document.querySelectorAll('#letreiros span')].some(e => !e.hidden && e.textContent === 'Minérios'), document.querySelector('#letreiros').innerHTML);
    limpa(); poe('pic_madeira'); j.inv[0].d = 8; T.por(px, y, pz - 2, B.rocha); mira(px + .5, y + .5, pz - 1.5); baixa(0); passa(100); solta(0); confere('avisa ferramenta gasta', j.inv[0]?.avisou === 1 && document.querySelector('#recado').textContent.includes('quase quebrando'), [j.inv[0], document.querySelector('#recado').textContent]);
    limpa(); T.por(px + 1, y, pz, B.fogueira); T.por(px - 6, y, pz - 10, B.fogueira); j.fogueiras = [{ p: [px + 1, y, pz], nome: 'Casa', cor: 0, icone: 0 }, { p: [px - 6, y, pz - 10], nome: 'Longe', cor: 1, icone: 1 }]; j.cama = [px + 6, y, pz - 8]; j.pontos = 4; const nv = j.nivel, gastos = () => 4 - j.pontos + j.nivel - nv; T.abrirTela('mapa'); // a missão da viagem pode subir o nível, que dá 1 ponto
    let bts = [...document.querySelectorAll('[data-viajar]')]; confere('viagem custa 1 e a cama 2', bts.map(b => b.dataset.custo).join() === '2,1', bts.map(b => b.textContent)); bts[1]?.click(); confere('viagem pede confirmação', j.pontos === 4 && bts[1].textContent.includes('Confirmar')); bts[1]?.click(); await espera(); passa(5); confere('viaja e gasta 1 ponto', gastos() === 1 && Math.hypot(j.p[0] - (px - 5.5), j.p[2] - (pz - 9.5)) < 4, [j.p, j.pontos]);
    T.abrirTela('mapa'); document.querySelector('[data-viajar][data-custo="2"]').click(); document.querySelector('[data-viajar][data-custo="2"]').click(); await espera(); passa(5); confere('fogueira para a cama gasta 2', gastos() === 3 && Math.hypot(j.p[0] - (px + 6.5), j.p[2] - (pz - 7.5)) < 5, [j.p, j.pontos]);
    j.p = [px - 3.5, y + .01, pz + 5.5]; T.abrirTela('mapa'); confere('longe da fogueira não viaja', !document.querySelector('[data-viajar]')); T.fecharTela(); passa(40); confere('missão da fogueira', j.missoes.fogo === 1 && tem('carne_assada') >= 3, [j.missoes, inv()]);
    T.abrirTela('diario'); confere('missões no diário', document.querySelectorAll('[data-missao]').length === 10 && document.querySelector('[data-missao=fogo].feita')); T.fecharTela();
    limpa(); T.por(px, y, pz - 2, B.fogueira); j.fogueiras = [{ p: [px, y, pz - 2], nome: 'Casa', cor: 0, icone: 0 }]; J.g.coluna = (c => (x, z) => ({ ...c(x, z), bio: 0 }))(J.g.coluna); J.clima = { chove: true, i: 1, t: 1e6 }; J.relFogo = 0; for (let c = 1; c < 40; c++) T.por(px, y + c, pz - 2, 0, false); passa(200); confere('chuva apaga a fogueira', J.m.get(px, y, pz - 2) === B.fogueira_apagada && j.fogueiras.length === 1, nb(J.m.get(px, y, pz - 2))); T.quadro(10);
    j.inv.fill(null); j.sel = 0; mira(px + .5, y + .2, pz - 1.5); aperta(); confere('na chuva não acende', J.m.get(px, y, pz - 2) === B.fogueira_apagada); J.clima = { chove: false, i: 0, t: 1e6 }; aperta(); confere('acende de novo', J.m.get(px, y, pz - 2) === B.fogueira && !J.cont.get(px + ',' + y + ',' + (pz - 2)).apagada);
    limpa(); for (let a = -5; a <= 5; a++) for (let b = -13; b <= -2; b++) { const borda = Math.abs(a) === 5 || b === -13 || b === -2; for (let c = -3; c < 0; c++) T.por(px + a, y + c, pz + b, borda || c === -3 ? B.rocha : N.AGUA, false); } passa(5);
    poe('vara'); mira(px + .5, y - .4, pz - 4); aperta(); confere('lança a linha', !!J.pesca, J.pesca); J.pesca && (J.pesca.t = .05); passa(10); confere('peixe fisga', J.pesca?.janela > 0); aperta(); confere('começa o minijogo', !!J.pesca?.jogo, J.pesca); J.estado = 'jogo'; T.simular(1, 1 / 60); confere('barra aparece', !document.querySelector('#pescaria').hidden);
    { J.estado = 'jogo'; let n = 0; while (J.pesca?.jogo && n++ < 2000) { const g = J.pesca.jogo; J.rato[2] = g.f > g.zona + .14 + g.vz * .25; T.simular(1, 1 / 60); } J.rato[2] = false; }
    const peixes = () => j.inv.reduce((s, x) => s + (x && x.k.startsWith('peixe_cru') ? x.n : 0), 0); confere('pesca um peixe', !J.pesca && peixes() === 1, inv());
    mira(px + .5, y - .4, pz - 4); aperta(); J.pesca && (J.pesca.t = .05); passa(10); aperta(); J.estado = 'jogo'; J.rato = [false, false, false]; if (J.pesca?.jogo) { J.pesca.jogo.zona = 0; J.pesca.jogo.f = J.pesca.jogo.alvo = .95; J.pesca.jogo.troca = 99; } for (let n = 0; n < 400 && J.pesca; n++) T.simular(1, 1 / 60); confere('sem brigar o peixe escapa', !J.pesca && peixes() === 1, J.pesca); T.quadro(5);
    { const antes = j.inv.slice(); j.inv.fill(null); j.inv[0] = { k: 'peixe_cru_perfeita', n: 1 }; confere('peixe de qualidade vale mais', N.itens.peixe_cru_perfeita.come > N.itens.peixe_cru.come && N.FUSAO.peixe_cru_boa[0] === 'peixe_assado_boa' && N.contar(j.inv, 'peixe_cru') === 1); j.inv.splice(0, j.inv.length, ...antes); }
    confere('peixe assa', N.FUSAO.peixe_cru?.[0] === 'peixe_assado');
    J.peixes.length = 0; J.peixes.push({ p: [px + .5, y - 1.3, pz - 7], yaw: 0, fase: 0, tam: 1, e: { nome: "teste", cor: [1, .5, .5], rabo: [1, .5, .5], t: [.13, .2, .42], v: .9 }, vira: 0 }); passa(600); const f0 = J.peixes.find(f => Math.abs(f.p[1] - (y - 1.3)) < .01); confere('peixe fica na água', f0 && !!N.NIVEL[J.m.get(...f0.p.map(Math.floor))], J.peixes.slice(0, 3));
    poe('barco'); mira(px + .5, y - .4, pz - 3); aperta(); confere('barco na água', J.barcos.length === 1 && !j.inv[0], J.barcos); if (J.barcos[0]) { mira(...[0, 1, 2].map(i => J.barcos[0].p[i])); aperta(); const z0 = J.barcos[0].p[2]; confere('embarca', j.barco === 0, j.barco); j.yaw = 0; J.barcos[0].yaw = 0; J.tecla.KeyW = true; passa(70); J.tecla = {}; confere('barco anda sobre a água', J.barcos[0].p[2] < z0 - 1.5 && Math.abs(j.p[2] - J.barcos[0].p[2]) < .1, [z0, J.barcos[0].p, j.p]); T.quadro(4); J.barcos[0].p[2] = pz - 3.5; J.barcos[0].v = 0; J.tecla.KeyC = true; passa(5); confere('desembarca em terra', j.barco === null && !N.NIVEL[J.m.get(...j.p.map(Math.floor))], j.p); }
    limpa(); j.inv.fill(null); j.inv[0] = N.novo('espiga', 4); j.sel = 0; const b1 = T.criarMob('bolim', [px + .5, y + .01, pz - 1.6]), b2 = T.criarMob('bolim', [px + 1.4, y + .01, pz - 1.6]); for (const m of [b1, b2]) { mira(m.p[0], m.p[1] + .5, m.p[2]); aperta(); } confere('alimenta os dois', b1.manso && b2.manso && j.inv[0]?.n === 2, [b1.amor, b2.amor, j.inv[0]]); passa(300); const fi = J.mobs.find(m => m.filhote > 0); confere('nasce um filhote', fi && fi.h < b1.h, J.mobs.length);
    j.inv[1] = N.novo('tesoura', 1); j.sel = 1; J.mobs = [b1]; b1.p = [px + .5, y + .01, pz - 1.6]; b1.v = [0, 0, 0]; j.p = [px + .5, y + .001, pz + .5]; mira(b1.p[0], b1.p[1] + .5, b1.p[2]); aperta(); passa(30); confere('tosa sem matar', J.mobs.includes(b1) && b1.pelado > 0 && (tem('felpa') > 0 || J.solto.some(s => s.s.k === 'felpa')), inv());
    b1.p = [px + 90, y, pz]; passa(2); confere('rebanho é guardado ao se afastar', J.rebanho.length === 1 && !J.mobs.includes(b1), J.rebanho); J.rebanho[0].p = [px + .5, y + .01, pz - 3]; passa(2); confere('rebanho volta', !J.rebanho.length && J.mobs.some(m => m.manso));
    limpa(); J.dia = 3; J.t = .7; J.chefeDia = 0; for (let i = 0; i < 20; i++) { J.mobs = J.mobs.filter(m => m.d.chefe); j.vida = 20; j.inv0 = 5; T.quadro(1); passa(60); } confere('esperou a noite vivo', J.estado === 'jogo', J.estado); confere('o Guardião não surge mais à noite', !J.mobs.some(m => m.t === 'guardiao') && document.querySelector('#chefe').hidden, J.mobs.map(m => m.t));
    { limpa(); J.dif = 1; const g = T.criarMob('guardiao', [px + .5, y + .01, pz - 6]); j.vida = 20; T.quadro(1); passa(3); confere('chamado, o Guardião luta com a barra e o nome dele', T.CH.m === g && !document.querySelector('#chefe').hidden && document.querySelector('#chefe span').textContent === 'Guardião do Véu', document.querySelector('#chefe span').textContent); let magias = 0; for (let i = 0; i < 1500 && !magias; i++) { j.vida = 20; j.inv0 = 5; passa(1); magias = T.MG.ativas.filter(m => m.dono === g && m.tipo !== 'coroa').length; } confere('o Guardião conjura', magias > 0, [g.ch.estado, J.estado, J.dif, g.p, j.p]);
      j.inv.fill(null); j.inv[0] = N.novo('esp_prisma', 1); j.sel = 0; for (let i = 0; i < 400 && !g.ch.fatal; i++) { j.p = [px + .5, y + .001, pz + .5]; j.v = [0, 0, 0]; g.p = [px + .5, y + .01, pz - 1.8]; g.v = [0, 0, 0]; j.vida = 20; j.inv0 = 5; j.inv[0].d = 999; mira(px + .5, y + 1.6, pz - 1.8); J.recarga = 0; T.atacar(); for (let q = 0; q < 90 && J.atq && !J.atq.acertou; q++) passa(1); } passa(330); confere('Guardião é vencido, deixa a coroa e conclui a missão', !J.mobs.includes(g) && (J.solto.some(s => s.s.k === 'coroa_veu') || tem('coroa_veu') > 0) && j.stats.chefes === 1 && j.missoes?.chefe === 1, [g.vida, j.stats.chefes, j.missoes?.chefe, inv()]); T.CH.volta = {}; }
    J.t = .2; J.dia = 1; limpa(); T.por(px, y, pz - 3, B.letreiro_x); J.cont.set(px + ',' + y + ',' + (pz - 3), { t: 'placa', texto: 'Porto' }); J.barcos = [{ p: [px + 2.5, y + .9, pz + .5], yaw: 0, v: 0 }]; J.rebanho = [{ t: 'bolim', p: [px + .5, y + .01, pz - 2], vida: 8 }]; passa(2); T.salvar(); T.carregar(J.id); J.semTrava = true; await espera(); j = J.j; passa(5); confere('salva barco, placa e rebanho', J.barcos.length === 1 && J.cont.get(px + ',' + y + ',' + (pz - 3))?.texto === 'Porto' && J.mobs.some(m => m.manso), [J.barcos, J.mobs.length]);
    for (const k of ['degrau_tabua', 'escada_pedra', 'cerca', 'letreiro', 'vara', 'barco', 'tesoura', 'peixe_cru', 'peixe_assado', 'coroa_veu']) { poe(k); T.quadro(2); } confere('itens novos desenham na mão', true); T.abrirTela('bancada', '0,0,0'); confere('receitas novas', ['cerca', 'barco', 'vara', 'tesoura', 'letreiro'].every(k => N.receitas.some(r => r.k === k))); T.fecharTela(); }
  // Fazenda: água, adubo, qualidade, replantio, missões e árvore.
  { if (J.tela) T.fecharTela(); J.estado = 'jogo'; J.mobs.length = 0; J.solto.length = 0; J.barcos = []; J.tecla = {}; j.barco = null; for (let a = -8; a <= 8; a++) for (let b = -13; b <= 6; b++) for (let c = -2; c <= 6; c++) T.por(px + a, y + c, pz + b, c < 0 ? B.terra : 0); Object.assign(j, { p: [px + .5, y + .001, pz + .5], v: [0, 0, 0], vida: 20, fome: 20 }); J.clima = { chove: false, i: 0, t: 999 }; J.cresce.clear(); J.plantas.clear(); J.solo.clear(); J.dia = 1; J.t = .2; j.stats = {}; j.metas = {}; j.inv.fill(null);
    const cx = px, cz = pz - 2, chao = () => N.blocos[J.m.get(cx, y - 1, cz)], pl = () => N.blocos[J.m.get(cx, y, cz)], mira = () => { const d = [cx + .5 - j.p[0], y - .02 - (j.p[1] + 1.6), cz + .5 - j.p[2]]; j.yaw = Math.atan2(-d[0], -d[2]); j.pit = Math.atan2(d[1], Math.hypot(d[0], d[2])); passa(2); };
    const poe = (k, n = 1) => { j.inv[0] = N.novo(k, n); j.sel = 0; J.usou = 0; }, clique = () => { J.usou = 0; usa(); passa(15); };
    T.por(cx, y - 1, cz, B.arada); mira(); poe('adubo'); clique(); confere('adubar canteiro', chao().adubo, chao().k);
    poe('semente'); clique(); confere('plantar no adubo', pl().cultura?.c === 'trigo', pl().k);
    T.por(cx + 2, y - 1, cz, B.agua); passa(90); confere('água perto deixa úmido', /umida/.test(chao().k), chao().k);
    for (let i = 0; i < 3; i++) { passa(60 * 3); J.cresce.set([cx, y, cz].join(), .05); passa(40); }
    confere('trigo amadurece', pl().cultura?.e === 3, pl().k); j.inv[0] = null; J.usou = 0; J.solto.length = 0; mira(); clique();
    const caiu = [...J.solto.map(o => o.s), ...j.inv.filter(Boolean)]; confere('colheita perfeita e replantio', caiu.some(s => s.k === 'espiga_perfeita') && pl().cultura?.e === 0 && !chao().adubo, caiu.map(s => s.k + ':' + s.n));
    confere('contar e gastar qualidades', N.contar([{ k: 'espiga_boa', n: 2 }, { k: 'espiga', n: 1 }], 'espiga') === 3);
    T.por(cx + 2, y - 1, cz, B.terra); T.por(cx, y, cz, 0); T.por(cx, y - 1, cz, B.arada); J.solo.clear(); passa(90); poe('regador'); mira(); clique(); confere('regador molha', /umida/.test(chao().k) && j.inv[0].d === 11, [chao().k, j.inv[0]?.d]);
    const pontos = j.pontos; j.stats.h_trigo = 10; passa(120); confere('missão dá 3 pontos', j.pontos === pontos + 3 && j.metas.horta, [pontos, j.pontos]);
    T.abrirTela('diario'); confere('diário mostra plantação', document.querySelectorAll('[data-meta]').length === 5 && document.querySelectorAll('[data-cultura]').length === 5); T.fecharTela(); J.estado = 'jogo';
    T.por(cx, y - 1, cz, B.terra); T.por(cx, y, cz, B.muda_fruta); J.cresce.set([cx, y, cz].join(), .05); passa(60); let frutas = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let h = 2; h <= 4; h++) frutas += J.m.get(cx + a, y + h, cz + b) === B.folha_fruta; confere('muda vira árvore com frutas', J.m.get(cx, y, cz) === B.tronco_mar && frutas > 0, frutas);
    j.inv.fill(null); for (const k of ['adubo', 'regador', 'cenoura', 'abobora', 'algodao', 'torta_perfeita', 'maca', 'muda_fruta', 'lanterna_abobora']) { poe(k); T.quadro(2); } confere('itens da fazenda desenham', true); }
  // Modo construtor.
  { if (J.tela) T.fecharTela(); T.criarMundo('obra', '2024', 1, 1); J.semTrava = true; await espera(); J.t = .2; const k = J.j, X = Math.floor(k.p[0]), Y = Math.floor(k.p[1] + .01), Z = Math.floor(k.p[2]);
    for (let a = -4; a <= 4; a++) for (let b = -5; b <= 3; b++) for (let c = -1; c < 7; c++) T.por(X + a, Y + c, Z + b, c < 0 ? B.terra : 0, false); Object.assign(k, { p: [X + .5, Y + .001, Z + .5], v: [0, 0, 0], yaw: 0, pit: 0, pico: Y }); passa(5);
    confere('mundo construtor', J.criativo && document.body.classList.contains('criativo') && k.inv[0]?.k === 'tabua', k.inv[0]);
    k.vida = 20; T.ferir(99, 'teste'); confere('sem dano', k.vida === 20);
    k.sel = 0; k.pit = -.9; passa(3); for (let i = 0; i < 3; i++) { J.usou = 0; T.usar(); passa(20); } confere('blocos infinitos', k.inv[0].n === 1 && J.alvo?.id === B.tabua, [k.inv[0], J.alvo]);
    T.por(X, Y, Z - 2, B.rocha); k.pit = -.55; passa(3); const alvo = J.alvo; baixa(0); passa(2); solta(0); confere('quebra na hora e sem largar', alvo && !J.m.get(alvo.x, alvo.y, alvo.z) && !J.solto.length, [alvo, J.solto.length]);
    tecla('Space'); tecla('Space', 'keyup'); tecla('Space'); passa(60); const alto = k.p[1]; tecla('Space', 'keyup'); passa(60); confere('voa e fica no ar', J.voa && alto > Y + 3 && Math.abs(k.p[1] - alto) < 1, [J.voa, alto, k.p[1]]); J.tecla.KeyC = true; passa(150); J.tecla = {}; confere('pousa ao descer', !J.voa && k.chao, [J.voa, k.p]);
    { J.voa = false; tecla('Space'); tecla('Space', 'keyup'); tecla('Space'); passa(40); tecla('Space', 'keyup'); passa(30); const h = k.p[1]; tecla('ShiftLeft'); passa(12); tecla('ShiftLeft', 'keyup'); confere('Shift desce no voo', J.voa && k.p[1] < h - 1, [h, k.p[1]]); tecla('ShiftLeft'); passa(120); tecla('ShiftLeft', 'keyup'); passa(10); confere('pousa descendo', !J.voa, [J.voa, k.p[1]]); }
    tecla('KeyE'); confere('E abre o catálogo', J.tela?.t === 'criativo' && document.querySelectorAll('#catalogo [data-dar]').length > 10, J.tela);
    const abas = [...document.querySelectorAll('[data-cat]')]; let soma = 0; for (const a of abas) { a.click(); soma += document.querySelectorAll('#catalogo [data-dar]').length; } confere('catálogo tem tudo', abas.length === 10 && soma === Object.values(N.itens).filter(i => !i.q).length, [soma, Object.keys(N.itens).length]);
    { document.querySelector('[data-cat="Blocos"]').click(); const antes = k.inv.map(s => s && { ...s }), sel = k.sel; k.sel = 8; k.inv[8] = null;
      document.querySelector('[data-dar="rocha"]').dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true })); confere('Shift pega a pilha', k.inv[8]?.k === 'rocha' && k.inv[8].n === N.itens.rocha.max, k.inv[8]);
      document.querySelector('[data-vaga="8"]').dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true })); confere('Shift na barra remove', !k.inv[8], k.inv[8]);
      document.querySelector('[data-vista="clima"]').click(); document.querySelector('[data-ritmo="0"]').click(); confere('para o dia', J.clima.ritmo === 0, J.clima); document.querySelector('[data-ritmo="1"]').click();
      document.querySelector('[data-vista="mov"]').click(); confere('destinos de teleporte', document.querySelectorAll('[data-bioma]').length === 9); document.querySelector('[data-vista="itens"]').click(); k.inv = antes; k.sel = sel; }
    const bc = document.querySelector('#buscaCat'); bc.value = 'gelo'; bc.dispatchEvent(new Event('input')); document.querySelector('[data-dar=gelo]')?.click(); confere('pega qualquer bloco', k.inv[k.sel]?.k === 'gelo', k.inv.slice(0, 8));
    bc.value = 'bolim'; bc.dispatchEvent(new Event('input')); document.querySelector('[data-dar=ovo_bolim]')?.click(); T.fecharTela(); J.mobs.length = 0; k.pit = -.7; passa(3); J.usou = 0; T.usar(); confere('chama criatura', J.mobs.some(m => m.t === 'bolim' && m.manso), J.mobs.length);
    J.mobs.length = 0; J.t = .7; T.criarMob('espreita', [X + .5, Y + .2, Z - 3]); passa(300); confere('hostil não ataca', k.vida === 20); T.abrirTela('diario'); confere('sem missões no construtor', !document.querySelector('.missao')); T.fecharTela();
    T.salvar(); T.carregar(J.id); J.semTrava = true; await espera(); confere('modo é salvo', J.criativo === true); }
  // Mercadores, ruínas e guia inicial.
  { if (J.tela) T.fecharTela(); T.criarMundo('troca', '5', 1); J.semTrava = true; await espera(); J.t = .2;
    let e; for (let i = 0; i < 40 && !e; i++) e = J.g.estruturasPerto(i * 128, 0).find(q => q.tipo === 'minerador');
    Object.assign(J.j, { p: [e.x + .5, e.h + 1, e.z + 3.4], v: [0, 0, 0], yaw: 0, pit: -.12, pico: e.h + 1 }); await espera(); J.pronto = false; await espera(); passa(30);
    confere('posto marcado no mapa', J.j.postos?.some(p => p.tipo === 'minerador'), J.j.postos);
    J.j.p = [e.x + .5, e.h + 1, e.z + 2.6]; J.j.sel = 7; J.j.inv[7] = null; passa(3); J.usou = 0; T.usar(); confere('abre a conversa', J.tela?.t === 'troca' && document.querySelectorAll('[data-pergunta]').length === 4 && !!document.querySelector('[data-dica]') && !document.querySelector('[data-troca]'), J.tela);
    const negociar = k => { T.abrirTela('troca', k); document.querySelector('[data-ver=trocas]').click(); };
    tecla('Digit' + ([...document.querySelectorAll('.opcao')].findIndex(b => b.dataset.ver === 'trocas') + 1)); confere('número escolhe negociar', document.querySelectorAll('[data-troca]').length === 8, J.tela);
    document.querySelector('[data-ver=conversa]').click(); confere('volta à conversa', !document.querySelector('[data-troca]') && document.querySelector('[data-pergunta]'));
    J.j.inv[0] = { k: 'carvao', n: 40 }; negociar(e.x + ',' + e.z); document.querySelector('[data-troca="0"]').click();
    const tem = k => J.j.inv.reduce((s, x) => s + (x?.k === k ? x.n : 0), 0); confere('troca entrega o item', tem('lanterna') >= 6 && tem('carvao') === 28, [tem('lanterna'), tem('carvao')]);
    document.querySelector('[data-troca="0"]').click(); document.querySelector('[data-troca="0"]').click(); confere('estoque acaba no dia', tem('carvao') === 4 && document.querySelector('[data-troca="0"]').disabled, tem('carvao'));
    const ch = e.x + ',' + e.z, posto = J.j.postos.find(p => p.p[0] + ',' + p.p[2] === ch);
    T.abrirTela('troca', ch); { const vistas = new Set(); for (let i = 0; i < 3; i++) { document.querySelectorAll('[data-pergunta]').forEach(b => vistas.add(b.textContent.replace(/^\d/, ''))); document.querySelector('[data-outros]').click(); } confere('amigo ouve dez assuntos', vistas.size === 10, [...vistas]); }
    { const fala = () => document.querySelector('.conversa .fala').getAttribute('aria-label'); document.querySelector('[data-dica]').click(); const a = fala(); document.querySelector('[data-dica]').click(); confere('cada dica é diferente', a && a !== fala(), [a, fala()]); }
    while (!document.querySelector('[data-pergunta="0"]')) document.querySelector('[data-outros]').click();
    document.querySelector('[data-pergunta="0"]').click(); confere('mercador responde', /Onde eu caí/.test(document.querySelector('.conversa .eu').textContent) && posto.ouviu.includes(0), document.querySelector('.conversa').textContent);
    { const vezes = posto.trocas; posto.trocas = 0; T.abrirTela('troca', ch); confere('confiança libera perguntas', document.querySelectorAll('[data-pergunta]').length === 4); posto.trocas = vezes; }
    T.abrirTela('troca', ch); J.t = .7; J.estado = 'tela'; T.quadro(3); confere('anoiteceu, posto fecha', !J.tela, J.tela);
    J.estado = 'jogo'; J.j.sel = 7; J.j.inv[7] = null; J.j.yaw = 0; J.j.pit = -.12; J.usou = 0; T.usar(); confere('não atende à noite', !J.tela, J.tela); J.t = .2;
    T.abrirTela('troca', ch);
    confere('vira Amigo mercador', posto.trocas === 3 && document.querySelector('.amizade.on'), posto);
    J.j.inv[1] = { k: 'cobre', n: 5 }; negociar(ch); document.querySelector('[data-troca="1"]').click(); confere('desconto de amigo', tem('cobre') === 0 && tem('ferro') >= 3, [tem('cobre'), tem('ferro')]);
    document.querySelector('[data-favorito]').click(); T.fecharTela(); J.estado = 'jogo'; J.j.fogueiras.length = 0; T.quadro(12); confere('favorito na bússola', J.j.postoFav === ch && document.querySelector('#rumoFogos').children.length === 1, J.j.postoFav);
    T.abrirTela('mapa'); confere('favorito no mapa maior', document.querySelector('.marcas .favorito.on'), J.j.postos.length); T.fecharTela();
    T.fecharTela(); J.estado = 'jogo'; J.j.passo = 0; T.quadro(2); confere('guia aparece', !document.querySelector('#passo').hidden && /Guia \d+ de 17/.test(document.querySelector('#passo').textContent) && !!document.querySelector('#passo .como')?.textContent, document.querySelector('#passo').textContent);
    T.abrirTela('diario'); confere('diário tem o manual', document.querySelectorAll('.manual details').length === 12 && /Reparo 1/.test(document.querySelector('.manual').textContent) && !/undefined/.test(document.querySelector('.manual').textContent), document.querySelector('.manual')?.textContent.slice(0, 200)); T.fecharTela(); J.estado = 'jogo';
    { const pa = J.j.passo, textos = []; for (let p = 0; p < 17; p++) { J.j.passo = p; J.dia = 1; T.quadro(8); textos.push(document.querySelector('#passo').textContent); } confere('todos os passos têm texto', textos.every(x => x && !/undefined|NaN/.test(x)), textos.filter(x => /undefined|NaN/.test(x))); J.j.passo = pa; }
    T.OP.guia = 0; T.quadro(12); confere('guia desliga', document.querySelector('#passo').hidden); T.OP.guia = 1;
    const bk = '10,15,10'; J.cont.set(bk, { t: 'bau', slots: Array(24).fill(null) }); T.salvar(); T.carregar(J.id); J.semTrava = true; await espera(); confere('baú de mina aberto é preservado', [...J.ed.values()].some(m => [...m.values()].includes(B.bau)) && J.j.postos.length); }
  // Lava, caverna, vida aquática e relevo distante.
  { T.criarMundo('lava', '5', 1); J.semTrava = true; await espera(); J.t = .2; const k = J.j, X = Math.floor(k.p[0]), Z = Math.floor(k.p[2]), Y = 70;
    for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) { T.por(X + a, Y - 1, Z + b, B.rocha, false); for (let h = 0; h < 4; h++) T.por(X + a, Y + h, Z + b, 0, false); }
    T.por(X, Y, Z - 3, B.magma); Object.assign(k, { p: [X + .5, Y, Z + 3.5], v: [0, 0, 0], pico: Y, inv0: 0, vida: 20 }); passa(400);
    confere('lava escorre', N.LAVA[J.m.get(X + 1, Y, Z - 3)] > 0 && N.LAVA[J.m.get(X + 2, Y, Z - 3)] > 0, J.m.get(X + 1, Y, Z - 3));
    k.p = [X + .5, Y, Z - 2.5]; k.v = [0, 0, 0]; k.pico = Y; passa(40); confere('lava queima e fere', k.fogo > 0 && k.vida < 20 && !document.querySelector('#queima').hidden, [k.fogo, k.vida]);
    T.por(X + 4, Y, Z + 2, B.agua); k.p = [X + 4.5, Y, Z + 2.5]; k.v = [0, 0, 0]; k.vida = 20; passa(20); confere('água apaga o fogo', !(k.fogo > 0) && document.querySelector('#queima').hidden, k.fogo);
    k.p = [X + .5, Y, Z + 4.5]; k.vida = 20; T.por(X, Y, Z - 4, B.agua); passa(200); confere('água vira basalto na lava', J.m.get(X, Y, Z - 3) === B.basalto, J.m.get(X, Y, Z - 3));
    for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) T.por(X + a, Y, Z + b, 0, false); J.fluxo.clear(); J.fluxoLava.clear(); T.criarMob('bolim', [X + 2.5, Y, Z + .5]); const bicho = J.mobs.at(-1); bicho.fogo = 2; const v0 = bicho.vida; passa(30); confere('criatura em chamas perde vida', bicho.vida < v0 || !J.mobs.includes(bicho), [v0, bicho.vida]);
    T.por(X - 3, Y, Z, B.agua, false); T.por(X - 3, Y - 1, Z, B.alga); T.quebrar(X - 3, Y - 1, Z); confere('arrancar alga deixa água', J.m.get(X - 3, Y - 1, Z) === B.agua, J.m.get(X - 3, Y - 1, Z));
    for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) T.por(X + a, 30, Z + b, B.rocha, false);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let h = 31; h < 34; h++) T.por(X + a, h, Z + b, 0, false);
    Object.assign(k, { p: [X + .5, 31, Z + .5], v: [0, 0, 0], pico: 31, inv0: 9 }); passa(10); J.estado = 'jogo'; T.quadro(90); confere('caverna detectada', J.caverna === true && !T.R.lon.visible, [J.caverna, J.livre]);
    Object.assign(k, { p: [X + .5, Y, Z + 4.5], v: [0, 0, 0], pico: Y }); for (let i = 0; i < 200 && !T.R.malhaLonge; i++) { T.quadro(1); await new Promise(f => setTimeout(f, 15)); }
    T.quadro(90); confere('relevo distante desenhado', T.R.malhaLonge && T.R.lon.visible && !J.caverna);
    let mar; for (let x = -600; x <= 600 && !mar; x += 24) for (let z = -600; z <= 600 && !mar; z += 24) if (J.g.coluna(x, z).h < N.MAR - 5 && J.g.coluna(x, z).sumi === undefined && J.g.coluna(x + 12, z).h < N.MAR - 3 && J.g.coluna(x, z + 12).h < N.MAR - 3) mar = [x, z];
    Object.assign(k, { p: [mar[0] + .5, N.MAR + 3, mar[1] + .5], v: [0, 0, 0], pico: N.MAR + 3 }); J.criativo = true; J.voa = true; J.pronto = false; await espera(); for (let i = 0; i < 400; i++) { T.quadro(1); if (i % 20 === 0) await new Promise(f => setTimeout(f, 40)); }
    const especies = new Set(J.peixes.map(f => f.e.nome)); confere('várias espécies de peixe', J.peixes.length >= 8 && especies.size >= 3, [J.peixes.length, ...especies]);
    J.criativo = false; J.voa = false; }
  // A queda: abertura e cápsula em mundo novo.
  { T.criarMundo('queda', '5', 1, 0, true); confere('abertura da história', J.estado === 'historia' && !document.querySelector('#abertura').hidden, J.estado);
    document.querySelector('#acordar').click(); J.semTrava = true; confere('acordar começa o jogo', J.estado === 'jogo' && document.querySelector('#abertura').hidden, J.estado);
    await espera(); for (let i = 0; i < 300 && J.j.capPend; i++) { T.quadro(1); await new Promise(f => setTimeout(f, 12)); }
    const c = J.j.capsula; confere('cápsula caída', c && J.m.get(c[0], c[1] + 4, c[2]) === B.casco_luz, c);
    const bau = c && [...J.cont].find(([, v]) => v.slots?.some(s => s?.k === 'lanterna')); confere('baú de suprimentos', bau && J.m.get(...bau[0].split(',').map(Number)) === B.bau, bau);
    confere('jogador não fica preso', c && Math.hypot(c[0] + .5 - J.j.p[0], c[2] + .5 - J.j.p[2]) > 3, [c, J.j.p]);
    T.salvar(); T.carregar(J.id); J.semTrava = true; await espera(); confere('cápsula é salva', J.j.capsula && !J.j.capPend && J.m.get(c[0], c[1] + 4, c[2]) === B.casco_luz); }
  // Espinheiro: quebrar a base, ou o chão, derruba a coluna inteira.
  { if (J.tela) T.fecharTela(); T.criarMundo('espinho', '5', 1); J.semTrava = true; await espera(); const X = Math.floor(J.j.p[0]) + 3, Z = Math.floor(J.j.p[2]), Y = 70;
    const planta = () => { T.por(X, Y - 1, Z, B.areia, false); for (let h = 0; h < 3; h++) T.por(X, Y + h, Z, B.espinheiro); };
    const sobra = () => [0, 1, 2].filter(h => J.m.get(X, Y + h, Z) === B.espinheiro).length;
    planta(); T.quebrar(X, Y, Z); confere('espinheiro cai pela base', sobra() === 0, sobra());
    planta(); T.quebrar(X, Y - 1, Z); confere('espinheiro cai sem o chão', sobra() === 0, sobra());
    planta(); T.quebrar(X, Y + 2, Z); confere('quebrar o topo mantém o resto', sobra() === 2, sobra()); }
  // Construtor: itens não acabam e a mochila de um mundo não passa para outro.
  { T.salvar(); T.criarMundo('obra A', '5', 1, 1); J.semTrava = true; await espera(); const a = J.id;
    J.j.inv[0] = { k: 'corda', n: 7 }; J.j.sel = 0; const X = Math.floor(J.j.p[0]) + 3, Z = Math.floor(J.j.p[2]); for (let h = 0; h < 4; h++) T.por(X, 80 + h, Z, 0, false);
    J.alvo = { x: X, y: 80, z: Z, id: B.pedra, n: [0, 1, 0] }; T.por(X, 80, Z, B.pedra); for (let i = 0; i < 3; i++) { J.alvo = { x: X, y: 80 + i, z: Z, id: J.m.get(X, 80 + i, Z), n: [0, 1, 0] }; J.alvoMob = null; J.usou = 0; T.usar(); }
    confere('construtor não gasta itens', J.m.get(X, 81, Z) === B.corda && J.j.inv[0]?.n === 7, [J.m.get(X, 81, Z), J.j.inv[0]?.n]);
    T.salvar(); T.criarMundo('obra B', '5', 1, 1); J.semTrava = true; await espera(); const b = J.id;
    confere('mundo novo não herda a mochila', !J.j.inv.some(s => s?.k === 'corda'), J.j.inv[0]);
    J.j.inv[0] = { k: 'felpa', n: 3 }; T.salvar(); T.carregar(a); J.semTrava = true; await espera();
    confere('cada mundo guarda a própria mochila', J.j.inv[0]?.k === 'corda' && !J.j.inv.some(s => s?.k === 'felpa'), J.j.inv[0]);
    T.carregar(b); J.semTrava = true; await espera(); confere('e a do outro continua lá', J.j.inv[0]?.k === 'felpa', J.j.inv[0]); }
  // Câmera: V alterna as três vistas, e a parede aproxima a terceira pessoa.
  { if (J.tela) T.fecharTela(); T.criarMundo('vista', '5', 1); J.semTrava = true; await espera(); const k = J.j, X = Math.floor(k.p[0]), Z = Math.floor(k.p[2]), Y = 90;
    for (let x = -6; x <= 6; x++) for (let z = -6; z <= 8; z++) for (let y = -1; y <= 6; y++) T.por(X + x, Y + y, Z + z, y < 0 ? B.pedra : 0, false);
    Object.assign(k, { p: [X + .5, Y, Z + .5], v: [0, 0, 0], pico: Y, yaw: 0, pit: 0 }); J.estado = 'jogo';
    const longe = () => Math.hypot(T.R.cam.position.x - k.p[0], T.R.cam.position.z - k.p[2]), V = () => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyV' })); T.quadro(3); };
    T.quadro(20); confere('começa em primeira pessoa', longe() < .2, longe());
    V(); confere('V põe a câmera atrás', longe() > 3 && T.R.cam.position.z > k.p[2], longe());
    for (let y = 0; y <= 4; y++) for (let x = -2; x <= 2; x++) T.por(X + x, Y + y, Z + 2, B.pedra, false); T.quadro(3);
    confere('parede aproxima a câmera', T.R.cam.position.z < Z + 2 && longe() > .5, T.R.cam.position.z - Z);
    V(); confere('V vira para a frente', T.R.cam.position.z < k.p[2] - 3, T.R.cam.position.z - k.p[2]);
    V(); confere('V volta à primeira pessoa', longe() < .2, longe()); }
  // Jetpack: liga com dois toques no Espaço, gasta, sobe, acaba e recarrega no chão.
  { if (J.tela) T.fecharTela(); T.criarMundo('jato', '5', 1); J.semTrava = true; await espera(); const k = J.j, X = Math.floor(k.p[0]), Z = Math.floor(k.p[2]), Y = 80;
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) for (let y = -1; y <= 40; y++) T.por(X + x, Y + y, Z + z, y < 0 ? B.pedra : 0, false);
    Object.assign(k, { p: [X + .5, Y, Z + .5], v: [0, 0, 0], pico: Y, bat: 100 }); J.estado = 'jogo'; J.tecla = {}; T.quadro(10);
    const toque = () => { dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); }, solta = () => dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));
    const hud = () => document.querySelector('#jato b').textContent;
    T.quadro(10); confere('medidor da bateria cheio', /alta: 100%/.test(hud()), hud());
    toque(); solta(); T.quadro(4); toque(); confere('dois toques ligam o jetpack', k.jato === true, [k.jato, k.bat]);
    T.quadro(60); confere('jetpack sobe e gasta bateria', k.p[1] > Y + 3 && k.bat < 95, [k.p[1] - Y, k.bat]);
    k.bat = 20;
    T.quadro(80); confere('aviso de energia baixa', /baixa/.test(hud()), hud());
    T.quadro(100); solta(); confere('sem energia o jetpack desliga', !k.jato && k.bat < 5, [k.jato, k.bat]);
    const chao = () => { Object.assign(k, { p: [X + .5, Y, Z + .5], v: [0, 0, 0], pico: Y }); }, tecla = (code, tipo = 'keydown') => dispatchEvent(new KeyboardEvent(tipo, { code }));
    chao(); k.bat = 0; seg(40); confere('sozinha a bateria só volta à reserva', Math.abs(k.bat - 30) < .01, k.bat);
    // Gerador solar: guarda energia só de dia e a céu aberto, e o traje puxa dela.
    const sol = [X + 2, Y, Z].join(), ger = () => J.cont.get(sol);
    chao(); J.t = .2; T.por(X + 2, Y, Z, B.ger_solar); seg(8); confere('gerador solar carrega o traje de dia', k.bat > 45, k.bat);
    k.bat = 100; J.t = .7; let antes = ger().en; seg(3); confere('solar não produz à noite', ger().en <= antes + .01, [antes, ger().en]);
    J.t = .2; T.por(X + 2, Y + 3, Z, B.pedra); antes = ger().en; seg(3); confere('solar coberto não produz', ger().en <= antes + .01, [antes, ger().en]); T.por(X + 2, Y + 3, Z, 0); T.por(X + 2, Y, Z, 0);
    // Carvite pela tela: combustível na vaga, energia em % e célula encaixada.
    const clica = e => { for (const tipo of ['mousedown', 'mouseup', 'click']) e.dispatchEvent(new MouseEvent(tipo, { bubbles: true, cancelable: true })); };
    chao(); J.t = .7; T.por(X + 2, Y, Z, B.ger_carvite); k.bat = 30; seg(2); confere('gerador sem carvite não carrega', k.bat <= 30.01, k.bat);
    k.inv.fill(null, 1); k.inv[10] = N.novo('carvao', 3); T.abrirTela('ger', sol); confere('tela do gerador', document.querySelector('.gerador .pct').textContent === '0%' && !!document.querySelector('[data-poe="0|carvao"]'), document.querySelector('#tela').textContent.slice(0, 200));
    clica(document.querySelector('[data-poe="0|carvao"]')); confere('carvite vai para a vaga', ger().slots[0]?.n === 3 && !k.inv[10], [ger().slots, k.inv[10]]);
    seg(4); confere('a tela mostra a energia subindo', /^[1-9]\d*%$/.test(document.querySelector('.gerador .pct').textContent) || k.bat > 60, [document.querySelector('.gerador .pct').textContent, k.bat]); T.fecharTela(); J.estado = 'jogo';
    k.inv[5] = N.novo('celula'); seg(20); confere('carvite carrega o traje e depois a célula', k.bat === 100 && k.inv[5].c > 60, [k.bat, k.inv[5].c]);
    ger().slots[1] = N.novo('celula'); ger().fogo = 60; ger().en = 0; k.bat = 40; seg(3); confere('traje por perto tem prioridade sobre a célula', k.bat > 60 && (ger().slots[1].c || 0) < 5, [k.bat, ger().slots[1].c]);
    T.por(X + 2, Y, Z, 0); confere('gerador quebrado perde o registro', !J.cont.has(sol));
    k.bat = 40; k.inv[5].c = 50; k.sel = 5; J.alvo = null; k.pit = .9; J.usou = 0; dispatchEvent(new MouseEvent('mouseup', { button: 2 })); document.querySelector('#jogo').dispatchEvent(new MouseEvent('mousedown', { button: 2, bubbles: true })); dispatchEvent(new MouseEvent('mouseup', { button: 2 })); confere('célula recarrega o traje', k.bat > 85 && k.inv[5].c < 6, [k.bat, k.inv[5].c]);
    // Laser: precisa do segundo reparo, gasta bateria, superaquece e ventila.
    const roda = () => { tecla('Tab'); dispatchEvent(new MouseEvent('mousemove', { movementX: -70, movementY: -56, bubbles: true })); tecla('Tab', 'keyup'); };
    k.sel = 0; k.fixo = null; k.fab = 1; roda(); confere('laser preso antes do reparo 2', k.fixo === null, k.fixo);
    k.fab = 2; roda(); confere('roda escolhe o laser', k.fixo === 'las', k.fixo);
    const atira = liga => liga ? document.querySelector('#jogo').dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true })) : dispatchEvent(new MouseEvent('mouseup', { button: 0 }));
    k.bat = 100; k.pit = 0; J.lz.espera = 0; atira(true); seg(.1); atira(false); confere('tiro gasta bateria e aquece', k.bat === 96 && J.lz.calor > .1 && J.raios.length + 1 > 0, [k.bat, J.lz.calor]);
    atira(true); seg(2.4); confere('uso contínuo superaquece', J.lz.travado > 0, [J.lz.calor, J.lz.travado]); const gasto = k.bat; seg(.5); confere('superaquecido não atira', k.bat === gasto, [k.bat, gasto]); atira(false);
    T.quadro(8); confere('aviso de superaquecimento na mira', !document.querySelector('#calor').hidden && document.querySelector('#calor').classList.contains('travado'));
    J.lz.travado = J.lz.tot * .5; tecla('KeyR'); tecla('KeyR', 'keyup'); confere('R na faixa verde ventila', J.lz.travado === 0 && J.lz.calor === 0, J.lz);
    Object.assign(J.lz, { calor: 1, travado: 3.5, tot: 3.5, tentou: false }); tecla('KeyR'); tecla('KeyR', 'keyup'); confere('R fora da faixa atrasa', J.lz.travado === 4.5, J.lz.travado); J.lz.travado = .1; seg(.3); confere('esfria sozinho no fim', !J.lz.travado && !J.lz.calor, J.lz);
    k.bat = 2; J.lz.espera = 0; atira(true); seg(.1); atira(false); confere('sem bateria não atira', k.bat >= 2 && J.lz.calor === 0, [k.bat, J.lz.calor]);
    k.bat = 100; k.fixo = null; }
  // Menu: cartões no lugar das listas, dado de semente e opções em botões.
  { const q = s => document.querySelector(s);
    confere('menu sem listas suspensas', !document.querySelector('#menu select'));
    q('#semente').value = ''; q('[data-faz=dado]').click(); confere('dado sorteia a semente', /^\d+$/.test(q('#semente').value), q('#semente').value);
    q('[name=modo][value="1"]').click(); q('[name=dif][value="2"]').click(); const f = new FormData(q('#novo form')); confere('cartões escolhem modo e dificuldade', f.get('modo') === '1' && f.get('dif') === '2', [f.get('modo'), f.get('dif')]);
    q('[name=modo][value="0"]').click(); q('[name=dif][value="1"]').click();
    q('[data-ir=opcoes]').click(); const chave = q('[data-op=bussola]'), antes = chave.checked; chave.click(); confere('chave muda a opção', JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.endsWith('opcoes')))).bussola === (antes ? 0 : 1)); q('[data-op=bussola]').click();
    q('#opcoes [data-faz=voltar]').click(); }
  // Tema: o arquivo carrega.
  { if (T.tema.readyState < 1) await new Promise(f => { T.tema.onloadedmetadata = f; T.tema.onerror = f; T.tema.load(); setTimeout(f, 4000); });
    confere('música tema carrega', T.tema.duration > 30 && !T.tema.error, [T.tema.duration, T.tema.error?.code]); }
  // Multiferramenta: módulo automático, sem desgaste, e não se perde.
  { j = J.j; const guarda = j.inv.slice(); zera(); j.inv.fill(null); j.inv[0] = N.novo('multi'); j.sel = 0; j.mod = N.modulosNovos();
    T.por(px, y + 1, pz - 2, B.tronco_mar); passa(3); const serra = J.modo; baixa(0); passa(130); solta(0); confere('multiferramenta corta tronco com a serra', !J.m.get(px, y + 1, pz - 2) && serra === 'mac', [serra, J.alvo?.id, J.alvo?.y - j.p[1], J.m.get(px, y + 1, pz - 2), J.estado, J.pronto, j.sel, j.inv[0]?.k]);
    zera(); T.por(px, y + 1, pz - 2, B.rocha); passa(3); baixa(0); passa(2); confere('troca para a broca', J.modo === 'pic', [J.modo, J.alvo && N.blocos[J.alvo.id].k, J.alvo?.y - j.p[1], !!J.alvoMob, !!J.minera, J.golpe]); passa(120); solta(0); confere('broca quebra rocha sem desgastar', !J.m.get(px, y + 1, pz - 2) && j.inv[0]?.k === 'multi' && j.inv[0].d === undefined, j.inv[0]);
    T.por(px, y, pz - 2, B.v_ferro); passa(3); baixa(0); passa(300); solta(0); confere('ferro pede broca Mk II', !J.solto.some(s => s.s.k === 'ferro_bruto') && !j.inv.some(s => s?.k === 'ferro_bruto'));
    const roda = (x, y) => { tecla('Tab'); dispatchEvent(new MouseEvent('mousemove', { movementX: x, movementY: y, bubbles: true })); tecla('Tab', 'keyup'); };
    { const vel = () => { zera(); T.por(px, y + 1, pz - 2, B.rocha); passa(3); baixa(0); passa(20); const p = J.minera?.p || 0; solta(0); passa(2); return p; };
      j.fixo = null; const sem = vel(), tal = j.tal; j.tal = { ...tal, minerar: 5, forca: 5 }; const com = vel(); confere('talento não acelera a multiferramenta', sem > 0 && Math.abs(com - sem) < 1e-6, [sem, com]); j.tal = tal; zera(); }
    confere('barra com 9 espaços', document.querySelectorAll('#barra .esp').length === 9);
    j.sel = 8; tecla('Digit9'); tecla('Digit9', 'keyup'); confere('tecla 9 escolhe o nono', j.sel === 8, j.sel);
    roda(78, -45); confere('roda do Tab escolhe a broca', j.fixo === 'pic' && j.sel === 0, [j.fixo, j.sel]);
    zera(); T.por(px, y + 1, pz - 2, B.tronco_mar); passa(3); confere('módulo escolhido não troca sozinho', J.modo === 'pic', J.modo);
    roda(0, -90); confere('roda volta ao automático', j.fixo === null, j.fixo); passa(3); confere('automático volta a usar a serra', J.modo === 'mac', J.modo);
    j.inv.fill(null); j.inv[0] = N.novo('multi'); j.sel = 0; tecla('KeyQ'); tecla('KeyQ', 'keyup'); confere('não dá para largar', j.inv[0]?.k === 'multi');
    j.inv = guarda; zera(); }

  // Encaixes das frentes: camuflagem e morte por veneno de quem reage ao dano.
  { j = J.j; J.mobs.length = 0; J.estado = 'jogo'; J.dif = 1; const m = T.criarMob('cascudo', [j.p[0] + 4, j.p[1] + 1, j.p[2]]); let morto = 0; m.oculto = true; const oculto = T.hostisPerto().length; m.oculto = false; confere('criatura camuflada não é apontada', oculto === 0 && T.hostisPerto().length === 1, oculto);
    m.d = { ...m.d, ia: () => true, aoFerir: (_, d) => d * 2, aoMorrer: () => { morto++; } }; m.vida = 1; m.veneno = 5; T.simular(90); confere('veneno mata quem tem aoFerir', !J.mobs.includes(m) && morto === 1, [m.vida, morto]); J.mobs.length = 0; J.solto.length = 0; }
  // Mundo salvo antes da multiferramenta: as ferramentas viram módulos.
  { j = J.j; const id = J.id; j.inv.fill(null); j.inv[0] = N.novo('pic_ferro'); j.inv[1] = N.novo('mac_pedra'); T.salvar(); const chave = Object.keys(localStorage).find(k => k.endsWith('m:' + id)), s = JSON.parse(localStorage.getItem(chave)); delete s.j.fab; delete s.j.mod; localStorage.setItem(chave, JSON.stringify(s)); J.id = null; T.carregar(id); await espera(); j = J.j;
    confere('ferramentas antigas liberam módulos', j.mod.pic === 4 && j.mod.mac === 2 && j.fab === 3 && j.inv.some(x => x?.k === 'multi') && j.inv.some(x => x?.k === 'fabricador') && j.inv.some(x => x?.k === 'pic_ferro'), [j.mod, j.inv]); }
  // Árvore sem chão tomba; o mundo guarda a versão do relevo.
  { if (J.tela) T.fecharTela(); T.criarMundo('chao', '5', 1); J.semTrava = true; await espera(); const k = J.j, X = Math.floor(k.p[0]) + 4, Z = Math.floor(k.p[2]), Y = 70;
    T.por(X, Y - 1, Z, B.terra); T.por(X, Y, Z, B.arv_lumeira); for (let y = 1; y < 4; y++) T.por(X, Y + y, Z, B.caule_mar); J.quedas.length = 0; T.quebrar(X, Y - 1, Z);
    confere('árvore tomba sem o chão', !J.m.get(X, Y, Z) && !J.m.get(X, Y + 3, Z) && J.quedas.length === 1, [J.m.get(X, Y, Z), J.quedas.length]);
    const id = J.id, lido = () => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(c => c.endsWith('m:' + id)))); T.salvar(); confere('mundo novo grava o relevo 4', J.gen === 4 && lido().gen === 4, lido().gen);
    const chave = Object.keys(localStorage).find(c => c.endsWith('m:' + id)), s = lido(); delete s.gen; localStorage.setItem(chave, JSON.stringify(s)); T.carregar(id); J.semTrava = true; await espera();
    confere('mundo antigo continua no relevo 1', J.gen === 1, J.gen); }

  // Gráficos: árvores em malha própria e controle de distância.
  { T.criarMundo('graficos', '5', 1); J.semTrava = true; for (let i = 0; i < 40 && ![...J.m.c.values()].some(c => c.g?.arv); i++) await espera();
    const c = [...J.m.c.values()].find(c => c.g?.arv); confere('árvores têm malha inteira e leve', !!c?.g.arvL && c.g.arv.visible !== c.g.arvL.visible);
    T.R.distancia(0); const antes = T.R.q.dist; T.R.distancia(12); confere('distância de visão muda', T.R.q.dist === 12 && T.R.cam.far >= 700, T.R.q.dist); T.R.distancia(0); confere('distância volta à da qualidade', T.R.q.dist === antes, T.R.q.dist); T.R.distancia(T.OP.dist); }

  // Relevo novo: caverna grande aberta, com entrada, e mundo mais alto.
  { T.criarMundo('caverna', '5', 1); J.semTrava = true; await espera(); const s = J.g.cavernasPerto(0, 0).find(s => s.tipo === 'cristal');
    confere('mundo tem caverna grande', !!s && s.alto >= 18, s?.alto); confere('mundo mais alto', T.Nucleo.H === 144, T.Nucleo.H);
    T.por(3, 120, 3, B.cristalao_c); passa(3); confere('bloco acima do teto antigo', J.m.get(3, 120, 3) === B.cristalao_c); T.quebrar(3, 120, 3); confere('cristal gigante quebra', !J.m.get(3, 120, 3)); }

  // Tempestade: nas dunas o céu fecha em areia e volta a abrir.
  { T.criarMundo('clima', '5', 1, 1); J.semTrava = true; await espera(); const g = J.g.coluna, U = T.U, roda = async () => { for (let i = 0; i < 90; i++) { T.quadro(1); await new Promise(f => setTimeout(f, 50)); } };
    J.g.coluna = (x, z) => ({ ...g(x, z), bio: 2 }); J.voa = true; Object.assign(J.j, { p: [.5, 140, .5], v: [0, 0, 0] }); J.t = .22; J.clima = { chove: true, i: 1, n: 3, t: 1e6 }; await roda();
    confere('tempestade de areia fecha o céu', U.uFecha.value > .6 && U.uCorT.value.x > U.uCorT.value.z, [U.uFecha.value, U.uCorT.value.x, U.uCorT.value.z]);
    J.clima = { chove: false, i: 0, n: 1, t: 1e6 }; await roda(); confere('o tempo abre de novo', U.uFecha.value === 0, U.uFecha.value); J.g.coluna = g; }

  // Sons: todo efeito toca sem erro e a trilha segue o momento.
  { T.criarMundo('som', '5', 1, 1); J.semTrava = true; await espera(); T.Som.iniciar(); T.efeito('botao');
    const nomes = T.efeitos?.nomes || [], falharam = nomes.filter(n => { try { T.efeito(n); return false; } catch (e) { return true; } });
    confere('efeitos todos tocam', nomes.length > 90 && !falharam.length, [nomes.length, falharam]);
    confere('cristal tem som próprio', nomes.includes('_cristal0') && nomes.includes('_cristal1'), nomes.filter(n => n.startsWith('_')));
    J.estado = 'jogo'; J.mobs.length = 0; J.caverna = false; J.livre = true; T.Trilha.brigaAte = 0; const calma = T.Trilha.escolher(); J.caverna = true; const fundo = T.Trilha.escolher(); J.caverna = false;
    const p = J.j.p; J.criativo = false; J.mobs.push({ t: 'espreita', d: { mau: true }, p: [p[0] + 3, p[1], p[2]] }); const perto = T.Trilha.escolher(); J.j.inv0 = 0; T.ferir(1, 'foi vencido por uma Espreita'); const briga = T.Trilha.escolher(); J.mobs.length = 0; T.Trilha.brigaAte = 0; J.j.vida = 20;
    J.mobs.push({ t: 'guardiao', d: { mau: true, vida: 180 }, vida: 30, p: [p[0] + 9, p[1], p[2]] }); const chefe = T.Trilha.escolher(), furia = T.Trilha.furia; J.mobs.length = 0; J.criativo = true; T.Trilha.brigaAte = 0;
    confere('trilha segue o momento', calma === 'calma' && fundo === 'caverna' && perto === 'calma' && briga === 'batalha' && chefe === 'chefe' && furia, [calma, fundo, briga, chefe, furia]);
    const original = T.Trilha.escolher; for (const n of ['calma', 'caverna', 'batalha', 'chefe']) { T.Trilha.escolher = () => n; T.Trilha.proxima = 0; T.Trilha.passo(.1); } const tocou = T.Trilha.nome; T.Trilha.escolher = original;
    confere('trilhas trocam sem erro', tocou === 'chefe', tocou); }

  // Sumidouro, flores e tinturas.
  { if (J.tela) T.fecharTela(); T.criarMundo('sumi', '23', 1, 1); J.semTrava = true; await espera(); const N = T.Nucleo, r = J.g.acharSumidouro(0, 0, 5);
    const lago = r && J.g.coluna(r.x, r.z); confere('há sumidouro com lago no fundo', !!r && lago.bio === 8 && lago.h < r.fundo && r.borda - r.fundo > 20, r);
    Object.assign(J.j, { p: [r.x + .5, r.fundo + 6, r.z + .5], v: [0, 0, 0] }); J.voa = true; J.pronto = false; await espera();
    J.estado = 'jogo'; for (let i = 0; i < 40 && !J.mobs.some(m => m.t === 'lumia'); i++) T.simular(30); confere('lúmia nasce no sumidouro', J.mobs.some(m => m.t === 'lumia'), J.mobs.map(m => m.t));
    T.simular(1200); confere('poucas lúmias por vez', J.mobs.filter(m => m.t === 'lumia').length <= 7, J.mobs.filter(m => m.t === 'lumia').length);
    confere('flores em volume', ['brasa_flor', 'sol_seco', 'estrela_gelo', 'flor_fel', 'flor_abissal', 'flor_ambar', 'flor_lilas'].every(k => N.blocos[B[k]].malha?.length === 4));
    J.peixes.length = 0; Object.assign(J.j, { p: [r.x + .5, r.fundo + 6, r.z + .5], v: [0, 0, 0] }); T.simular(600); confere('sem peixes na cascata', !J.peixes.some(f => J.g.sumidouro(f.p[0], f.p[2])), J.peixes.length);
    let furos = 0; for (let cx = (r.x >> 4) - 3; cx <= (r.x >> 4) + 3; cx++) for (let cz = (r.z >> 4) - 3; cz <= (r.z >> 4) + 3; cz++) { const k = J.g.gerar(cx, cz); for (let i = 256; i < k.b.length; i++) if (N.NIVEL[k.b[i]] && N.blocos[k.b[i]].submersa) { const x = cx * 16 + (i & 15), z = cz * 16 + (i >> 4 & 15), c = J.g.coluna(x, z); if (c.bio === 8 && c.agua - c.h > 4) furos++; } }
    confere('cascata sem plantas que furam a água', furos === 0, furos);
    const antes = T.OP.pessoa; J.criativo = false; J.j.inv[J.j.sel] = N.novo('tinta_ciano', 2); J.j.agacha = false; J.usou = 0; J.mobs.length = 0; J.alvo = null; T.usar(); confere('tintura muda os detalhes do traje', T.OP.pessoa?.acento === '#3fe0e8' && J.j.inv[J.j.sel].n === 1, [T.OP.pessoa, J.j.inv[J.j.sel]]);
    T.OP.pessoa = antes; }

  // Contador Geiger só no pântano tóxico.
  { const c = new OfflineAudioContext(1, 44100, 44100), motor = T.criarSomAmbiente(c, c.destination), lugar = { bio: 6, noite: false };
    for (let i = 0; i < 20; i++) motor.passo(lugar, .1, i * .045); const tox = motor.contados; for (let i = 0; i < 20; i++) motor.passo({ ...lugar, bio: 0 }, .1, i * .045); motor.passo({ ...lugar, caverna: true }, 1, 0);
    confere('geiger estala só no pântano tóxico', tox > 0 && motor.contados === tox, [tox, motor.contados]); }

  // Modo fotografia.
  { if (J.tela) T.fecharTela(); T.criarMundo('foto', '9', 1, 0); J.semTrava = true; await espera(); T.quadro(2); const F = T.FOTO, t0 = J.t, p0 = J.j.p.join();
    tecla('F2'); T.quadro(20); confere('F2 entra no modo fotografia e congela o mundo', F.ativo && J.t === t0 && J.j.p.join() === p0, [F.ativo, J.t, t0]);
    document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true })); confere('no modo fotografia as teclas não chegam ao jogo', J.estado === 'jogo' && !J.tecla.KeyE, J.estado);
    const vida = J.j.vida; J.j.inv0 = 0; T.ferir(5, 'x', 0, 0, true); confere('no modo fotografia o personagem não leva dano', J.j.vida === vida, J.j.vida);
    confere('o modo abre fora do personagem', !F.esconde(), [T.R.cam.position.toArray(), J.j.p]);
    F.parado = false; T.quadro(20); confere('ao vivo o mundo anda', J.t > t0, [J.t, t0]);
    F.alvo.x += 900; F.cam.x += 900; T.quadro(30); const t1 = J.t; T.quadro(20); confere('com a câmera longe o mundo fica parado', F.longe && J.t === t1, [F.longe, J.t - t1]);
    const y = J.j.p[1]; tecla('F2'); for (let i = 0; i < 60; i++) { T.quadro(1); await new Promise(f => setTimeout(f, 8)); } confere('ao voltar o jogador continua no lugar', !F.ativo && Math.abs(J.j.p[1] - y) < .6, [y, J.j.p[1]]);
    F.parado = true; }

  // Falhas achadas na revisão da 1.55.
  { if (J.tela) T.fecharTela(); T.criarMundo('revisao', '9', 1, 0); J.semTrava = true; await espera(); T.quadro(2);
    J.dorme = { ini: performance.now(), dur: 9e9, de: .93, x: J.j.p[0], y: J.j.p[1] + 9, z: J.j.p[2], yaw: 0 }; tecla('KeyE'); tecla('KeyM'); confere('dormindo não abre tela', J.estado === 'jogo' && !J.tela, J.estado); J.dorme = 0; document.body.classList.remove('sonho');
    J.j.inv = J.j.inv.map(() => T.Nucleo.novo('pedra', 64)); J.j.inv[8] = T.Nucleo.novo('carvao', 33); T.salvar(); T.carregar(J.id); J.semTrava = true; await espera(); T.simular(240);
    const o = J.solto.find(o => o.s.k === 'carvao'); confere('item que deu lugar à multiferramenta fica no chão', o && Math.abs(o.p[1] - J.j.p[1]) < 3, o && o.p);
    T.abrirTela('mao'); document.querySelector('#tela .esp[data-l=inv][data-i="2"]').dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 })); T.salvar();
    const s = JSON.parse(localStorage.getItem('terraveu-teste:m:' + J.id)); confere('item no cursor entra no salvamento', s.solto.some(o => o.s.k === 'pedra' && o.s.n === 64), s.solto.map(o => o.s.k)); T.fecharTela(); }

  { const botao = document.querySelector('#versao'), primeira = document.querySelector('#historico details b').textContent; confere('versão atual na home', /^Alpha \d+\.\d+\.\d+$/.test(primeira) && botao.textContent.includes('Versão ' + primeira), botao.textContent);
    botao.click(); confere('créditos com os dois links', [...document.querySelectorAll('.creditos a')].map(a => a.href).join() === 'https://github.com/Hualter,https://github.com/MatheusJuan'); confere('histórico abre com todas as versões', !document.querySelector('#atualizacoes').hidden && document.querySelectorAll('#historico details').length >= 8 && document.querySelector('#historico details[open] li')); document.querySelector('#atualizacoes [data-ir=inicio]').click(); confere('voltar para a home', !document.querySelector('#inicio').hidden); }
  document.dispatchEvent(new Event('x')); tecla('Escape'); confere('pausar', J.estado === 'pausa'); document.querySelector('[data-faz=sair]').click(); confere('sair para o menu', J.estado === 'menu' && !J.id);
  return { falhas, certos: Object.values(r).filter(x => x === 'ok').length, total: Object.keys(r).length, r };
}
