/* ====================== ESTADO E UTILIDADES ====================== */
const { CAMA, B, blocos, itens, receitas, TIPOS, NIVEL, LAVA, SOLIDO, colisao, novo, guardar, contar, tirar, clicar, acaso, chave, NOME_BIOMA } = Nucleo;
const $ = s => document.querySelector(s), el = (t, c = '', h = '') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; };
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TESTE = new URLSearchParams(location.search).has('teste');
const PREF = TESTE ? 'terraveu-teste:' : 'terraveu:';
const ler = (k, p) => { try { return JSON.parse(localStorage.getItem(PREF + k)) ?? p; } catch { return p; } };
const gravar = (k, v) => { try { localStorage.setItem(PREF + k, JSON.stringify(v)); return true; } catch { return false; } };
const OP = { mini: 1, miniZoom: 2, miniGira: 1, miniForma: 0, miniTam: 1, relevo: 1, guia: 1, bussola: 1, velCorre: 1, velVoo: 1, volume: 1, particulas: 1, dist: 0, qual: null, sens: 1, som: .7, musica: .5, ambiente: .7, fov: 74, brilho: 1, ...ler('opcoes', {}) };
const sorte = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pega = a => a[Math.random() * a.length | 0];
const ESPACOS = 33, BARRA = 9, DIA = 840;
const J = { estado: 'menu', m: null, t: .06, dia: 1, mobs: [], solto: [], proj: [], part: [], quedas: [], cont: new Map(), ed: new Map(), cresce: new Map(), fluxo: new Set(), fluxoLava: new Set(), tecla: {}, rato: [false, false, false], pronto: false };
// nome, ícone (de item), o que faz e o bônus total no nível n.
const TAL = {
  vigor: ['Vigor', 'elixir', 'Vida máxima', n => `+${n * 10}%`, n => `${20 + n * 2} de vida`],
  folego: ['Fôlego', 'bagas', 'Mais ar e menos fome', n => `+${n * 40}%`, n => `de ar · −${n * 8}% de fome`],
  minerar: ['Garimpo', 'pic_ferro', 'Minerar sem o traje', n => `+${n * 15}%`, () => 'de velocidade'],
  forca: ['Força', 'esp_ferro', 'Golpes sem o traje', n => `+${n * 6}%`, n => `de dano · −${n * 6}% de recuperação`],
  passo: ['Passo leve', 'bota_couro', 'Velocidade ao andar', n => `+${n * 4}%`, () => 'de velocidade'],
  sorte: ['Faro', 'prisma', 'Dobro nos veios', n => `${n * 8}%`, () => 'de chance'],
  jato: ['Propulsor', 'lanterna', 'Tempo de jetpack', n => `+${n * 50}%`, n => `${12 + n * 6} s de voo com a bateria cheia`],
};
const ICO_JATO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="#cfdbe8" stroke="#5b6f86" stroke-width="1.5"><rect x="5" y="3" width="10" height="20" rx="5"/><rect x="17" y="3" width="10" height="20" rx="5"/></g><path fill="#59c8ff" d="M7 9h6v4H7zM19 9h6v4h-6z"/><path fill="#ffb648" d="M6 24h8l-4 7zM18 24h8l-4 7z"/></svg>');
const tal = k => J.j?.tal[k] || 0, vidaMax = () => 20 + tal('vigor') * 2, arMax = () => 12 * (1 + tal('folego') * .4), xpPara = n => 8 + n * 6, jatoMax = () => 3 + tal('jato') * 1.5;
// Bateria do traje: cheia vale 100; sozinha só se recupera até a reserva.
const BAT = 100, RESERVA = 30, CUSTO_TIRO = 4, novaArma = () => ({ calor: 0, travado: 0, tot: 1, espera: 0, pausa: 0, tentou: false, rel: 0, ger: null });
const ehProcessador = k => /^(fornalha|refinador)/.test(k);
const novoJogador = p => ({ bat: BAT, p: [...p], v: [0, 0, 0], l: .3, h: 1.75, yaw: .6, pit: -.05, vida: 20, fome: 20, sac: 6, exa: 0, ar: 12, fogueiras: [], xp: 0, nivel: 0, pontos: 0, tal: {}, inv: [novo('multi'), ...Array(ESPACOS - 1).fill(null)], fab: 0, mod: Nucleo.modulosNovos(), veste: [null, null, null], mao2: [null], cama: null, diario: {}, sel: 0, nasce: [...p], chao: false, pico: p[1], feitos: 0, abates: 0 });

/* ====================== SOM (sintetizado) ====================== */
const Som = {
  c: null,
  iniciar() {
    if (this.c) { this.c.resume(); return; }
    try { this.c = new AudioContext(); } catch { return; }
    const c = this.c; this.fx = c.createGain(); this.mus = c.createGain(); this.fx.connect(c.destination);
    const eco = c.createDelay(1), g = c.createGain(); eco.delayTime.value = .46; g.gain.value = .42; this.mus.connect(c.destination); this.mus.connect(eco); eco.connect(g); g.connect(eco); g.connect(c.destination);
    const n = this.ruido = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Eco de caverna: os efeitos também passam por uma sala sintética (rebatidas soltas e cauda), fechada ao ar livre.
    const ir = c.createBuffer(2, c.sampleRate * 2.4 | 0, c.sampleRate);
    for (let k = 0; k < 2; k++) { const a = ir.getChannelData(k); for (let i = 0; i < a.length; i++) { const t = i / c.sampleRate; a[i] = (Math.random() * 2 - 1) * Math.exp(-t * 2.6) * (t > .03 ? .22 : 0); } for (const [t, f] of [[.11, 1], [.23, .7], [.41, .45], [.67, .28]]) { const i = (t + k * .013) * c.sampleRate | 0; for (let q = 0; q < 90; q++) a[i + q] += f * (1 - q / 90) * (q % 2 ? -.5 : .5); } }
    const sala = c.createConvolver(), abafa = c.createBiquadFilter(); sala.buffer = ir; abafa.type = 'lowpass'; abafa.frequency.value = 2600; this.eco = c.createGain(); this.eco.gain.value = 0; this.fx.connect(this.eco); this.eco.connect(sala); sala.connect(abafa); abafa.connect(c.destination);
    const v = c.createBufferSource(); v.buffer = n; v.loop = true; this.vf = c.createBiquadFilter(); this.vf.type = 'lowpass'; this.vf.frequency.value = 380; this.vg = c.createGain(); this.vg.gain.value = 0; v.connect(this.vf); this.vf.connect(this.vg); this.vg.connect(this.fx); v.start();
    // Jetpack voando: o timbre aprovado na prévia (o mesmo de jatoVoa), sustentado. Calado até ligar.
    const r = c.createBufferSource(), rf = c.createBiquadFilter(), o = c.createOscillator(), of = c.createGain(); r.buffer = n; r.loop = true; rf.type = 'lowpass'; rf.frequency.value = 900; this.jg = c.createGain(); this.jg.gain.value = 0; o.type = 'sawtooth'; o.frequency.value = 72; of.gain.value = .16; const rg = c.createGain(), ol = c.createBiquadFilter(); rg.gain.value = .28; ol.type = 'lowpass'; ol.frequency.value = 340; r.connect(rf); rf.connect(rg); rg.connect(this.jg); o.connect(ol); ol.connect(of); of.connect(this.jg); this.jg.connect(this.fx); r.start(); o.start();
    // Chiado dos bicos e tremor do motor, por cima do ronco.
    const hf = c.createBiquadFilter(), hg = c.createGain(), vib = c.createOscillator(), va = c.createGain(); hf.type = 'bandpass'; hf.frequency.value = 2600; hf.Q.value = .5; hg.gain.value = .07; r.connect(hf); hf.connect(hg); hg.connect(this.jg);
    vib.frequency.value = 33; va.gain.value = 9; vib.connect(va); va.connect(o.frequency); vib.start();
    this.volumes();
  },
  // Renovado a cada quadro: se o jogo parar, o ronco se cala sozinho.
  jato(v) { const c = this.c; if (!c) return; const g = this.jg.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .04); if (v) g.setTargetAtTime(0, t + .25, .05); },
  volumes() { if (this.c) { this.fx.gain.value = OP.som; this.mus.gain.value = OP.musica * .5; } },
  chiado(f, dur, vol, q = 1, tipo = 'bandpass') { const c = this.c; if (!c) return; const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.ruido; b.type = tipo; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(b); b.connect(g); g.connect(this.fx); s.start(t, Math.random()); s.stop(t + dur); },
  tom(f0, f1, dur, vol, tipo = 'sine', atraso = 0, saida) { const c = this.c; if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + atraso; o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(saida || this.fx); o.start(t); o.stop(t + dur + .02); },
  bloco(id, forte) { efeitoBloco(id, forte); },
  // Ruído com o filtro varrendo: golpes no ar.
  sopro(f0, f1, dur, vol) { const c = this.c; if (!c) return; const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.ruido; b.type = 'bandpass'; b.Q.value = 1.6; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .45); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(g); g.connect(this.fx); s.start(t, Math.random()); s.stop(t + dur); },
  golpe(f) { const multi = mao()?.k === 'multi'; efeito(multi && { pic: 'uPic', mac: 'uMac', pa: 'uPa', esp: 'uEsp', enx: 'uEnx' }[f] || (f === 'esp' ? 'espada' : f ? 'ferramenta' : 'mao')); },
  bau() { efeito('bauAbre'); },
  bauFecha() { efeito('bauFecha'); },
  forja() { efeito('fornalha'); },
  estalo(v = 1) { this.chiado(sorte(1200, 3800), sorte(.02, .05), sorte(.06, .2) * v, 2); },
  bancada() { efeito('bancada'); },
  martelo() { efeito('martelo'); },
  // Vento de fundo e, por cima, a trilha do momento.
  musica(dt) {
    if (!this.c) return; const y = J.j ? J.j.p[1] : 60, fundo = J.j && !J.livre;
    // Só ecoa onde há rocha em volta: sem céu e abaixo do terreno (um telhado de casa não conta).
    this.eco.gain.value += ((J.j && J.caverna ? .85 : 0) - this.eco.gain.value) * Math.min(1, dt * 2); this.vg.gain.value += ((fundo ? .05 : trava((y - 30) / 60, .04, .16)) - this.vg.gain.value) * dt; this.vf.frequency.value = fundo ? 130 : 330 + 160 * Math.sin(U.uTempo.value * .23);
    Trilha.passo(dt); Ambiente.passo(dt);
  },
};

/* ---------- efeitos sonoros: as camadas aprovadas na prévia ---------- */
function criarEfeitos(c, fx, ruido) {
  let saida = fx; const agora = () => c.currentTime;
  // Tom com envelope macio, filtro e vibrato opcionais.
  function T(f0, f1, dur, vol, { tipo = 'sine', em = 0, ataque = .006, lp = 0, vib = 0, fundo = 0 } = {}) {
    const o = c.createOscillator(), g = c.createGain(), t = agora() + em; o.type = tipo;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    if (vib) { const m = c.createOscillator(), a = c.createGain(); m.frequency.value = vib; a.gain.value = fundo || f0 * .06; m.connect(a); a.connect(o.frequency); m.start(t); m.stop(t + dur); }
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let fim = o; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); fim = f; }
    fim.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + .02);
  }
  // Ruído filtrado, com o filtro varrendo de f0 a f1.
  function N(f0, f1, dur, vol, { tipo = 'bandpass', q = 1, em = 0, ataque = .003 } = {}) {
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = agora() + em; s.buffer = ruido; s.loop = true; b.type = tipo; b.Q.value = q;
    b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(saida); s.start(t, Math.random()); s.stop(t + dur + .02);
  }
  const v = () => sorte(.93, 1.07);
  // Cristal: o timbre dos avisos do traje, na escala da música.
  const sino = (f, em = 0, vol = .13, dur = .5) => { T(f, f, dur, vol, { em }); T(f * 2.01, f * 2.01, dur * .6, vol * .35, { em }); T(f * 3.02, f * 3.02, dur * .25, vol * .15, { em }); };
  const RE = 293.66, nota = n => RE * 2 ** (n / 12);
  const frase = (ns, passo = .09, vol = .12, dur = .5) => ns.forEach((n, i) => sino(nota(n), i * passo, vol, dur));
  const graos = (n, f, dur, vol, q = 2) => { for (let i = 0; i < n; i++) N(f * sorte(.6, 1.5), f, sorte(.015, .04), vol * sorte(.5, 1), { q, em: sorte(0, dur) }); };
  const batida = (f, vol, dur = .12, em = 0) => T(f, f * .4, dur, vol, { em, ataque: .002 });
  // Voz de bicho: dois osciladores desafinados passando por um filtro que abre e fecha como boca.
  function voz(f0, f1, dur, vol, { boca = 900, tipo = 'sawtooth', vib = 9, em = 0, sopro = .0 } = {}) {
    const t = agora() + em, filtro = c.createBiquadFilter(), g = c.createGain(); filtro.type = 'bandpass'; filtro.Q.value = 3;
    filtro.frequency.setValueAtTime(boca * .6, t); filtro.frequency.linearRampToValueAtTime(boca * 1.4, t + dur * .4); filtro.frequency.linearRampToValueAtTime(boca * .7, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * 3, t + dur * .15); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    const m = c.createOscillator(), a = c.createGain(); m.frequency.value = vib; a.gain.value = f0 * .07; m.connect(a); m.start(t); m.stop(t + dur);
    for (const d of [-9, 9]) { const o = c.createOscillator(); o.type = tipo; o.detune.value = d; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); a.connect(o.frequency); o.connect(filtro); o.start(t); o.stop(t + dur); }
    filtro.connect(g); g.connect(saida); if (sopro) N(boca * 2, boca, dur, sopro, { em, ataque: dur * .2 });
  }

  // Peças da multiferramenta: metal, servo e motor, sempre com um toque do cristal do traje.
  const metal = (f, em = 0, vol = .1, dur = .14) => { for (const [m, p] of [[1, 1], [2.76, .6], [5.4, .35], [8.9, .2]]) T(f * m, f * m * .995, dur / Math.sqrt(m), vol * p, { em, ataque: .001, tipo: 'triangle' }); N(5200, 3000, .02, vol * 1.6, { em, q: 2 }); };
  const servo = (f0, f1, dur, em = 0, vol = .05) => T(f0, f1, dur, vol, { tipo: 'sawtooth', em, lp: 2600, vib: 55, fundo: f0 * .025, ataque: .02 });
  const motor = (f0, f1, dur, vol, em = 0, dente = 38) => { T(f0, f1, dur, vol, { tipo: 'sawtooth', em, lp: 900, vib: dente, fundo: f0 * .22, ataque: .02 }); T(f0 * 2.02, f1 * 2.02, dur, vol * .4, { tipo: 'square', em, lp: 1800, ataque: .02 }); };
  const trava = em => { metal(420, em, .12, .1); batida(150, .3, .09, em); };
  const encaixe = (f0, f1, n, extra) => () => { servo(f0, f1, .16); trava(.15); if (extra) extra(); sino(nota(n), .22, .05, .3); };

  // Estalo de fibra e rangido de madeira: trens de cliques ressonantes, sem zumbido.
  const clique = (f, em, vol, q = 9) => N(f, f * .96, .02, vol, { q, em, ataque: .001 });
  const rangido = (f, dur, vol, em = 0) => { let t = 0, passo = .085; while (t < dur) { clique(f * sorte(.85, 1.2), em + t, vol * sorte(.6, 1), 14); T(f * .5 * sorte(.9, 1.1), f * .45, .035, vol * .12, { tipo: 'triangle', em: em + t, ataque: .001 }); t += passo * sorte(.7, 1.3); passo *= .9; if (passo < .016) passo = .016; } };
  const fibras = (n, f, dur, vol, em = 0) => { for (let i = 0; i < n; i++) clique(f * sorte(.5, 2), em + sorte(0, dur), vol * sorte(.4, 1), sorte(3, 11)); };
  const folhagem = (dur, vol, em = 0) => { N(3500, 1800, dur, vol * .6, { q: .5, em, ataque: dur * .6 }); for (let i = 0; i < dur * 34; i++) N(sorte(2500, 6000), 3000, sorte(.02, .06), vol * sorte(.2, .7), { q: 1, em: em + sorte(0, dur) }); };
  const chao = (vol, em) => { batida(62, vol, .5, em); N(240, 80, .6, vol * .9, { tipo: 'lowpass', em, ataque: .004 }); };
  const ar = (f0, f1, dur, vol, em = 0, q = .8) => N(f0, f1, dur, vol, { q, em, ataque: dur * .35 });
  const N_ = {
    mAuto: () => { servo(500, 900, .1); servo(900, 600, .1, .1); trava(.21); frase([12, 19], .09, .05, .3); },
    mPic: encaixe(240, 620, 12, () => motor(60, 150, .25, .1, .2, 30)),
    mMac: encaixe(300, 760, 14, () => motor(110, 330, .3, .09, .2, 70)),
    mPa: encaixe(420, 210, 7, () => metal(230, .24, .09, .22)),
    mEsp: encaixe(600, 1500, 19, () => { N(2000, 8000, .25, .18, { em: .18, q: 3, ataque: .15 }); sino(2600, .34, .04, .4); }),
    mEnx: encaixe(360, 520, 9, () => trava(.27)),
    mLas: encaixe(300, 1200, 16, () => { T(200, 1400, .35, .06, { tipo: 'sawtooth', lp: 3000, vib: 90, fundo: 40, em: .2, ataque: .25 }); }),
    // uso: perfuratriz, serra, pá hidráulica, lâmina de energia e arado
    uPic: () => { [0, .07, .14].forEach(em => { batida(120 * v(), .42, .08, em); N(1900 * v(), 900, .04, .2, { q: 1.4, em }); }); T(68, 62, .24, .14, { tipo: 'triangle', ataque: .02 }); fibras(8, 1500, .2, .16, .03); },
    uMac: () => { ar(500, 2600, .09, .16, 0, 1.6); batida(190 * v(), .55, .11, .08); clique(1400, .08, .5, 3); fibras(10, 700, .13, .35, .09); metal(500, .08, .03, .08); },
    uPa: () => { N(1100, 2200 * v(), .22, .2, { q: .7, ataque: .1 }); for (let i = 0; i < 22; i++) clique(sorte(1500, 4200), sorte(.02, .24), sorte(.05, .14), 2); batida(100, .25, .1, .03); },
    uEsp: () => { ar(700, 4200 * v(), .2, .3, 0, 2); ar(1500, 6000, .14, .08, .05, 3); },
    uEnx: () => { [0, .1].forEach(em => { batida(130 * v(), .34, .08, em); N(700, 220, .09, .35, { tipo: 'lowpass', em }); clique(2200, em, .18, 2); }); },
    // interface
    _pedra0() { N_.pedra(); }, _pedra1() { N_.pedra(true); }, _madeira0() { N_.madeira(); }, _madeira1() { N_.madeira(true); }, _areia0() { N(1800 * v(), 1100, .08, .17, { q: .8, ataque: .008 }); }, _areia1() { (() => { N(1800 * v(), 1100, .13, .28, { q: .8, ataque: .008 }); batida(90, .2, .07); })(); }, _terra0() { N_.terra(); }, _terra1() { N_.terra(true); }, _folha0() { N_.folha(); }, _folha1() { N_.folha(true); }, _vidro0() { N_.vidro(); }, _vidro1() { N_.vidro(true); }, _cristal0() { N_.cristal(); }, _cristal1() { N_.cristal(true); },
    botao() { T(1400 * v(), 900, .05, .09, { tipo: 'triangle' }); N(4000, 3000, .02, .05); },
    opcao() { sino(nota(19), 0, .08, .18); },
    barra() { T(700 * v(), 900, .05, .1, { tipo: 'triangle' }); batida(220, .12, .05); },
    roda() { T(nota(24) * v(), nota(24), .035, .06); },
    mover() { N(1800, 900, .08, .12, { q: 1.5 }); T(360 * v(), 500, .07, .08, { tipo: 'triangle' }); },
    pegar() { T(520 * v(), 1100 * v(), .09, .16); T(1500, 2100, .07, .05, { em: .03 }); },
    xp() { sino(nota(pega([12, 16, 19, 21])), 0, .1, .3); },
    nivel() { frase([0, 4, 7, 12, 16], .085, .13, .8); N(800, 6000, .6, .08, { ataque: .4, q: .7 }); },
    missao() { frase([7, 12, 19], .12, .13, .7); },
    diario() { N(2500, 1200, .14, .12, { q: .8 }); frase([14, 19], .1, .09, .4); },
    mapa() { frase([12, 19], .12, .11, .5); batida(180, .15, .1); },
    talento() { T(200, 800, .35, .1, { tipo: 'triangle' }); frase([12, 16, 24], .08, .1, .5); },
    // fala e troca
    mercadorF() { for (let i = 0; i < 4; i++) voz(sorte(200, 300), sorte(180, 320), .09, .08, { boca: sorte(700, 1600), em: i * .1, tipo: 'triangle' }); },
    mineradorF() { for (let i = 0; i < 3; i++) voz(sorte(105, 150), sorte(95, 140), .13, .1, { boca: sorte(450, 800), em: i * .14 }); },
    troca() { graos(7, 5000, .18, .1, 6); frase([9, 16], .09, .09, .35); },
    // blocos
    pedra(forte) { N(2600 * v(), 900, .05, forte ? .45 : .25, { q: 1.2 }); batida(190 * v(), forte ? .4 : .2, .09); if (forte) graos(9, 1500, .22, .28, 3); },
    madeira(forte) { batida(230 * v(), forte ? .45 : .25, .1); T(520 * v(), 470, .07, forte ? .14 : .08, { tipo: 'triangle' }); N(900, 500, .05, .2, { q: 2 }); if (forte) graos(6, 700, .18, .3, 2); },
    terra(forte) { N(700 * v(), 220, forte ? .22 : .1, forte ? .55 : .3, { tipo: 'lowpass' }); batida(110 * v(), forte ? .3 : .15, .1); if (forte) graos(6, 900, .2, .14); },
    folha(forte) { graos(forte ? 14 : 6, 3800, forte ? .22 : .09, forte ? .2 : .14, 1); },
    // Cristal (geodo): o peso da rocha rachando e as lascas tilintando por cima.
    cristal(forte) {
      batida(forte ? 170 : 210, forte ? .42 : .2, forte ? .16 : .08); N(2200, 600, forte ? .12 : .05, forte ? .4 : .22, { q: .9, ataque: .001 });
      const lasca = (f, em, vol, dur) => { for (const [m, k, d] of [[1, 1, 1], [2.76, .45, .55], [5.4, .2, .25]]) T(f * m, f * m * .995, dur * d, vol * k, { em, ataque: .001 }); };
      if (!forte) return lasca(sorte(1300, 1700), .005, .07, .14);
      for (let i = 0; i < 6; i++) N(sorte(900, 2600), 500, sorte(.02, .05), sorte(.14, .3), { q: 3, em: sorte(.02, .18), ataque: .001 });
      for (let i = 0; i < 8; i++) lasca(sorte(1100, 2400), .04 + i * .042 + sorte(0, .03), .085 * (1 - i / 11), sorte(.18, .4));
    },
    vidro(forte) { N(6000, 4500, .06, .2, { tipo: 'highpass' }); for (let i = 0; i < (forte ? 7 : 2); i++) sino(sorte(1800, 4200), sorte(0, forte ? .14 : .02), .06, .18); },
    colocar() { batida(160 * v(), .35, .09); N(1200, 500, .06, .18); },
    colher() { N(1800, 3400, .1, .16, { q: 1 }); graos(5, 2600, .12, .14); T(500, 800, .08, .08, { em: .06 }); },
    estala() { (() => { rangido(520, .75, .5); batida(110, .25, .12, .7); })(); rangido(300, .65, .4, .6); folhagem(.6, .12, .65); },
    baque() { chao(.7, 0); batida(48, .4, .8, .02); folhagem(.7, .2, .04); },
    arvore() { for (let i = 0; i < 6; i++) N(1400 - i * 150, 300, .05, .25, { em: i * .09, q: 4 }); T(120, 60, .7, .18, { tipo: 'sawtooth', lp: 500, vib: 14 }); batida(80, .5, .35, .65); graos(18, 2800, .5, .2, 1); },
    // passos
    pGrama() { graos(5, 3000 * v(), .07, .09, .8); batida(90, .09, .06); },
    pTerra() { N(500 * v(), 200, .09, .2, { tipo: 'lowpass' }); batida(100, .1, .06); },
    pAreia() { N(2200 * v(), 1400, .13, .09, { q: .6, ataque: .025 }); },
    pPedra() { N(3000 * v(), 1500, .03, .14, { q: 1.5 }); batida(170 * v(), .12, .05); },
    pMadeira() { batida(150 * v(), .2, .08); T(380 * v(), 330, .05, .06, { tipo: 'triangle' }); },
    pNeve() { graos(9, 1600 * v(), .1, .1, 1.5); N(900, 600, .12, .08, { ataque: .03 }); },
    pAgua() { N(900 * v(), 2400, .16, .18, { q: 1.4, ataque: .02 }); T(400 * v(), 800, .06, .05, { em: .07 }); },
    pouso() { batida(95, .4, .14); N(600, 200, .14, .3, { tipo: 'lowpass' }); },
    // golpes e dano
    mao() { N(350, 1100, .15, .14, { q: 1.6, ataque: .06 }); },
    ferramenta() { N(250 * v(), 1500, .2, .28, { q: 1.6, ataque: .09 }); },
    espada() { N(900, 5200 * v(), .2, .3, { q: 2, ataque: .08 }); sino(2400 * v(), .06, .03, .22); },
    dano() { batida(150, .5, .16); voz(230 * v(), 130, .2, .14, { boca: 700 }); },
    morte() { voz(200, 70, .9, .14, { boca: 500, vib: 5 }); frase([7, 3, -2, -5], .22, .1, 1.1); batida(60, .4, .9); },
    quebrou() { N(3500, 800, .12, .4, { q: 1 }); sino(900, .02, .08, .2); sino(620, .09, .08, .25); },
    quaseQuebra() { frase([8, 3], .16, .11, .3); },
    armadura() { graos(10, 2400, .2, .3, 4); batida(120, .35, .2); },
    // estilingue e laser
    estica() { T(90, 210, .55, .12, { tipo: 'sawtooth', lp: 900, vib: 26, fundo: 8, ataque: .15 }); },
    cheio() { sino(nota(24), 0, .1, .2); },
    solta() { T(600, 140, .14, .3, { tipo: 'triangle' }); N(2600, 900, .1, .22, { q: 1.5 }); },
    laser: () => { T(900 * v(), 120, .15, .2, { tipo: 'triangle' }); batida(140, .3, .09); N(2500, 800, .07, .16); },
    superaquece() { N(4000, 700, .9, .3, { q: .6 }); frase([1, 0, 1, 0], .13, .1, .18); },
    ventila() { N(600, 3500, .4, .3, { q: .8, ataque: .2 }); frase([7, 19], .1, .1, .3); },
    errou() { T(160, 90, .22, .18, { tipo: 'square', lp: 900 }); T(120, 70, .25, .16, { tipo: 'square', lp: 700, em: .1 }); },
    semEnergia() { T(240, 110, .12, .14, { tipo: 'square', lp: 1200 }); T(200, 90, .16, .14, { tipo: 'square', lp: 1000, em: .13 }); },
    recarga() { T(160, 900, .45, .11, { tipo: 'sawtooth', lp: 2400, vib: 30 }); sino(nota(24), .4, .1, .35); },
    // jetpack
    jatoLiga() { N(200, 1400, .4, .5, { tipo: 'lowpass', ataque: .05 }); T(70, 260, .35, .2, { tipo: 'sawtooth', lp: 1200 }); graos(6, 1800, .2, .15); },
    jatoVoa() { N(900, 800, 1.6, .28, { tipo: 'lowpass', ataque: .15 }); N(2600, 2400, 1.6, .07, { q: .5, ataque: .2 }); T(72, 76, 1.6, .16, { tipo: 'sawtooth', lp: 340, vib: 33, fundo: 9, ataque: .15 }); },
    jatoDesliga() { N(1200, 180, .35, .35, { tipo: 'lowpass' }); T(200, 55, .3, .12, { tipo: 'sawtooth', lp: 700 }); },
    bateriaBaixa() { frase([19, 19], .17, .14, .14); },
    bateriaVazia() { N(900, 120, .6, .35, { tipo: 'lowpass' }); frase([12, 7, 0], .14, .12, .4); T(240, 45, .7, .14, { tipo: 'sawtooth', lp: 600 }); },
    // objetos e estações
    bauAbre() { batida(140, .35, .1); T(95, 210, .4, .08, { tipo: 'sawtooth', lp: 800, vib: 22 }); N(1500, 500, .1, .2, { q: 4 }); frase([19, 24], .09, .05, .4); },
    bauFecha() { batida(90, .5, .22); N(700, 250, .12, .4, { tipo: 'lowpass' }); T(900, 700, .04, .08, { tipo: 'square', lp: 2500, em: .05 }); },
    porta() { T(130, 85, .25, .12, { tipo: 'sawtooth', lp: 600, vib: 18 }); batida(120, .35, .12, .18); N(2000, 1200, .03, .15, { em: .18 }); },
    fornalha() { N(160, 700, .9, .5, { tipo: 'lowpass', ataque: .25 }); T(523, 512, .5, .07, { tipo: 'triangle' }); graos(14, 2200, .9, .22, 2); },
    bancada() { [0, .13, .25].forEach((em, i) => { batida(200 - i * 20, .32, .09, em); N(1600, 800, .04, .2, { em, q: 2 }); }); },
    martelo() { [0, .16].forEach(em => { sino(1100 * v(), em, .08, .3); batida(190, .35, .09, em); N(3200, 2000, .03, .28, { em, q: 2.5 }); }); },
    placa() { graos(12, 2600, .35, .16, 3); batida(200, .15, .07, .36); },
    fogo() { graos(10, 2200, .7, .28, 2); N(350, 320, .7, .1, { tipo: 'lowpass', ataque: .15 }); },
    apaga() { N(5200, 900, .8, .32, { q: .5 }); graos(8, 3000, .35, .16); },
    regador() { N(3200, 2600, .6, .2, { q: .7, ataque: .08 }); graos(16, 4200, .55, .09, 3); },
    enche() { for (let i = 0; i < 7; i++) T(260 + i * 60, 420 + i * 80, .08, .1, { em: i * .07 }); N(800, 1800, .5, .14, { q: 1.2, ataque: .1 }); },
    lava() { N(2400, 500, .7, .4, { q: .8 }); for (let i = 0; i < 4; i++) T(sorte(70, 140), sorte(160, 260), .16, .2, { em: i * .14 }); },
    comer() { [0, .14, .27].forEach(em => { graos(4, 1400, .02, .2, 2); N(1100 * v(), 500, .08, .25, { em, q: 2 }); }); voz(170, 140, .16, .07, { boca: 500, em: .42 }); },
    veneno() { T(260, 520, .35, .12, { tipo: 'triangle', vib: 17 }); for (let i = 0; i < 5; i++) T(sorte(300, 600), sorte(700, 1000), .07, .08, { em: i * .09 }); },
    // pesca e barco
    lancar() { N(600, 2600, .28, .2, { q: 2, ataque: .14 }); T(900, 500, .1, .07, { em: .3 }); N(1400, 700, .15, .2, { em: .3 }); },
    fisgou() { T(700, 180, .16, .25); N(900, 2000, .25, .3, { q: 1.2 }); frase([12, 19], .1, .12, .25); },
    molinete() { for (let i = 0; i < 6; i++) { T(1500 * v(), 1300, .02, .05, { tipo: 'square', lp: 3000, em: i * .09 }); } },
    pescou() { N(700, 2600, .4, .3, { q: 1, ataque: .06 }); graos(8, 3400, .35, .12, 3); frase([7, 12, 16], .1, .12, .5); },
    escapou() { N(1600, 350, .35, .2, { q: 1.4 }); frase([7, 3], .15, .09, .4); },
    remo() { N(500 * v(), 1500, .28, .24, { q: 1.2, ataque: .08 }); graos(4, 2600, .22, .08, 3); T(150, 120, .12, .06, { tipo: 'sawtooth', lp: 500, vib: 20 }); },
    // bichos
    bolim() { voz(520 * v(), 760, .28, .1, { boca: 1500, tipo: 'triangle' }); },
    lumia() { T(700 * v(), 1100, .5, .05, { vib: 9, fundo: 40, ataque: .15 }); T(1400 * v(), 900, .6, .025, { em: .18, ataque: .2 }); },
    galhudo() { voz(180 * v(), 150, .7, .12, { boca: 650, vib: 6, sopro: .04 }); },
    pipoco() { voz(1100 * v(), 1700, .09, .09, { boca: 2600, tipo: 'triangle' }); voz(1300, 1900, .08, .08, { boca: 2800, tipo: 'triangle', em: .11 }); },
    espreita() { voz(130, 62, .9, .13, { boca: 420, vib: 4, sopro: .09 }); },
    lascado() { voz(900 * v(), 1500, .3, .08, { boca: 2400, vib: 34 }); sino(3100, .05, .03, .2); },
    cascudo() { voz(84, 52, .6, .16, { boca: 320, vib: 12 }); graos(6, 700, .4, .18); },
    investida() { voz(70, 130, .55, .17, { boca: 400 }); [0, .16, .3, .42].forEach(em => batida(80, .3, .12, em)); },
    guardiao() { voz(62, 38, 2.2, .2, { boca: 380, vib: 3, sopro: .12 }); batida(48, .7, 1.4); frase([-12, -11, -17], .5, .08, 1.4); },
    ferido() { voz(560 * v(), 320, .16, .11, { boca: 1500 }); batida(160, .2, .08); },
    tosar() { [0, .13, .26].forEach(em => { N(5000, 3000, .05, .22, { em, q: 2 }); N(3500, 2500, .03, .15, { em: em + .05, q: 3 }); }); },
    carinho() { voz(420, 620, .25, .08, { boca: 1300, tipo: 'triangle' }); frase([16, 21], .12, .07, .4); },
    ave() { const f = sorte(2200, 3200); [0, .1, .24].forEach((em, i) => T(f * (i ? 1.2 : 1), f * 1.35, .07, .06, { em, vib: 40, fundo: 120 })); },
    // mundo
    viagem() { N(300, 7000, 1.1, .2, { q: 1.2, ataque: .8 }); frase([0, 7, 12, 19, 24], .11, .1, .9); },
    trovao() { N(2500, 600, .15, .3); N(220, 60, 2.8, .75, { tipo: 'lowpass', em: .08 }); batida(55, .5, 1.6, .08); N(500, 120, .9, .25, { em: .6, tipo: 'lowpass' }); },
    chuva() { N(1700, 1600, 2, .12, { q: .4, ataque: .3 }); graos(40, 3600, 1.8, .07, 4); },
  };

  // Toca um efeito com outro volume (distância, abrigo).
  return { nomes: Object.keys(N_), toca(nome, ganho = 1) { const f = N_[nome]; if (!f) return; if (ganho === 1) return f(); const g = c.createGain(); g.gain.value = ganho; g.connect(fx); saida = g; try { f(); } finally { saida = fx; } } };
}
var efeitosProntos;
function efeito(nome, ganho) {
  if (!Som.c || !Som.ruido || ganho <= 0) return; const e = efeitosProntos ||= criarEfeitos(Som.c, Som.fx, Som.ruido), v = !e.nomes.includes(nome) && MOB[nome]?.voz;
  v ? Som.tom(v[0], v[1], .24, .12 * (ganho ?? 1), MOB[nome].mau ? 'sawtooth' : 'triangle') : e.toca(nome, ganho); // criatura sem efeito próprio fala pela voz que traz em MOB
}
var nomesDeBloco;
function nomeDoBloco(id) { if (!nomesDeBloco) { nomesDeBloco = []; for (const k in B) nomesDeBloco[B[k]] = k; } return nomesDeBloco[id] || ''; }
function efeitoBloco(id, forte) {
  const b = blocos[id]; if (!b || !Som.c) return; const k = nomeDoBloco(id);
  const tipo = /^(cristal|pendente_|v_prisma|v_diamante)/.test(k) ? 'cristal' : /vidro|gelo/.test(k) && !/^(tronco|av_|arv_|caule|tufo)/.test(k) ? 'vidro' : /areia|cinza/.test(k) ? 'areia' : b.tipo === 2 || b.folha ? 'folha' : b.ferr === 'pic' ? 'pedra' : b.ferr === 'mac' ? 'madeira' : 'terra';
  (efeitosProntos ||= criarEfeitos(Som.c, Som.fx, Som.ruido)); efeitosProntos.toca('_' + tipo + (forte ? '1' : '0'));
}
function efeitoPasso(x, y, z) {
  if (NIVEL[J.m.get(Math.floor(x), Math.floor(y + .2), Math.floor(z))]) return efeito('pAgua');
  const id = J.m.get(Math.floor(x), Math.floor(y - .1), Math.floor(z)); if (!id || NIVEL[id]) return;
  const k = nomeDoBloco(id), b = blocos[id];
  efeito(/neve|gelo/.test(k) ? 'pNeve' : /areia|cinza/.test(k) ? 'pAreia' : /relva|trevo|musgo|limo/.test(k) || b.folha ? 'pGrama' : b.ferr === 'pic' ? 'pPedra' : b.ferr === 'mac' ? 'pMadeira' : 'pTerra');
}

/* ---------- trilhas: calma, caverna, batalha e chefe ---------- */
// Motor: serve tanto para tocar ao vivo quanto para medir fora do tempo real.
function criarMotor(c, destino) {
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const limite = c.createDynamicsCompressor(); limite.threshold.value = -10; limite.ratio.value = 6; limite.connect(destino);
  const ruido = c.createBuffer(1, c.sampleRate, c.sampleRate);
  { const d = ruido.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741824 - 1; } }

  function canal() {
    const osc = [], saida = c.createGain(); saida.gain.value = 0; saida.connect(limite);
    const eco = c.createDelay(1), volta = c.createGain(), envia = c.createGain(); eco.delayTime.value = .46; volta.gain.value = .4; envia.gain.value = .35;
    envia.connect(eco); eco.connect(volta); volta.connect(eco); eco.connect(saida);
    // Pulso: o volume oscila em torno de 1 na frequência pedida.
    const pulso = (f, fundo) => { const g = c.createGain(), o = c.createOscillator(), a = c.createGain(); g.gain.value = 1 - fundo; o.frequency.value = f; a.gain.value = fundo; o.connect(a); a.connect(g.gain); o.start(); osc.push(o); g.connect(saida); g.connect(envia); return g; };
    return { saida, envia, pulso, osc };
  }
  const liga = (no, para, envia) => { no.connect(para); if (envia) no.connect(envia); };
  function nota(k, t, midi, dur, vol, { tipo = 'sine', ataque = .02, corte = 0, desafina = 0, para, eco = false, ate } = {}) {
    for (const d of desafina ? [-desafina, desafina] : [0]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(hz(midi), t); o.detune.value = d;
      if (ate !== undefined) o.frequency.exponentialRampToValueAtTime(hz(ate), t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.setTargetAtTime(0, t + Math.max(ataque, dur * .6), dur * .18);
      let fim = o; if (corte) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = corte; o.connect(f); fim = f; }
      fim.connect(g); liga(g, para || k.saida, eco && k.envia); o.start(t); o.stop(t + dur + .8);
    }
  }
  function chiado(k, t, dur, vol, f, q = 1, tipo = 'bandpass', eco = false) {
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido; b.type = tipo; b.frequency.value = f; b.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(b); b.connect(g); liga(g, k.saida, eco && k.envia); s.start(t, (t * 7.3) % .5); s.stop(t + dur);
  }
  const tambor = (k, t, f, vol, dur = .3) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .35, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(k.saida); o.start(t); o.stop(t + dur); };

  // Sorteio repetível, para a faixa soar igual a cada escuta.
  const dado = semente => () => (semente = semente * 48271 % 2147483647) / 2147483647;

  const faixas = {
    calma(k) {
      const pad = k.pulso(10, .1), r = dado(11);
      const acordes = [[53, 60, 64, 69], [50, 57, 65, 69], [48, 55, 64, 67], [55, 62, 67, 71]], escala = [72, 74, 76, 79, 81, 84];
      let i = 0;
      return t => {
        for (const n of acordes[i % 4]) nota(k, t, n, 7.6, .045, { tipo: 'triangle', ataque: 2.2, desafina: 5, corte: 1400, para: pad });
        nota(k, t, acordes[i % 4][0] - 12, 7.6, .07, { ataque: 1.8, para: pad });
        for (let j = 0; j < 3; j++) if (r() < .75) nota(k, t + 1 + j * 2.1 + r(), escala[r() * 6 | 0], 2.6, .05, { ataque: .03, eco: true });
        i++; return 6.8;
      };
    },
    caverna(k) {
      const fundo = k.pulso(6, .22), r = dado(29);
      return t => {
        for (const [n, v] of [[36, .11], [43, .05], [36.12, .06]]) nota(k, t, n, 9.5, v, { ataque: 3, para: fundo });
        nota(k, t + 1, r() < .5 ? 55 : 58, 7, .03, { tipo: 'triangle', ataque: 3, corte: 600, para: fundo });
        chiado(k, t + r() * 4, 4, .025, 240, 3, 'bandpass', true);
        return 8;
      };
    },
    batalha(k) {
      const cordas = k.pulso(22, .45), passo = 60 / 148 / 2; // colcheias
      const baixo = [38, 38, 50, 38, 39, 38, 44, 38, 38, 38, 50, 38, 41, 39, 38, 44];
      let i = 0;
      return t => {
        const p = i % 16, volta = Math.floor(i / 16);
        nota(k, t, baixo[p], passo * .9, .13, { tipo: 'sawtooth', ataque: .005, corte: p % 4 ? 500 : 900 });
        if (p % 4 === 0 || p === 11) tambor(k, t, 150, .55, .22);
        if (p % 8 === 4) { chiado(k, t, .18, .3, 1900, .8); tambor(k, t, 220, .15, .1); }
        chiado(k, t, .04, p % 2 ? .06 : .1, 7000, .7, 'highpass');
        if (p === 0) for (const n of volta % 2 ? [62, 63, 68] : [62, 65, 68]) nota(k, t, n, passo * 15, .032, { tipo: 'sawtooth', ataque: .4, corte: 2200, para: cordas });
        if (volta % 4 >= 2 && [0, 3, 6, 10, 12].includes(p)) nota(k, t, [74, 75, 77, 80, 75][[0, 3, 6, 10, 12].indexOf(p)], passo * 2, .06, { tipo: 'square', ataque: .01, corte: 2600, eco: true });
        i++; return passo;
      };
    },
    chefe(k) {
      const tremor = k.pulso(22, .4), coro = k.pulso(5, .12);
      const tema = [[0, 50, 3], [3, 51, 1], [4, 50, 2], [6, 45, 2], [8, 53, 3], [11, 51, 1], [12, 50, 4], [16, 50, 3], [19, 51, 1], [20, 53, 2], [22, 56, 2], [24, 57, 6], [30, 51, 2]];
      let i = -8; // a entrada ocupa os primeiros tempos
      return t => {
        const passo = 60 / (Trilha.furia ? 138 : 100) / 2;
        if (i < 0) {
          if (i === -8) { tambor(k, t, 90, .9, 1.6); chiado(k, t, 2.4, .4, 300, .5, 'lowpass', true); nota(k, t, 26, 3, .2, { tipo: 'sawtooth', ataque: .05, corte: 300 }); nota(k, t + .2, 38, 2.4, .1, { tipo: 'sawtooth', ataque: 1.8, corte: 1200, ate: 50, desafina: 12 }); }
          if (i >= -4) tambor(k, t, 110 - i * 8, .25 + (i + 4) * .08, .25);
          i++; return passo;
        }
        const p = i % 32;
        if ([0, 3, 6].includes(p % 8)) tambor(k, t, p % 8 ? 85 : 70, .65, .45);
        if (Trilha.furia && p % 2) tambor(k, t, 130, .22, .15);
        if (p % 8 === 4) chiado(k, t, .5, .22, 900, .6, 'bandpass', true);
        for (const [q, n, d] of tema) if (q === p) { nota(k, t, n, passo * d, .11, { tipo: 'sawtooth', ataque: .06, corte: Trilha.furia ? 2000 : 1100, desafina: 9, eco: true }); nota(k, t, n - 12, passo * d, .09, { tipo: 'square', ataque: .08, corte: 500 }); }
        if (p % 16 === 0) { for (const n of p ? [50, 56, 62] : [50, 57, 62]) nota(k, t, n, passo * 16, .028, { tipo: 'sawtooth', ataque: 1, corte: 900, desafina: 14, para: coro }); nota(k, t, 26, passo * 14, .14, { ataque: .2 }); }
        if (Trilha.furia) nota(k, t, [74, 75, 74, 80][i % 4], passo * .8, .035, { tipo: 'sawtooth', ataque: .005, corte: 3500, para: tremor });
        i++; return passo;
      };
    },
  };

  return {
    // Cria a faixa e devolve um agendador: chame ate(t) para programar tudo até o instante t.
    tocar(nome, t0, entrada = 1.5) {
      const k = canal(), passo = faixas[nome](k); let prox = t0 + .05;
      k.saida.gain.setValueAtTime(0, t0); k.saida.gain.linearRampToValueAtTime(1, t0 + (nome === 'chefe' || nome === 'batalha' ? .05 : entrada));
      return {
        ate(t) { if (prox < c.currentTime) prox = c.currentTime + .05; while (prox < t) prox += passo(prox); },
        sair(agora, dur = 1.6) { k.saida.gain.cancelScheduledValues(agora); k.saida.gain.setTargetAtTime(0, agora, dur / 4); setTimeout(() => { k.osc.forEach(o => o.stop()); k.saida.disconnect(); }, (dur + 1) * 1000); },
      };
    },
  };
}


var Trilha = {
  furia: false, atual: null, nome: null, motor: null, volume: null, proxima: 0, brigaAte: 0,
  // Qual faixa o momento pede (null é silêncio).
  escolher() {
    if (J.estado === 'menu') return tema.paused ? 'calma' : null;
    if (!J.j || !['jogo', 'tela', 'pausa'].includes(J.estado)) return null;
    const p = J.j.p, dist = m => Math.hypot(m.p[0] - p[0], m.p[1] - p[1], m.p[2] - p[2]);
    const chefe = J.mobs.find(m => m.t === 'guardiao' && dist(m) < 55);
    this.furia = !!chefe && chefe.vida < chefe.d.vida * .35;
    if (chefe) return 'chefe';
    const agora = performance.now();
    if (agora < this.brigaAte) return 'batalha';
    return J.caverna || !J.livre ? 'caverna' : 'calma';
  },
  passo(dt) {
    const c = Som.c; if (!c) return;
    if (!this.volume) { this.volume = c.createGain(); this.volume.connect(c.destination); this.motor = criarMotor(c, this.volume); }
    this.volume.gain.value = OP.musica * .9;
    if ((this.proxima -= dt) <= 0) {
      this.proxima = .5; const quer = OP.musica > 0 ? this.escolher() : null;
      if (quer !== this.nome) { this.atual?.sair(c.currentTime); this.atual = quer ? this.motor.tocar(quer, c.currentTime) : null; this.nome = quer; }
    }
    this.atual?.ate(c.currentTime + .8);
  },
};

// Som ambiente: um leito contínuo (vento, mar, ronco) e, por cima, vozes soltas do lugar. Tudo gerado aqui.
function criarSomAmbiente(c, destino, eco) {
  const ruido = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); { const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const acaso = (a, b) => a + Math.random() * (b - a);
  const leito = (tipo, f, q) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruido; s.loop = true; b.type = tipo; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(destino); s.start(c.currentTime, Math.random() * 2); return { f: b.frequency, g: g.gain }; };
  const leitos = { vento: leito('bandpass', 420, .6), mar: leito('lowpass', 480, .4), grave: leito('lowpass', 90, .8), areia: leito('bandpass', 1900, .5) };
  const saida = (g, ecoa) => { g.connect(destino); if (ecoa && eco) g.connect(eco); };
  // Envelope pronto: sobe em `ataque` e morre até `dur`.
  const env = (t, vol, ataque, dur, ecoa) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur); saida(g, ecoa); return g; };
  const tom = (t, f0, f1, dur, vol, tipo = 'sine', ataque = .01, ecoa) => { const o = c.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); o.connect(env(t, vol, ataque, dur, ecoa)); o.start(t); o.stop(t + dur + .05); };
  const sopro = (t, f0, f1, dur, vol, q = 1, ataque = .02, ecoa) => { const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = ruido; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); s.connect(b); b.connect(env(t, vol, ataque, dur, ecoa)); s.start(t, Math.random() * 2, dur + .05); };
  const VOZES = {
    ave: t => { const f = acaso(2200, 3600), n = 2 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) tom(t + i * .11, f * acaso(.85, 1.1), f * acaso(1.05, 1.45), .08, .035); },
    grilo: t => { const f = acaso(4100, 4700); for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++) tom(t + k * .34 + i * .045, f, f * .99, .032, .014, 'sine', .004); },
    sapo: t => { const f = acaso(130, 210); for (let i = 0; i < 2; i++) { tom(t + i * .28, f * 1.15, f * .85, .18, .05, 'square', .02); sopro(t + i * .28, 700, 450, .16, .05, 4); } },
    bolha: t => { for (let i = 0; i < 3; i++) tom(t + i * acaso(.07, .18), acaso(180, 320), acaso(520, 800), .07, .04); },
    estalo: t => { for (let i = 0; i < 7; i++) sopro(t + acaso(0, .7), acaso(1200, 3600), 900, .03, acaso(.04, .12), 3, .002); },
    ronco: t => { tom(t, acaso(46, 62), 30, 2.6, .2, 'sine', .9); sopro(t, 140, 60, 2.6, .25, .7, 1); },
    gelo: t => { sopro(t, 3200, 1500, .06, .12, 6, .002, true); tom(t + .03, acaso(2400, 3200), 2200, .7, .012, 'sine', .005, true); },
    rajada: t => { const f = acaso(350, 700); sopro(t, f, f * 2.1, 1.7, .11, 1.6, .9); sopro(t + 1.4, f * 2.1, f * .8, 1.8, .08, 1.6, .2); },
    grito: t => { tom(t, 2100, 1350, .5, .022, 'triangle', .05, true); tom(t + .55, 1900, 1250, .6, .016, 'triangle', .05, true); },
    onda: t => { sopro(t, 300, 900, 2.2, .14, .5, 1.6); sopro(t + 1.9, 1800, 500, 1.9, .08, .6, .1); },
    pedra: t => { const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) sopro(t + i * acaso(.12, .3), acaso(600, 1400), 350, .07, .09, 3, .002, true); },
    fundo: t => { tom(t, acaso(55, 80), 45, 3.5, .07, 'sine', 1.4, true); },
    mergulho: t => { for (let i = 0; i < 4; i++) tom(t + i * acaso(.1, .3), acaso(140, 260), acaso(360, 560), .09, .03); },
  };
  // O que cada lugar toca: níveis dos leitos e [voz, intervalo médio em segundos].
  function cena(s) {
    if (s.submerso) return { l: { vento: 0, mar: .1, grave: .14, areia: 0 }, v: [['mergulho', 3]] };
    if (s.caverna) return { l: { vento: .012, mar: 0, grave: .09, areia: 0 }, v: [['pedra', 9], ['fundo', 16]] };
    const l = { vento: .045, mar: s.mar ? .09 : 0, grave: 0, areia: 0 }, v = [], dia = !s.noite;
    if (s.mar) v.push(['onda', 6]);
    switch (s.bio) {
      case 0: case 1: v.push(dia ? ['ave', s.bio ? 7 : 4.5] : ['grilo', 2.2]); v.push(['rajada', 24]); break;
      case 2: l.areia = .018; l.vento = .07; v.push(['rajada', 9]); if (!dia) v.push(['grilo', 5]); break;
      case 3: l.vento = .1; v.push(['rajada', 8], ['gelo', 7]); break;
      case 4: l.vento = .12; v.push(['rajada', 7], ['grito', 18]); break;
      case 5: v.push(dia ? ['grito', 14] : ['grilo', 5]); if (!s.mar) v.push(['onda', 8]); break;
      case 6: l.grave = .06; l.vento = .025; v.push(['sapo', 3.5], ['bolha', 2.5]); if (!dia) v.push(['grilo', 4]); return { l, v, geiger: true };
      case 8: l.mar = .13; l.areia = .03; l.vento = .02; v.push(['bolha', 4], ['pedra', 11]); if (dia) v.push(['ave', 9]); break;
      case 7: l.grave = .2; l.vento = .05; v.push(['ronco', 8], ['estalo', 3]); break;
    }
    return { l, v };
  }
  const espera = {};
  return {
    VOZES, cena, contados: 0,
    // s = null cala tudo.
    passo(s, dt, t = c.currentTime) {
      const q = s ? cena(s) : { l: {}, v: [] };
      for (const k in leitos) { const alvo = (q.l[k] || 0) * (k === 'vento' || k === 'mar' ? 1 + .45 * Math.sin(t * (k === 'mar' ? .8 : .37)) : 1); leitos[k].g.setTargetAtTime(alvo, t, .8); }
      leitos.vento.f.setTargetAtTime(380 + 190 * Math.sin(t * .21), t, 1);
      // Contador Geiger: estalos secos e soltos, como num aparelho de verdade, com um ritmo que oscila e dispara de vez em quando.
      if (q.geiger) {
        const taxa = 4 + 2.5 * Math.sin(t * .23) + (Math.sin(t * .071) > .8 ? 11 : 0);
        for (let quando = -Math.log(1 - Math.random()) / taxa; quando < dt; quando -= Math.log(1 - Math.random()) / taxa) { sopro(t + .03 + quando, 3400, 2600, .007, acaso(.045, .075), .9, .0008); this.contados++; }
      }
      for (const [nome, cada] of q.v) { espera[nome] ??= acaso(.3, cada); if ((espera[nome] -= dt) <= 0) { espera[nome] = cada * acaso(.5, 1.6); VOZES[nome](t + .03); } }
    },
  };
}
var Ambiente = {
  motor: null, volume: null, lugar: null, rel: 0, acc: 0,
  passo(dt) {
    const c = Som.c; if (!c) return;
    if (!this.motor) { this.volume = c.createGain(); this.volume.connect(c.destination); this.motor = criarSomAmbiente(c, this.volume, Som.eco); }
    this.volume.gain.value = OP.ambiente;
    if ((this.acc += dt) < .1) return; const passo = this.acc; this.acc = 0;
    const no = J.j && OP.ambiente > 0 && (J.estado === 'jogo' || J.estado === 'tela') && J.pronto && !J.dorme;
    if (no && (this.rel -= passo) <= 0) {
      this.rel = .7; const p = J.j.p, x = Math.floor(p[0]), z = Math.floor(p[2]), perto = p[1] < Nucleo.MAR + 14;
      this.lugar = { bio: J.g.coluna(x, z).bio, mar: perto && [[14, 0], [-14, 0], [0, 14], [0, -14]].some(([a, b]) => ((c = J.g.coluna(x + a, z + b)) => c.h < Nucleo.MAR - 1 && c.sumi === undefined)()) };
    }
    this.motor.passo(no && this.lugar ? { ...this.lugar, noite: R.noite > .45, caverna: J.caverna, submerso: J.subm } : null, passo);
  },
};

// Tema do jogo: toca no menu e na abertura e some quando a partida começa. Fica num arquivo ao lado do HTML.
const tema = new Audio('musica/tema.mp3'); tema.loop = true; tema.volume = 0;
let temaLiberado = true; // o navegador pode recusar antes do primeiro clique ou tecla
function tocarTema(dt) {
  const quer = (J.estado === 'menu' || J.estado === 'historia') && OP.musica > 0;
  tema.volume = trava(tema.volume + (quer ? 1 : -1) * dt * .5, 0, OP.musica);
  if (quer && tema.paused && temaLiberado) { temaLiberado = false; tema.play().catch(() => {}); }
  else if (!quer && !tema.paused && tema.volume === 0) tema.pause();
}
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { temaLiberado = true; if (tema.paused && J.estado === 'menu' && OP.musica > 0) tema.play().catch(() => {}); }, true);

/* ====================== MUNDO: CHUNKS, EDIÇÕES E SALVAMENTO ====================== */
let R; const trabalhadores = [], fila = { ger: new Set(), mal: 0, chegou: [] };
function abrirTrabalhadores() {
  const src = document.getElementById('nucleo').textContent + `;let g;onmessage=({data:d})=>{if(d.t==='ini'){g=Nucleo.gerador(d.seed,d.gen,d.protege);return;}
    if(d.t==='hor'){const h=Nucleo.horizonte(g,d.px,d.pz,d.raio,d.furo);postMessage({t:'hor',e:d.e,h},h.sol?Nucleo.buffers({sol:h.sol}):[]);return;}
    if(d.t==='ger'){const r=g.gerar(d.cx,d.cz);postMessage({...d,...r},[r.b.buffer]);}else{const m=Nucleo.malhar(d.p,d.mato);postMessage({t:'mal',e:d.e,cx:d.p.cx,cz:d.p.cz,topo:d.p.maxY,m},Nucleo.buffers(m));}}`;
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  for (let i = 0, n = Math.max(3, Math.min(6, (navigator.hardwareConcurrency || 4) - 2)); i < n; i++) { const w = new Worker(url); w.onmessage = e => { if (e.data.e === J.epoca) fila.chegou.push(e.data); }; trabalhadores.push(w); }
}
let vezT = 0; const mandar = (d, tr = []) => trabalhadores[vezT++ % trabalhadores.length].postMessage({ ...d, e: J.epoca }, tr);
// O que já estava construído quando uma frente chega ao mundo fica como está, para sempre. A lista de cada uma se fecha na primeira vez em que o mundo abre com ela.
const protecao = (tinha, construido) => ({ ...tinha, ...Object.fromEntries(Frentes.filter(f => f.gerar && !tinha?.[f.nome]).map(f => [f.nome, construido])) });
function abrirMundo(seed, gen = 4, protege = protecao({}, [])) {
  fecharCena();
  if (J.m) for (const c of J.m.c.values()) largarMalha(c);
  Object.assign(J, { m: new Nucleo.Mundo(), seed, gen, g: Nucleo.gerador(seed, gen, protege), protege, frentes: {}, epoca: (J.epoca || 0) + 1, mobs: [], solto: [], proj: [], part: [], quedas: [], raios: [], lz: novaArma(), tiro: null, bau: null, mapa: new Map(), cont: new Map(), ed: new Map(), cresce: new Map(), plantas: new Map(), solo: new Map(), fluxo: new Set(), fluxoLava: new Set(), peixes: [], barcos: [], rebanho: [], clima: novoClima(), pesca: null, chegada: null, chefeDia: 0, aveC: null, criativo: false, voa: false, pronto: false, lista: null, alvo: null, minera: null, livre: true });
  fila.ger.clear(); fila.mal = 0; fila.chegou.length = 0; J.hor = null; J.horPede = false; R.horizonte(null); for (const w of trabalhadores) w.postMessage({ t: 'ini', seed, gen, protege });
}
const largarMalha = c => { for (const k of ['sol', 'pla', 'arv', 'arvL', 'agu', 'vid']) { R.soltar(c.g?.[k]); } c.g = null; };
function instalar(c, m, topo) { largarMalha(c); c.g = {}; for (const k of ['sol', 'pla', 'arv', 'arvL', 'agu', 'vid']) if (m[k]) c.g[k] = R.malha(m[k], c.cx, c.cz, topo, k); if (c.g.arvL) c.g.arvL.visible = false; }
const vizinhos = (m, cx, cz) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (!m.chunk(cx + i, cz + j)) return false; return true; };
function chunks(px, pz) {
  const m = J.m, cx = Math.floor(px / 16), cz = Math.floor(pz / 16), D = R.q.dist;
  if (!J.lista || J.lista.cx !== cx || J.lista.cz !== cz || J.lista.D !== D) {
    const l = []; for (let i = -D - 2; i <= D + 2; i++) for (let j = -D - 2; j <= D + 2; j++) { const d = Math.hypot(i, j); if (d <= D + 2) l.push([cx + i, cz + j, d]); }
    l.sort((a, b) => a[2] - b[2]); J.lista = Object.assign(l, { cx, cz, D });
    for (const c of [...m.c.values()]) if (Math.hypot(c.cx - cx, c.cz - cz) > D + 3.5) { largarMalha(c); m.tirarChunk(c); }
  }
  const ini = performance.now();
  const cobre = !J.pronto && J.cheio, folga = cobre ? 40 : 2.5, maxGer = cobre ? 28 : 8, maxMal = cobre ? 18 : 6;
  // Jogando, o trabalho vai em parcelas pequenas, para um quadro não engasgar: acender a luz de um pedaço novo é o mais caro.
  let novos = cobre ? 99 : 1, recortes = cobre ? 99 : 2;
  while (fila.chegou.length && performance.now() - ini < folga) {
    if (fila.chegou[0].t === 'ger' && !novos--) break;
    const d = fila.chegou.shift();
    if (d.t === 'hor') { J.horPede = false; R.horizonte(d.h); }
    else if (d.t === 'ger') {
      const k = chave(d.cx, d.cz), ed = J.ed.get(k); fila.ger.delete(k); if (m.c.has(k)) continue;
      if (ed) for (const [i, id] of ed) { d.b[i] = id; if (id) d.topo = Math.max(d.topo, i >> 8); }
      m.entrar(d.cx, d.cz, d.b, d.topo).sujo = true;
    } else { fila.mal--; const c = m.c.get(chave(d.cx, d.cz)); if (c) { c.pend = false; if (!c.pular) instalar(c, d.m, d.topo); c.pular = false; } }
  }
  U.uCorte.value.set(cx, cz, D + .5);
  if (J.j?.capPend && J.pronto) cairCapsula();
  // Relevo distante: refeito quando o jogador se afasta do centro ou muda a qualidade.
  if ((J.pronto || cobre) && !J.horPede && (!J.hor || J.hor.D !== D || Math.hypot(px - J.hor.px, pz - J.hor.pz) > 16)) { J.hor = { px, pz, D }; J.horPede = true; mandar({ t: 'hor', px, pz, raio: R.q.longe, furo: D * 16 - 40 }); }
  for (const [x, z, d] of J.lista) {
    if (fila.ger.size > maxGer && fila.mal > maxMal) break;
    const c = m.chunk(x, z);
    if (!c) { const k = chave(x, z); if (fila.ger.size <= maxGer && !fila.ger.has(k)) { fila.ger.add(k); mandar({ t: 'ger', cx: x, cz: z }); } }
    else if (c.sujo && !c.pend && recortes > 0 && fila.mal <= maxMal && d <= D + .5 && vizinhos(m, x, z)) { recortes--; c.sujo = false; c.pend = true; fila.mal++; const p = m.recorte(c); mandar({ t: 'mal', p, mato: R.q.mato }, [p.b.buffer, ...p.l.map(l => l.buffer)]); }
  }
  // Mato some mais cedo; as árvores vão até o fim, inteiras perto e leves longe.
  const mato = Math.max(4, D * .62), inteira = Math.max(4, D * .42);
  for (const c of m.c.values()) {
    if (!c.g) continue; const d = Math.hypot(c.cx - cx, c.cz - cz);
    if (c.g.pla) c.g.pla.visible = d < mato;
    if (c.g.arv) c.g.arv.visible = d < inteira;
    if (c.g.arvL) c.g.arvL.visible = d >= inteira && d <= D + .5;
  }
  if (!J.pronto) conferirCarga(cx, cz, D);
}
// A tela só abre com tudo o que se vê pronto: terreno gerado, malhas na placa e o relevo distante. Sem avanço por 20 s, abre com o que houver em volta.
function conferirCarga(cx, cz, D) {
  const m = J.m; let tudo = 0, gerado = 0, feito = 0, perto = 0;
  for (const [x, z, d] of J.lista) { if (d > (J.cheio ? D + .5 : 1.5)) continue; const c = m.chunk(x, z); tudo++; if (c) gerado++; if (c?.g) { feito++; if (d < 1.5) perto++; } }
  const hor = !J.cheio || (J.hor && !J.horPede), v = (gerado + feito * 2 + (hor ? tudo * .15 : 0)) / (tudo * 3.15), agora = performance.now();
  if (v > (J.cargaV || 0)) { J.cargaV = v; J.cargaEm = agora; }
  const pct = Math.floor((J.cargaV || 0) * 100); $('#carga i').style.width = pct + '%'; $('#carga b').textContent = pct + '%';
  const completo = feito === tudo && hor, travou = perto === 9 && agora - J.cargaEm > 20000;
  if (!completo && !travou) { J.quadrosProntos = 0; return; }
  $('#carga i').style.width = '100%'; $('#carga b').textContent = '100%';
  // Alguns quadros desenhados atrás da tela: shaders e sombras ficam prontos antes de ela sair.
  if (J.cheio && ++J.quadrosProntos < 12) return;
  J.pronto = true; abrirCortina();
}
function cobrirCarga() { const c = $('#carga'); clearTimeout(J.cortina); c.classList.remove('fora'); c.hidden = false; J.cheio = !TESTE || /[?&]carga/.test(location.search); J.cargaV = J.quadrosProntos = 0; J.cargaEm = performance.now(); $('#carga i').style.width = '0%'; $('#carga b').textContent = '0%'; }
function abrirCortina() { const c = $('#carga'); if (!J.cheio) { c.hidden = true; return; } c.classList.add('fora'); J.cortina = setTimeout(() => { c.hidden = true; c.classList.remove('fora'); }, 1100); }
// Toda mudança de bloco passa por aqui: mundo, luz, registro para salvar, água e malha.
function por(x, y, z, id, sinc = true) {
  const m = J.m, era = m.get(x, y, z); if (!m.mudar(x, y, z, id)) return false; for (const f of FRENTES) f.aoMudar?.(x, y, z, era, id);
  const k = chave(x >> 4, z >> 4); if (!J.ed.has(k)) J.ed.set(k, new Map()); J.ed.get(k).set(x & 15 | (z & 15) << 4 | y << 8, id); J.mudou = true;
  const perto = new Set(); if (sinc) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) perto.add(chave(x + a >> 4, z + b >> 4));
  for (const s of m.sujos) { const c = m.c.get(s); if (!c) continue; if (perto.has(s) && c.g && vizinhos(m, c.cx, c.cz)) { const p = m.recorte(c); instalar(c, Nucleo.malhar(p, R.q.mato), p.maxY); c.sujo = false; if (c.pend) c.pular = true; } else c.sujo = true; }
  m.sujos.clear();
  for (const d of [[0, 0, 0], ...Nucleo.DIR]) { const X = x + d[0], Y = y + d[1], Z = z + d[2]; const aq = NIVEL[m.get(X, Y, Z)], lv = LAVA[m.get(X, Y, Z)], eu = !d[0] && !d[1] && !d[2]; if (aq || lv || eu) for (const e of [[0, 0, 0], ...Nucleo.DIR]) { const c = X + e[0] + ',' + (Y + e[1]) + ',' + (Z + e[2]); if (aq || eu) J.fluxo.add(c); if (lv || eu) J.fluxoLava.add(c); } }
  const cima = m.get(x, y + 1, z); if (TIPOS[cima] === 2 && cima !== B.corda && !SOLIDO[id]) quebrar(x, y + 1, z, true);
  // Espinheiro sem apoio desaba inteiro: cada gomo derruba o de cima.
  if (cima === B.espinheiro && id !== B.espinheiro && (!SOLIDO[id] || era === B.espinheiro)) quebrar(x, y + 1, z, true);
  // Árvore do Véu que perde o chão tomba (no modo construtor, some inteira).
  if (blocos[cima].arvore && blocos[cima].tronco && !SOLIDO[id]) J.criativo || !J.j ? quebrar(x, y + 1, z, true) : derrubarDoVeu(x, y + 1, z);
  // Baú de mina nunca aberto ainda não tem conteúdo: sorteia agora para não perder o saque.
  if (ehFogo(era) && !ehFogo(id) && J.j) J.j.fogueiras = J.j.fogueiras.filter(f => f.p.join() !== x + ',' + y + ',' + z);
  // Baú grande: o conteúdo cai quando a metade que o guarda é removida.
  const grande = blocos[era].bauG && !blocos[era].bauG.cabeca;
  if (ehBau(era) && !J.cont.has(x + ',' + y + ',' + z)) J.cont.set(x + ',' + y + ',' + z, { t: 'bau', slots: Nucleo.saque(J.seed, x, y, z) });
  if (ehProcessador(blocos[era].k) !== ehProcessador(blocos[id].k) || ehBau(era) || era === B.fabricador || blocos[era].gerador || (ehFogo(era) && !ehFogo(id)) || grande) { const c = J.cont.get(x + ',' + y + ',' + z); if (c) { for (const s of c.slots) if (s) soltar(s, [x + .5, y + .5, z + .5]); J.cont.delete(x + ',' + y + ',' + z); } }
  if (blocos[era].letreiro && !blocos[id].letreiro) J.cont.delete(x + ',' + y + ',' + z);
  if (sinc) vizinhanca(x, y, z);
  return true;
}
function agua() {
  const l = [...J.fluxo].slice(0, 160); for (const k of l) {
    J.fluxo.delete(k); const [x, y, z] = k.split(',').map(Number); if (!J.m.chunk(x >> 4, z >> 4)) continue;
    const n = J.m.fluir(x, y, z); if (n >= 0) por(x, y, z, n, false);
    if (NIVEL[J.m.get(x, y, z)]) for (const d of Nucleo.DIR) if (LAVA[J.m.get(x + d[0], y + d[1], z + d[2])]) petrificar(x + d[0], y + d[1], z + d[2]);
  }
}
function petrificar(x, y, z) { por(x, y, z, B.basalto, false); efeito('lava'); for (let i = 0; i < 4; i++) part(x + sorte(1), y + 1.1, z + sorte(1), [.8, .8, .85], { v: [0, 1.2, 0], g: 0, vida: .9, tam: .12 }); }
// Mais grossa que a água: anda em passos mais lentos e vira basalto ao se encontrarem.
function lava() {
  const l = [...J.fluxoLava].slice(0, 120); for (const k of l) {
    J.fluxoLava.delete(k); const [x, y, z] = k.split(',').map(Number); if (!J.m.chunk(x >> 4, z >> 4)) continue;
    const n = J.m.fluirLava(x, y, z); if (n >= 0) por(x, y, z, n, false);
    if (LAVA[J.m.get(x, y, z)] && Nucleo.DIR.some(d => NIVEL[J.m.get(x + d[0], y + d[1], z + d[2])])) petrificar(x, y, z);
  }
}
function salvar() {
  if (!J.id || !J.j) return;
  for (const f of FRENTES) if (f.guardar) J.frentes[f.nome] = f.guardar();
  const ok = gravar('m:' + J.id, { seed: J.seed, gen: J.gen, protege: J.protege, frentes: J.frentes, dif: J.dif, t: J.t, dia: J.dia, j: J.j, ...Nucleo.guardarEd(J.ed), cont: [...J.cont], mapa: [...J.mapa], barcos: J.barcos, clima: J.clima, criativo: J.criativo, voa: J.voa, chefeDia: J.mobs.some(m => m.d.chefe) ? 0 : J.chefeDia, rebanho: [...J.rebanho, ...J.mobs.filter(m => m.manso).map(guardaMob)], cresce: [...J.cresce], plantas: [...J.plantas], solo: [...J.solo], solto: [...J.solto, ...J.quedas.flatMap(madeiraNoChao), ...(cursor ? [{ s: { ...cursor }, p: olho(), v: [0, 0, 0], l: .13, h: .26, id: 0 }] : [])] });
  const l = ler('mundos', []), w = l.find(w => w.id === J.id); if (w) { w.dia = J.dia; w.nivel = J.j.nivel; w.em = Date.now(); gravar('mundos', l); }
  $('#aviso').hidden = ok; J.mudou = false; return ok;
}
function carregar(id) {
  const s = ler('m:' + id, null), w = ler('mundos', []).find(w => w.id === id); if (!s || !w) return aviso('Não foi possível ler este mundo.');
  abrirMundo(s.seed, s.gen || 1, protecao(s.protege, Object.keys(s.ed).map(Number))); J.frentes = s.frentes || {}; Object.assign(J, { id, dif: s.dif, t: s.t, dia: s.dia, cont: new Map(s.cont), mapa: new Map(s.mapa || []), cresce: new Map(s.cresce), plantas: new Map(s.plantas || []), solo: new Map(s.solo || []), solto: s.solto || [], barcos: s.barcos || [], rebanho: s.rebanho || [], clima: s.clima || novoClima(), chefeDia: s.chefeDia || 0, criativo: !!s.criativo, voa: !!s.voa }); J.j = { ...novoJogador([0, 60, 0]), ...s.j }; J.j.mod = { ...Nucleo.modulosNovos(), ...J.j.mod };
  J.ed = Nucleo.abrirEd(s);
  preservarBaus();
  if (J.j.inv.length === 32) J.j.inv.splice(8, 0, null); // a barra ganhou o nono espaço sem empurrar a mochila
  const antigo = s.j.fab === undefined; if (antigo) atualizarTraje();
  darMulti();
  if (s.j.cama === undefined) { const ini = J.g.nascer(), n = J.j.nasce; if (Math.hypot(n[0] - ini[0], n[2] - ini[2]) > 2) J.j.cama = [Math.floor(n[0]), Math.floor(n[1] - 1), Math.floor(n[2])]; }
  abrirFrentes(); entrarJogo(w.nome, J.j.vida <= 0); if (antigo) recado('Suas ferramentas também liberaram módulos da multiferramenta');
}
// A multiferramenta faz parte do traje: quem não a tem recebe de novo.
function darMulti() {
  const inv = J.j.inv; if (J.criativo || inv.some(s => s?.k === 'multi')) return;
  let i = inv.findIndex(s => !s); if (i < 0) { i = BARRA - 1; soltar(inv[i], J.j.p, [0, 0, 0]); } inv[i] = novo('multi');
}
function atualizarTraje() {
  const j = J.j; j.mod = Nucleo.modulosNovos(); j.fab = 3;
  Nucleo.converter(j.mod, [j.inv, ...[...J.cont.values()].map(c => c.slots).filter(Boolean)]);
  if (!J.criativo) { const r = guardar(j.inv, novo('fabricador')); if (r) soltar(novo('fabricador'), j.p, [0, 0, 0]); }
}
function criarMundo(nome, semente, dif, criativo = 0, historia = false) {
  const seed = semente.trim() ? Nucleo.sementeDe(semente.trim()) : Math.random() * 2 ** 31 | 0, id = Date.now().toString(36), l = ler('mundos', []); abrirMundo(seed); l.unshift({ id, nome, seed, dif, criativo, dia: 1, nivel: 0, em: Date.now() }); gravar('mundos', l);
  Object.assign(J, { id, dif, t: .045, dia: 1 }); J.j = novoJogador(J.g.nascer()); J.criativo = !!criativo; if (criativo) kitConstrutor(); if (historia) J.j.capPend = true; abrirFrentes(); entrarJogo(nome, false, historia); salvar(); if (historia) abertura();
}

/* ====================== FÍSICA E MIRA ====================== */
function eixo(e, a, d) {
  if (!d) return false; e.p[a] += d; const x0 = e.p[0] - e.l, x1 = e.p[0] + e.l, y0 = e.p[1], y1 = y0 + e.h, z0 = e.p[2] - e.l, z1 = e.p[2] + e.l; let lim = null;
  for (let y = Math.floor(y0) - 1; y <= Math.floor(y1); y++) for (let x = Math.floor(x0); x <= Math.floor(x1); x++) for (let z = Math.floor(z0); z <= Math.floor(z1); z++)
    for (const c of colisao[J.m.get(x, y, z)]) { const b = [x + c[0], y + c[1], z + c[2], x + c[3], y + c[4], z + c[5]]; if (x0 >= b[3] || x1 <= b[0] || y0 >= b[4] || y1 <= b[1] || z0 >= b[5] || z1 <= b[2]) continue; const v = d > 0 ? b[a] : b[a + 3]; lim = lim === null ? v : d > 0 ? Math.min(lim, v) : Math.max(lim, v); }
  if (lim === null) return false; e.p[a] = d > 0 ? lim - (a === 1 ? e.h : e.l) - 1e-4 : lim + (a === 1 ? 0 : e.l) + 1e-4; return true;
}
const livreEm = (p, l, h) => { for (let y = Math.floor(p[1]); y <= Math.floor(p[1] + h); y++) for (const [a, b] of [[-l, -l], [l, -l], [-l, l], [l, l]]) if (SOLIDO[J.m.get(Math.floor(p[0] + a), y, Math.floor(p[2] + b))]) return false; return true; };
function raioCaixa(o, d, b) { let t0 = 0, t1 = 1e9, f = 0; for (let a = 0; a < 3; a++) { const i = 1 / d[a]; let n = (b[a] - o[a]) * i, g = (b[a + 3] - o[a]) * i; if (n > g) [n, g] = [g, n]; if (n > t0) { t0 = n; f = a; } t1 = Math.min(t1, g); if (t0 > t1) return null; } return { t: t0, a: f }; }
function mirar(o, d, max) {
  const c = o.map(Math.floor), s = d.map(Math.sign), dt = d.map(v => Math.abs(1 / v)), t = d.map((v, a) => (v > 0 ? c[a] + 1 - o[a] : o[a] - c[a]) * dt[a] || (v ? 0 : Infinity));
  for (let i = 0; i < 40; i++) {
    const id = J.m.get(...c), tp = TIPOS[id];
    if (id && tp !== 3) for (const q of tp === 2 ? [[.15, 0, .15, .85, .85, .85]] : blocos[id].caixas ? (blocos[id].porta || blocos[id].vira ? blocos[id].corpo : blocos[id].caixas).map(q => q.map(v => v / 16)) : [[0, 0, 0, 1, 1, 1]]) {
      const cx = [c[0] + q[0], c[1] + q[1], c[2] + q[2], c[0] + q[3], c[1] + q[4], c[2] + q[5]], h = raioCaixa(o, d, cx); if (h && h.t <= max) { const n = [0, 0, 0]; n[h.a] = -s[h.a]; return { x: c[0], y: c[1], z: c[2], id, n, t: h.t, cx }; }
    }
    const a = t[0] < t[1] ? (t[0] < t[2] ? 0 : 2) : t[1] < t[2] ? 1 : 2; if (t[a] > max) return null; c[a] += s[a]; t[a] += dt[a];
  }
  return null;
}
const olho = () => { const j = J.j; return [j.p[0], j.p[1] + (j.agacha ? 1.32 : 1.6), j.p[2]]; };
const frente = () => { const j = J.j, c = Math.cos(j.pit); return [-Math.sin(j.yaw) * c, Math.sin(j.pit), -Math.cos(j.yaw) * c]; };

/* ====================== JOGADOR ====================== */
function ligarJato() {
  const j = J.j;
  if (j.jato) { j.jato = false; efeito('jatoDesliga'); return; }
  if (j.barco != null || NIVEL[J.m.get(...[j.p[0], j.p[1] + .35, j.p[2]].map(Math.floor))]) return;
  if (j.bat < 4) { efeito('semEnergia'); return recado('Sem energia: carregue num gerador'); }
  j.jato = true; J.jatoBaixo = false; efeito('jatoLiga'); for (let i = 0; i < 14; i++) part(j.p[0] + sorte(-.3, .3), j.p[1] + .4, j.p[2] + sorte(-.3, .3), [2.8, 1.3, .25], { v: [sorte(-2, 2), sorte(-3, 0), sorte(-2, 2)], g: 0, vida: .4, tam: .14, brilho: 1.2 });
}
function voarJato(dt, k) {
  const j = J.j; j.v[1] += ((k.Space ? 6.5 : k.KeyC ? -6 : -1.2) - j.v[1]) * Math.min(1, dt * 6); j.pico = j.p[1]; if (!J.criativo) j.bat -= dt * BAT / (jatoMax() * 4);
  const yaw = vistaAtual() && J.pose ? J.pose.yaw : j.yaw, x = j.p[0] + Math.sin(yaw) * .36, z = j.p[2] + Math.cos(yaw) * .36;
  if (Math.random() < dt * 60) part(x + sorte(-.1, .1), j.p[1] + .65, z + sorte(-.1, .1), Math.random() < .5 ? [3.2, 1.6, .3] : [2.6, .7, .1], { v: [sorte(-.6, .6), -4.5, sorte(-.6, .6)], g: 0, vida: .3, tam: .12, brilho: 1.3 });
  if (Math.random() < dt * 14) part(x, j.p[1] + .35, z, [.45, .44, .5], { v: [sorte(-.5, .5), -1.2, sorte(-.5, .5)], g: 0, vida: .9, tam: .2 });
  if (!J.jatoBaixo && j.bat < 20) { J.jatoBaixo = true; efeito('bateriaBaixa'); }
  if (j.bat <= 0) { j.bat = 0; j.jato = false; efeito('bateriaVazia'); recado('Bateria vazia'); }
}
function jogador(dt) {
  if (J.j.barco != null) return navegar(dt);
  const j = J.j, k = J.estado === 'jogo' ? J.tecla : {}, [x, y, z] = j.p, em = h => J.m.get(Math.floor(x), Math.floor(y + h), Math.floor(z));
  const pe = em(.35), cab = J.m.get(...olho().map(Math.floor)), nada = !!NIVEL[pe], corda = blocos[em(.4)].sobe || blocos[em(1.2)].sobe, quente = !!(LAVA[em(.2)] || LAVA[em(1)]);
  J.subm = !!NIVEL[cab]; const voa = J.criativo && J.voa; j.agacha = !!k.KeyC && !corda && !voa; if (J.criativo) { j.fogo = 0; if (j.p[1] < -12) { j.p[1] = 90; J.voa = true; } }
  let fx = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0), fz = (k.KeyS ? 1 : 0) - (k.KeyW ? 1 : 0); const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
  j.corre = !!k.ShiftLeft && fz < 0 && !j.agacha && j.fome > 5; const vel = (quente ? 1.9 : nada ? 2.7 : j.agacha ? 1.6 : j.corre ? 6.1 : 4.3) * (1 + tal('passo') * .04) * (J.comendo || J.tiro ? .45 : 1), s = Math.sin(j.yaw), c = Math.cos(j.yaw), turbo = voa ? (k.KeyR ? 4 : 2.2) * OP.velVoo : J.criativo && j.corre ? OP.velCorre : 1, ax = (fx * c + fz * s) * vel * turbo, az = (-fx * s + fz * c) * vel * turbo, r = Math.min(1, dt * (voa ? 9 : j.chao ? 13 : nada ? 5 : 3.2));
  j.v[0] += (ax - j.v[0]) * r; j.v[2] += (az - j.v[2]) * r;
  if (j.jato && (J.criativo || nada || quente || corda)) j.jato = false;
  if (j.jato) voarJato(dt, k);
  else if (voa) { j.v[1] = (k.Space ? 10 : k.ShiftLeft || k.ShiftRight || k.KeyC ? -10 : 0) * OP.velVoo; j.pico = y; }
  else if (corda) { j.v[1] = k.Space ? 3.6 : k.KeyC ? -3.8 : Math.max(-.9, Math.min(0, j.v[1])); j.pico = y; }
  else if (nada || quente) { j.v[1] += (k.Space ? 15 : k.KeyC ? -14 : -5) * dt; j.v[1] *= 1 - 2.6 * dt; j.pico = y; if (k.Space && j.bateu) j.v[1] = 6.2; }
  else { j.v[1] = Math.max(-46, j.v[1] - 26 * dt); if (k.Space && j.chao) { j.v[1] = 8.3; j.chao = false; gastar(.05); } }
  const antes = [...j.p], cai = j.v[1]; j.bateu = false;
  const passos = Math.max(1, Math.ceil(Math.max(Math.abs(j.v[0]), Math.abs(j.v[1]), Math.abs(j.v[2])) * dt / .45));
  for (let p = 0; p < passos; p++) for (const a of [0, 2]) { const guarda = j.p[a], d = j.v[a] * dt / passos; if (eixo(j, a, d) && !(j.chao && degrau(j, a, guarda, d))) { j.v[a] = 0; j.bateu = true; } if (j.agacha && j.chao) { const t = { ...j, p: [...j.p] }; if (!eixo(t, 1, -.6)) { j.p[a] = guarda; j.v[a] = 0; } } }
  const era = j.chao; j.chao = false; let bateuY = false; for (let p = 0; p < passos && !bateuY; p++) bateuY = eixo(j, 1, j.v[1] * dt / passos); if (bateuY) { if (cai < 0) { j.chao = true; J.voa = false; if (j.jato && !k.Space) j.jato = false; } j.v[1] = 0; }
  // A energia volta com os pés no chão ou na água: cerca de 6 s para encher.
  j.pico = Math.max(j.pico, j.p[1]);
  if (j.chao) { const q = j.pico - j.p[1]; if (!era && q > .6) efeito('pouso'); if (q > 3.6 && !nada) ferir(Math.floor(q - 2.8), 'caiu de muito alto'); j.pico = j.p[1]; }
  const and = Math.hypot(j.p[0] - antes[0], j.p[2] - antes[2]); j.anda = (j.anda || 0) + and; j.ritmo = (j.ritmo || 0) + ((j.chao ? Math.min(1, and / dt / 5) : 0) - (j.ritmo || 0)) * Math.min(1, dt * 9);
  if (j.chao && j.anda - (j.ultP || 0) > 2.1) { j.ultP = j.anda; efeitoPasso(...j.p); }
  gastar(and * (j.corre ? .028 : .006));
  // Corpo: ar, calor, espinhos, fome e recuperação.
  j.inv0 = Math.max(0, (j.inv0 || 0) - dt); j.tick = (j.tick || 0) + dt;
  if (J.subm && !J.criativo) { j.ar -= dt; if (j.ar < 0) { j.ar = 1; ferir(2, 'ficou sem ar', 0, 0, true); } } else j.ar = Math.min(arMax(), j.ar + dt * 5);
  if (quente && !J.criativo) { j.fogo = 5; ferir(4, 'virou brasa na lava'); } if (nada && !quente && j.fogo > 0) { j.fogo = 0; efeito('apaga'); }
  $('#queima').hidden = !(j.fogo > 0); if (j.fogo > 0 && Math.random() < dt * 9) Som.estalo(1.3);
  if (j.fogo > 0) { j.fogo -= dt; ferir(1, 'queimou'); if (Math.random() < .4) part(j.p[0] + sorte(-.3, .3), j.p[1] + sorte(1.2), j.p[2] + sorte(-.3, .3), [3, .9, .2], { v: [0, 1.4, 0], g: 0, brilho: 1, vida: .6 }); }
  for (const [a, b] of [[.36, 0], [-.36, 0], [0, .36], [0, -.36]]) if (J.m.get(Math.floor(x + a), Math.floor(y + .5), Math.floor(z + b)) === B.espinheiro) ferir(1, 'se espetou num espinheiro');
  if (j.exa > 4) { j.exa -= 4; if (j.sac > 0) j.sac = Math.max(0, j.sac - 1); else if (J.dif) j.fome = Math.max(0, j.fome - 1); }
  if (j.envenenado > 0) { // tira um pouco de vida, mas nunca mata
    j.envenenado -= dt; if ((j.tickVeneno = (j.tickVeneno || 0) + dt) >= 1.5) { j.tickVeneno = 0; if (j.vida > 2) ferir(1, 'se envenenou', 0, 0, true); }
  }
  if (j.tick > 3.4) { j.tick = 0; if (j.vida < vidaMax() && (j.fome >= 16 || !J.dif)) { j.vida = Math.min(vidaMax(), j.vida + 1); gastar(1.6); } else if (j.fome <= 0 && j.vida > (J.dif === 2 ? 0 : 2)) ferir(1, 'passou fome', 0, 0, true); }
  if (j.p[1] < -20) ferir(99, 'caiu para fora do mundo', 0, 0, true);
}
const gastar = q => { if (!J.criativo) J.j.exa += q * (1 - tal('folego') * .08); };
const DANO_DO_LUGAR = ['caiu de muito alto', 'ficou sem ar', 'virou brasa na lava', 'queimou', 'se espetou num espinheiro', 'se envenenou', 'passou fome', 'caiu para fora do mundo'];
function ferir(d, motivo, kx = 0, kz = 0, direto = false) {
  const j = J.j; if (J.criativo || J.estado === 'morto' || j.inv0 > 0 || (J.dorme && !direto) || FOTO.ativo) return; j.inv0 = .55;
  if (!direto) { const def = j.veste.reduce((s, v) => s + Nucleo.defesaDe(v), 0); d *= 1 - Math.min(.75, def * .055); j.veste.forEach((v, i) => { if (v && --v.d <= 0) { j.veste[i] = null; efeito('armadura'); } }); }
  if (J.dif === 2) d *= 1.4; j.vida -= Math.max(.5, d); j.v[0] += kx; j.v[2] += kz; if (kx || kz) j.v[1] = Math.max(j.v[1], 4.4);
  if (!DANO_DO_LUGAR.includes(motivo)) Trilha.brigaAte = performance.now() + 9000; // a música de combate só entra quando um inimigo acerta
  R.dano = 1; efeito('dano'); if (j.vida <= 0) morrer(motivo);
}
function morrer(motivo) {
  const j = J.j; j.vida = 0; if (J.tela) fecharTela(); for (const l of [j.inv, j.veste, j.mao2]) l.forEach((s, i) => { if (s?.k === 'multi') return; if (s) soltar(s, [j.p[0], j.p[1] + .8, j.p[2]], [sorte(-3, 3), sorte(3, 6), sorte(-3, 3)]); l[i] = null; });
  j.barco = null; j.jato = false; J.pesca = null; estado('morto'); document.exitPointerLock?.(); $('#morte p').textContent = `Você ${motivo}. Seus itens ficam no local por 5 minutos, e o nível caiu pela metade.`; j.xp = 0; j.nivel = Math.floor(j.nivel / 2); j.pontos = Math.min(j.pontos, j.nivel); efeito('morte');
}
function renascer() { const j = J.j, p = j.nasce; J.lista = null; J.pronto = false; cobrirCarga(); Object.assign(j, { p: [...p], v: [0, 0, 0], vida: vidaMax(), fome: 20, sac: 6, ar: 12, fogo: 0, envenenado: 0, pico: p[1], inv0: 2 }); estado('jogo'); travar(); salvar(); }
function ganhar(n) { if (J.criativo) return; const j = J.j; j.xp += n; efeito('xp'); while (j.xp >= xpPara(j.nivel)) { j.xp -= xpPara(j.nivel); j.nivel++; j.pontos++; efeito('nivel'); recado(`Nível ${j.nivel}: você ganhou 1 ponto de talento (tecla E)`); } }

/* ---------- blocos na mão ---------- */
const mao = () => J.j.inv[J.j.sel];
// A lanterna ilumina na mão esquerda: a do espaço próprio ou, se ele estiver vazio, a escolhida na barra.
const naEsquerda = () => J.j.mao2[0] || (mao()?.k === 'lanterna' ? mao() : null);
function trocarEsquerda() {
  const j = J.j, s = mao(), e = j.mao2[0];
  if (s?.k === 'lanterna') { j.mao2[0] = s; j.inv[j.sel] = e; } else if (e) { const r = guardar(j.inv, e); j.mao2[0] = r ? { ...e, n: r } : null; } else { const i = j.inv.findIndex(x => x?.k === 'lanterna'); if (i < 0) return recado('Você não tem uma lanterna'); j.mao2[0] = j.inv[i]; j.inv[i] = null; }
  efeito('mover');
}
function usarFerr(n = 1) { const s = mao(); if (!J.criativo && s?.d) { s.d -= n; if (s.d > 0 && !s.avisou && s.d <= itens[s.k].dur * .12) { s.avisou = 1; recado(`${itens[s.k].n} está quase quebrando`); efeito('quaseQuebra'); } if (s.d <= 0) { J.j.inv[J.j.sel] = null; efeito('quebrou'); recado(`${itens[s.k].n} quebrou`); } } }
// O que a mão faz neste bloco: a multiferramenta troca de módulo sozinha.
function emUso(id) { const s = mao(); return !s ? null : s.k === 'multi' ? Nucleo.ferramenta(J.j.mod, J.j.fixo || blocos[id]?.ferr || 'pic') : itens[s.k]; }
// A multiferramenta evolui só pelos módulos: talentos valem para a mão e as ferramentas comuns.
const bonus = (k, passo) => mao()?.k === 'multi' ? 0 : tal(k) * passo;
function tempoDe(id) { const b = blocos[id], it = emUso(id), certo = b.ferr && it?.ferr === b.ferr; return b.dureza * (certo ? 1 / it.vel : b.nivel ? 2.4 : b.ferr ? 1.5 : 1) / (1 + bonus('minerar', .15)) * (J.subm ? 2.5 : 1) * .8; }
const colhe = id => { const b = blocos[id], it = emUso(id); return !b.nivel || (it?.ferr === b.ferr && it.nivel >= b.nivel); };
function quebrar(x, y, z, natural = false) {
  if (J.bau?.celulas.some(c => c[0] === x && c[1] === y && c[2] === z)) fimDoBau();
  const id = J.m.get(x, y, z), b = blocos[id], c = [x + .5, y + .4, z + .5]; if (!id) return; const pode = natural || colhe(id);
  if (!natural && !J.criativo && derrubar(x, y, z, id)) return;
  // Árvore do Véu que chega aqui (construtor ou quebra sem jogador) sai inteira.
  if (b.tronco) {
    const celulas = arvoreDoVeu(x, y, z);
    if (celulas) {
      for (const c of celulas) { por(...c, 0); J.cresce.delete(chaveDe(...c)); } Som.bloco(id, true); estilhaco(x, y, z, id, 14);
      if (pode && !J.criativo) { soltar(novo(b.drop, celulas.length), [x + .5, y + .4, z + .5]); presentes(b.tronco, [x + .5, y + .6, z + .5]); }
      return;
    }
  }
  const par = parDe(x, y, z, id);
  por(x, y, z, b.submersa ? B.agua : 0); if (par) por(...par, 0); Som.bloco(id, true); estilhaco(x, y, z, id, 14);
  if (b.k.startsWith('catre') && J.j.cama && [[x, y, z], par].some(p => p && String(p) === String(J.j.cama))) J.j.cama = null;
  if (!pode || J.criativo) return; const d = []; if (b.drop) d.push([b.drop, b.k === 'arbusto' ? 2 + sorte(2) | 0 : 1]);
  if ((b.k === 'capim' || b.mato) && Math.random() < .28) d.push(['semente', 1]); if (b.folha) { if (Math.random() < .1) d.push(['graveto', 1]); if (Math.random() < .05) d.push(['bagas', 1]); }
  if (b.cultura) d.push(...colher(x, y, z, id)); if (b.folha && Math.random() < .025) d.push(['muda_fruta', 1]);
  if ((b.k === 'capim' || b.mato)) { const ouro = J.m.get(x, y - 1, z) === B.relva_ouro, r = Math.random(); if (ouro && r < .09) d.push(['semente_algodao', 1]); else if (!ouro && r < .03) d.push(['semente_abobora', 1]); else if (r < .045) d.push(['cenoura', 1]); }
  if (b.k === 'cascalho' && Math.random() < .25) d.push(['lasca', 2]);
  if (b.xp && !natural) { ganhar(b.xp); if (Math.random() < tal('sorte') * .08) d[0][1]++; }
  for (const [k, n] of d) soltar(novo(k, n), c); J.cresce.delete(x + ',' + y + ',' + z);
}
/* ---------- peças de dois blocos ---------- */
// A outra metade de uma porta ou cama, se ainda estiver lá.
function parDe(x, y, z, id) {
  const b = blocos[id];
  if (b.porta) { const Y = y + (b.porta.cima ? -1 : 1), o = blocos[J.m.get(x, Y, z)]; return o.porta && o.porta.eixo === b.porta.eixo && !o.porta.cima !== !b.porta.cima ? [x, Y, z] : null; }
  const tipo = b.cama ? 'cama' : b.bauG ? 'bauG' : null;
  if (tipo) { const q = b[tipo], [dx, dz] = CAMA[q.d], s = q.cabeca ? -1 : 1, p = [x + dx * s, y, z + dz * s], o = blocos[J.m.get(...p)][tipo]; return o && o.d === q.d && o.cabeca !== q.cabeca ? p : null; }
  return null;
}
// Abre ou fecha a coluna inteira da porta.
function abrirPorta(x, y, z) {
  const eixoP = blocos[J.m.get(x, y, z)].porta.eixo, outro = eixoP === 'x' ? 'z' : 'x', mesma = Y => blocos[J.m.get(x, Y, z)].porta?.eixo === eixoP;
  while (mesma(y - 1)) y--;
  for (; mesma(y); y++) por(x, y, z, B['porta_' + outro + (blocos[J.m.get(x, y, z)].porta.cima ? '_cima' : '')]);
}

/* ---------- derrubada de árvores ---------- */
const FOLHAS_DE = { [B.tronco_mar]: B.folha_mar, [B.tronco_rubro]: B.folha_rubra, [B.tronco_gelo]: B.folha_gelo };
// Só conta o que a geração criou: tronco posto pelo jogador está em J.ed, e construção não desaba.
const posto = (x, y, z) => J.ed.get(chave(x >> 4, z >> 4))?.has(x & 15 | (z & 15) << 4 | y << 8);
const madeiraDe = v => blocos[v].casca ? B[blocos[v].casca] : v;
function acharArvore(x0, y0, z0, id) {
  id = madeiraDe(id); const folha = FOLHAS_DE[id]; if (folha === undefined || posto(x0, y0, z0)) return null;
  const troncos = [[x0, y0, z0]], visto = new Set([x0 + ',' + y0 + ',' + z0]); let temFolha = false;
  for (let q = 0; q < troncos.length && troncos.length < 48; q++) {
    const [x, y, z] = troncos[q];
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      const X = x + dx, Y = y + dy, Z = z + dz, k = X + ',' + Y + ',' + Z, v = J.m.get(X, Y, Z);
      if (v === folha) temFolha = true;
      if (madeiraDe(v) !== id || visto.has(k) || Math.abs(X - x0) > 1 || Math.abs(Z - z0) > 1 || posto(X, Y, Z)) continue;
      visto.add(k); troncos.push([X, Y, Z]);
    }
  }
  if (!temFolha) return null;
  // Copa: folhas ligadas ao tronco e mais perto dele do que de outra árvore do mesmo tipo.
  const topo = Math.max(...troncos.map(t => t[1])), outros = [];
  for (let dx = -7; dx <= 7; dx++) for (let dz = -7; dz <= 7; dz++) for (let y = topo - 4; y <= topo + 1; y++) if (madeiraDe(J.m.get(x0 + dx, y, z0 + dz)) === id && !visto.has((x0 + dx) + ',' + y + ',' + (z0 + dz))) { outros.push([x0 + dx, z0 + dz]); break; }
  const folhas = [], fila = troncos.map(t => [...t, 0]);
  for (let q = 0; q < fila.length && folhas.length < 420; q++) {
    const [x, y, z, n] = fila[q]; if (n >= 6) continue;
    for (const d of Nucleo.DIR) {
      const X = x + d[0], Y = y + d[1], Z = z + d[2], k = X + ',' + Y + ',' + Z; if (visto.has(k) || J.m.get(X, Y, Z) !== folha) continue;
      visto.add(k); const meu = Math.hypot(X - x0, Z - z0); if (meu > 6 || outros.some(([a, c]) => Math.hypot(X - a, Z - c) < meu)) continue;
      folhas.push([X, Y, Z]); fila.push([X, Y, Z, n + 1]);
    }
  }
  return { troncos, folhas };
}
// Refaz na hora as malhas tocadas, uma vez só, em vez de uma vez por bloco removido.
function remalhar(chaves) {
  const m = J.m; for (const s of chaves) { const c = m.c.get(s); if (!c?.g || !vizinhos(m, c.cx, c.cz)) continue; const p = m.recorte(c); instalar(c, Nucleo.malhar(p, R.q.mato), p.maxY); c.sujo = false; if (c.pend) c.pular = true; }
}
/* ---------- fogueiras marcadas ---------- */
const CORES = ['#ff8a3d', '#ff6f6a', '#ffd84d', '#7ff0cf', '#6fb8ff', '#c79bff'];
// Ícones em uma grade de 24: chama, casa, mina e estrela.
const ICONES = ['M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 1.5-5 3-6 0 2 1 3 2 3 1.5-3 0-7 2-10z', 'M2 12 12 3l10 9h-3v9h-5v-6h-4v6H5v-9z', 'M4 8C9 2 17 3 21 9c-3-2-6-3-8-2l8 13-3 2L11 8c-2 0-5 0-7 0z', 'm12 2 3 7 7 .6-5.3 4.7L18.4 22 12 18l-6.4 4 1.7-7.700L2 9.6 9 9z'];
const svgIcone = i => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[i] || (typeof i === 'string' ? i : ICONES[0])}" fill="currentColor"/></svg>`;
function marcaDe(p) {
  const l = J.j.fogueiras; let f = l.find(f => f.p.join() === p.join());
  if (!f) { let n = 1; while (l.some(f => f.nome === 'Fogueira ' + n)) n++; l.push(f = { p, nome: 'Fogueira ' + n, cor: (n - 1) % CORES.length, icone: 0 }); }
  return f;
}
function faiscas(x, y, z, n) { for (let i = 0; i < n; i++) part(x + sorte(.3, .7), y + sorte(.3, .7), z + sorte(.3, .7), pega([[2.4, .9, .15], [2.6, 1.6, .3]]), { v: [sorte(-.8, .8), sorte(1.2, 3), sorte(-.8, .8)], vida: sorte(.4, 1), tam: sorte(.03, .06), g: 3, brilho: 1.2 }); }
function desenharFogos(t) {
  for (const f of J.j?.fogueiras || []) {
    const [x, y, z] = f.p; if (Math.hypot(x - R.cam.position.x, z - R.cam.position.z) > 48 || J.m.get(x, y, z) !== B.fogueira) continue;
    const forte = J.cont.get(f.p.join())?.fogo > 0 ? 1.35 : 1;
    for (const [i, [a, b, alt, larg, cor]] of [[0, 0, .52, .22, [.62, .03, 0]], [-.12, .07, .34, .16, [.82, .09, 0]], [.13, -.05, .4, .15, [.72, .06, 0]], [.03, .14, .26, .13, [.95, .2, 0]], [0, -.02, .3, .11, [1.2, .48, .02]]].entries()) {
      const s = Math.sin(t * (9 + i * 2.3) + x * 3 + i * 1.7), h = alt * forte * (1 + s * .22);
      monta(mA, x + .5 + a + s * .02, y + .22 + h / 2, z + .5 + b, s * .12, t * .7 + i, Math.cos(t * 7 + i) * .14, larg * (1 - s * .1), h, larg * (1 - s * .1)); R.peca(mA, cor, [15, 0, 0], { redondo: .7, brilho: .28 });
    }
  }
}
// Fagulhas e estalos das fogueiras próximas.
function fogos(dt) {
  for (const f of J.j.fogueiras) {
    const [x, y, z] = f.p, d = Math.hypot(x + .5 - J.j.p[0], y - J.j.p[1], z + .5 - J.j.p[2]); if (d > 24 || J.m.get(x, y, z) !== B.fogueira) continue;
    if (Math.random() < dt * 4) faiscas(x, y, z, 1);
    if (d < 9 && Math.random() < dt * 6) Som.estalo(1 - d / 9);
  }
}

/* ---------- baú abrindo ---------- */
const idAberto = id => blocos[id].bauG ? B[blocos[id].k.replace('bau_g', 'bau_gab')] : B[blocos[id].k + '_ab'];
// Troca só o desenho do bloco, sem registrar edição no mundo.
function trocarVisual(celulas, ids) { celulas.forEach((c, i) => J.m.mudar(...c, ids[i])); const s = new Set(J.m.sujos); J.m.sujos.clear(); remalhar(s); }
function abrirBau(celulas, chaveBau) {
  fimDoBau();
  const j = J.j, ids = celulas.map(c => J.m.get(...c)), c = [0, 1, 2].map(a => celulas.reduce((s, p) => s + p[a], 0) / celulas.length + (a === 1 ? 0 : .5));
  const dx = j.p[0] - c[0], dz = j.p[2] - c[2], emX = celulas.length > 1 ? celulas[0][2] === celulas[1][2] : Math.abs(dz) >= Math.abs(dx);
  const frente = emX ? [0, Math.sign(dz) || 1] : [Math.sign(dx) || 1, 0];
  J.bau = { celulas, ids, k: chaveBau, t: 0, alvo: 1, c, yaw: giroDe(ids[0]) ?? Math.atan2(...frente), larg: celulas.length > 1 ? 1.88 : .88 };
  trocarVisual(celulas, ids.map(idAberto)); Som.bau(); J.golpe = 1;
}
function fimDoBau() { const b = J.bau; if (!b) return; J.bau = null; trocarVisual(b.celulas, b.ids); }
function animarBau(dt) {
  const b = J.bau; if (!b) return;
  if (J.estado === 'morto') return fimDoBau();
  b.t = trava(b.t + dt * (b.alvo ? 3.2 : -4), 0, 1);
  if (b.alvo && b.t >= .95 && !b.abriu) { b.abriu = true; if (J.estado === 'jogo') abrirTela('bau', b.k); else b.alvo = 0; }
  if (!b.alvo && b.t <= 0) { fimDoBau(); Som.bauFecha(); }
}
function desenharBau() {
  const b = J.bau; if (!b) return; if (blocos[b.ids[0]].vira) return desenharTampa(b); const { larg: w, c, t } = b, d = .88, h = .34, ang = t * t * (3 - 2 * t) * 1.85, luz = luzEm([c[0], c[1] + 1.2, c[2]]);
  monta(mA, c[0], c[1] + 9 / 16, c[2], 0, b.yaw, 0, 1, 1, 1);
  const dobradica = mA.clone().multiply(monta(mB, 0, 0, -d / 2, -ang, 0, 0, 1, 1, 1));
  const peca = (m, x, y, z, sx, sy, sz, cor, o) => { monta(mC, x, y, z, 0, 0, 0, sx, sy, sz); mC.premultiply(m); R.peca(mC, cor, luz, o); };
  peca(dobradica, 0, h / 2, d / 2, w, h, d, [1, 1, 1], { lado: Nucleo.T.bau_lado, topo: Nucleo.T.bau_topo, redondo: .03 });
  peca(dobradica, 0, .07, d + .02, .14, .17, .05, COR_MAT.cobre, { brilho: .15 });
  peca(mA, 0, .015, 0, w - .14, .03, d - .14, [.75, .45, .12], { brilho: t * .12, redondo: .2 });
}
// Árvore do Véu: da célula mirada até a base, e todos os caules acima dela.
function arvoreDoVeu(x, y, z) {
  const t = blocos[J.m.get(x, y, z)].tronco; let base = y;
  while (base > 1 && blocos[J.m.get(x, base, z)].oca && blocos[J.m.get(x, base - 1, z)].tronco === t) base--;
  if (blocos[J.m.get(x, base, z)].arvore !== t) return null;
  const celulas = [[x, base, z]]; while (blocos[J.m.get(x, base + celulas.length, z)].oca && blocos[J.m.get(x, base + celulas.length, z)].tronco === t) celulas.push([x, base + celulas.length, z]);
  return celulas;
}
// O que a árvore solta além da madeira: muda para replantar, gravetos e, na lumeira, a muda da macieira.
const presentesDe = tipo => {
  if (tipo === 'lume') return Math.random() < .5 ? [['geleia_lume', 1]] : []; // o Lume-gigante não tem muda
  const l = [['muda_' + tipo, Math.random() < .25 ? 2 : 1]], d = (chance, k, n = 1) => { if (Math.random() < chance) l.push([k, n]); }; d(.8, 'graveto', 1 + (Math.random() * 2 | 0));
  if (tipo === 'lumeira') { d(.35, 'muda_fruta'); d(.5, 'tronco_mar_musgo'); }
  if (tipo === 'chorao') { d(.4, 'bagas'); d(.5, 'tronco_rubro_musgo'); }
  return l;
};
const presentes = (tipo, p) => { for (const [k, n] of presentesDe(tipo)) soltar(novo(k, n), p); };
// Tira a árvore inteira e faz a cena da queda para longe de quem corta. Com madeira 0 é só a cena: nada cai no chão.
function tombarDoVeu(celulas, de, madeira) {
  const [bx, by, bz] = celulas[0], id = J.m.get(bx, by, bz), tipo = blocos[id].arvore, luz = luzEm([bx + .5, by + 2.5, bz + .5]), chaves = new Set();
  for (const [X, Y, Z] of celulas) { por(X, Y, Z, 0, false); J.cresce.delete(chaveDe(X, Y, Z)); for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) chaves.add(chave(X + u >> 4, Z + v >> 4)); }
  remalhar(chaves);
  const dx = bx + .5 - de[0], dz = bz + .5 - de[2], dir = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dz) || 1];
  const malha = R.malha(Nucleo.malharArvore(tipo, bx, bz, luz[0] * 17, luz[1] * 17, luz[2] * 17), 0, 0, 24, 'pla');
  malha.position.set(bx + .5, by, bz + .5); malha.matrixAutoUpdate = true; malha.frustumCulled = false;
  J.quedas.push({ o: [bx + .5, by, bz + .5], dir, pecas: celulas.map((c, i) => [0, i, 0, id]), t: 0, madeira, tronco: B[blocos[id].drop], folhas: 0, malha, tipo });
}
function derrubarDoVeu(x, y, z) {
  const celulas = arvoreDoVeu(x, y, z); if (!celulas) return false;
  const id = J.m.get(...celulas[0]); tombarDoVeu(celulas, J.j.p, celulas.length);
  for (let i = 1; i < celulas.length && emUso(id)?.ferr === 'mac'; i++) usarFerr();
  Som.bloco(id, true); efeito('estala'); return true;
}
function derrubar(x, y, z, id) {
  if (blocos[id].tronco) return derrubarDoVeu(x, y, z);
  const a = acharArvore(x, y, z, id); if (!a) return false;
  const base = Math.min(...a.troncos.map(t => t[1])), chaves = new Set(), pecas = [];
  for (const [X, Y, Z] of [...a.troncos, ...a.folhas]) {
    pecas.push([X - x, Y - base, Z - z, J.m.get(X, Y, Z)]); por(X, Y, Z, 0, false);
    for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) chaves.add(chave(X + u >> 4, Z + v >> 4));
  }
  remalhar(chaves);
  // Cai para longe do jogador, num dos quatro lados.
  const dx = x + .5 - J.j.p[0], dz = z + .5 - J.j.p[2], dir = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dz) || 1];
  J.quedas.push({ o: [x + .5, base, z + .5], dir, pecas, t: 0, madeira: a.troncos.length, tronco: madeiraDe(id), folhas: a.folhas.length });
  for (let i = 1; i < a.troncos.length && emUso(id)?.ferr === 'mac'; i++) usarFerr();
  Som.bloco(id, true); efeito('estala'); return true;
}
const DURA_QUEDA = 1.25;
const anguloQueda = q => Math.PI / 2 * Math.min(1, (q.t / DURA_QUEDA) ** 2.4);
// Posição de um ponto da árvore depois de tombar em torno da base.
function tombado(q, x, y, z) {
  const a = anguloQueda(q), c = Math.cos(a), s = Math.sin(a), [dx, dz] = q.dir, frente = x * dx + z * dz, lado = x * -dz + z * dx, cima = y + .5;
  const f = frente * c + cima * s, h = cima * c - frente * s;
  return [q.o[0] + dx * f - dz * lado, q.o[1] + h, q.o[2] + dz * f + dx * lado];
}
// Onde as madeiras caem: em pilhas ao longo do tronco deitado, sempre em espaço livre.
function madeiraNoChao(q) {
  const l = [], alto = Math.max(...q.pecas.map(p => p[1])), k = blocos[q.tronco].drop;
  for (let n = q.madeira, i = 0; n > 0; i++) {
    const q2 = Math.min(3, n); n -= q2; const d = Math.min(alto, 1 + i * 2), p = [q.o[0] + q.dir[0] * d, q.o[1] + .4, q.o[2] + q.dir[1] * d];
    for (let s = 0; s < 8 && SOLIDO[J.m.get(...p.map(Math.floor))]; s++) p[1]++;
    l.push({ s: novo(k, q2), p, v: [0, 2, 0], l: .13, h: .26, id: 0 });
  }
  return l;
}
function quedas(dt) {
  J.quedas = J.quedas.filter(q => {
    q.t += dt; if (q.t < DURA_QUEDA) return true;
    J.solto.push(...madeiraNoChao(q)); while (J.solto.length > 160) J.solto.shift();
    if (q.malha) { R.soltar(q.malha); if (q.madeira) presentes(q.tipo, tombado(q, 0, q.madeira, 0)); }
    for (let i = 0; i < q.folhas; i++) { if (Math.random() < .03) soltar(novo('graveto'), tombado(q, ...q.pecas[q.madeira + i])); if (Math.random() < .015) soltar(novo('bagas'), tombado(q, ...q.pecas[q.madeira + i])); }
    for (let i = 0; i < q.pecas.length; i += 3) { const [x, y, z, id] = q.pecas[i]; const p = tombado(q, x, y, z), c = corMedia[blocos[id].tex[1]]; for (let k = 0; k < 2; k++) part(p[0], p[1], p[2], c, { v: [sorte(-2, 2), sorte(1, 4), sorte(-2, 2)], vida: sorte(.5, 1.1), tam: sorte(.08, .16) }); }
    efeito('baque'); return false;
  });
}
function desenharQuedas() {
  for (const q of J.quedas) {
    const a = anguloQueda(q), [dx, dz] = q.dir, rx = dz * a, rz = -dx * a, luz = luzEm([q.o[0] - q.dir[0], q.o[1] + 3, q.o[2] - q.dir[1]]);
    if (q.malha) { q.malha.rotation.set(rx, 0, rz); continue; }
    for (const [x, y, z, id] of q.pecas) { const [topo, lado] = blocos[id].tex; monta(mA, ...tombado(q, x, y, z), rx, 0, rz, 1, 1, 1); R.peca(mA, [1, 1, 1], luz, { lado, topo, redondo: 0 }); }
  }
}

// Por que o bloco na mira não vai soltar nada ('' quando solta).
function faltaPara(id) {
  const n = blocos[id]?.nivel; if (!n || J.criativo || colhe(id)) return '';
  if (mao()?.k === 'multi') return J.j.mod.pic < n ? `Precisa da Broca Mk ${Nucleo.MK[n]}` : 'Troque para a Broca (Tab)';
  return `Precisa de picareta${n > 1 ? ` de ${['pedra', 'cuprel', 'ferrite'][n - 2]} ou melhor` : ''}`;
}
function mostrarRecarga() {
  const e = $('#recarga'), v = J.recarga > 0 && J.recargaTot && !J.criativo ? 1 - J.recarga / J.recargaTot : 0; e.hidden = !v; if (v) e.style.setProperty('--p', (v * 100).toFixed(1) + '%');
}
function mostrarFalta() {
  const t = J.alvo && !J.alvoMob && !noLaser() ? faltaPara(J.alvo.id) : '', e = $('#mira');
  if (e.dataset.falta !== t) { e.dataset.falta = t; e.classList.toggle('falta', !!t); }
}
// O que cada nível da broca colhe, com o que já está liberado marcado.
const VEIOS = [['carvite e cuprel', 1], ['ferrite', 2], ['prisma e basalto', 3], ['adamante', 4]];
const escadaBroca = n => `<span class="libera">${VEIOS.map(([nome, m]) => `<span class="${n >= m ? 'tem' : 'sem'}">${n >= m ? '✓' : '✕'} ${nome}${n >= m ? '' : ` · Mk ${Nucleo.MK[m]}`}</span>`).join('')}</span>`;
const GANHO = { pic: 'Cada nível também quebra mais rápido', mac: 'Corta madeira mais rápido', pa: 'Cava terra e areia mais rápido', esp: 'Mais dano em combate', enx: 'Mais dano e trabalho no canteiro', las: 'Mais tiros, mais dano e menos tempo travado' };

// O módulo acompanha o que está na mira: criatura pede lâmina, bloco pede a ferramenta dele.
function escolherModulo() {
  if (mao()?.k !== 'multi' || performance.now() < J.modoAte) return;
  J.modo = J.j.fixo ? J.j.fixo : J.alvoMob ? (J.alvoMob.t === 'cascudo' ? 'pic' : 'esp') : (J.alvo && blocos[J.alvo.id].ferr) || (J.modo === 'enx' ? 'pic' : J.modo || 'pic');
}
function minerar(dt) {
  escolherModulo(); if (noLaser()) { J.minera = null; return; }
  const a = J.alvo; J.relQuebra = J.rato[0] ? (J.relQuebra || 0) - dt : 0; if (!J.rato[0] || !a || J.alvoMob || J.pesca?.jogo) { J.minera = null; return; } if (blocos[a.id].dureza === Infinity) return;
  if (J.criativo) { if (J.relQuebra <= 0) { J.relQuebra = .22; J.golpe = 1; quebrar(a.x, a.y, a.z); } return; }
  const k = a.x + ',' + a.y + ',' + a.z, m = J.minera?.k === k ? J.minera : (J.minera = { k, p: 0, s: 0 }); m.p += dt / tempoDe(a.id); m.s -= dt;
  if (J.golpe <= 0) J.golpe = 1; if (m.s <= 0) { m.s = .24; Som.bloco(a.id, false); estilhaco(a.x, a.y, a.z, a.id, 2, a.n); }
  if (m.p >= 1) { quebrar(a.x, a.y, a.z); usarFerr(itens[mao()?.k]?.ferr === 'esp' ? 2 : 1); gastar(.02); J.minera = null; }
}
// Cada arma tem peso: tempo de recuperação, quanto demora armando o braço (antes) e os golpes que alterna.
const PESO = {
  mao: { rec: .5, antes: .2, golpes: ['soco', 'gancho'] },
  esp: { rec: .7, antes: .28, golpes: ['lado', 'reves', 'estoca'] },
  pic: { rec: .9, antes: .38, golpes: ['cima', 'reves'] },
  pa: { rec: .9, antes: .36, golpes: ['estoca', 'lado'] },
  enx: { rec: .9, antes: .38, golpes: ['cima', 'lado'] },
  mac: { rec: 1.1, antes: .45, golpes: ['cima', 'lado'] },
};
function armaDe(m) {
  return mao()?.k === 'multi' ? Nucleo.ferramenta(J.j.mod, J.j.fixo && J.j.fixo !== 'las' ? J.j.fixo : m?.t === 'cascudo' ? 'pic' : 'esp') : mao() && itens[mao().k];
}
// Um golpe por recuperação, com alvo ou no ar. O dano só sai quando a arma chega, no fim da descida.
function atacar() {
  if (J.recarga > 0) return; const m = J.alvoMob, it = armaDe(m), p = PESO[it?.ferr] || PESO.mao;
  J.recarga = J.recargaTot = J.criativo ? .3 : p.rec * (1 - bonus('forca', .06));
  J.combo = performance.now() - (J.golpeu || 0) < 1600 ? (J.combo ?? -1) + 1 : 0; J.golpeu = performance.now();
  const caindo = !J.j.chao && J.j.v[1] < -1, tipo = caindo && it?.ferr ? 'cima' : p.golpes[J.combo % p.golpes.length];
  J.atq = { p: 0, dur: J.recarga * .9, antes: p.antes, fim: p.antes + .2, tipo, m, it, caindo, ferr: it?.ferr, parado: 0, soou: false, acertou: false };
  J.golpe = J.golpeAnt = 1; // o som sai na descida, não no preparo
}
function acertar(a) {
  const { m, it, caindo } = a; if (!m || !J.mobs.includes(m) || m.vida <= 0) return;
  const o = olho(); if (Math.hypot(m.p[0] - o[0], m.p[1] + m.h / 2 - o[1], m.p[2] - o[2]) > 4.4 + m.l) return; // saiu do alcance enquanto o braço armava
  let d = J.criativo ? 999 : (it?.ferr ? it.dano : 1) * (1 + bonus('forca', .06)); if (caindo) d *= 1.4; if (m.t === 'cascudo') d *= it?.ferr === 'pic' ? 2.4 : .6;
  const f = frente(), forca = it?.ferr === 'mac' ? 9 : 6; ferirMob(m, d, f[0] * forca, f[2] * forca); usarFerr(it?.ferr === 'esp' ? 1 : 2); gastar(.1);
  a.parado = a.antes * .18; // a arma trava um instante no impacto: quanto mais pesada, mais tempo
}
function andarGolpe(dt) {
  const a = J.atq; if (!a) return; if (J.minera) { J.atq = null; return; }
  if (a.parado > 0) { a.parado -= dt; return; }
  a.p += dt / a.dur;
  if (!a.soou && a.p >= a.antes) { a.soou = true; Som.golpe(a.ferr); }
  if (!a.acertou && a.p >= a.fim) { a.acertou = true; acertar(a); }
  if (a.p >= 1) J.atq = null; else J.golpe = Math.max(J.golpe, .02);
}
function usar() {
  const j = J.j, a = J.alvo, s = mao(), it = s && itens[s.k]; if (J.usou > 0 || J.bau?.alvo) return; J.usou = .24;
  if (usarVida() || emFrentes('usar', a, s)) return;
  if (a && !j.agacha) {
    const k = a.x + ',' + a.y + ',' + a.z, b = blocos[a.id].vira?.k || blocos[a.id].k;
    if (b === 'fabricador') { Som.bancada(); faiscas(a.x, a.y, a.z, 8); return abrirTela('fab', k); }
    if (blocos[a.id].gerador) { j.usouGerador = true; geradorEm(k); Som.forja(); return abrirTela('ger', k); }
    if (b === 'bancada') { Som.bancada(); estilhaco(a.x, a.y + .6, a.z, B.tabua, 7); return abrirTela('bancada'); }
    if (b === 'fogueira') { if (!J.cont.has(k)) J.cont.set(k, { t: 'forno', fogueira: true, slots: [null, null, null], fogo: 0, total: 0, prog: 0, xp: 0 }); marcaDe([a.x, a.y, a.z]); Som.forja(); faiscas(a.x, a.y, a.z, 12); return abrirTela('forno', k); }
    if (ehProcessador(b)) { if (!J.cont.has(k)) J.cont.set(k, b.startsWith('refinador') ? { t: 'forno', mk2: true, slots: [null, null, null, null, null], fogo: 0, total: 0, prog: 0, prog2: 0, xp: 0 } : { t: 'forno', slots: [null, null, null], fogo: 0, total: 0, prog: 0, xp: 0 }); Som.forja(); faiscas(a.x, a.y, a.z, 8); return abrirTela('forno', k); }
    if (blocos[a.id].bauG) {
      const { d, cabeca } = blocos[a.id].bauG, x = a.x - (cabeca ? CAMA[d][0] : 0), z = a.z - (cabeca ? CAMA[d][1] : 0), kg = x + ',' + a.y + ',' + z;
      if (!J.cont.has(kg)) J.cont.set(kg, { t: 'bau', slots: Array(48).fill(null) }); const par = parDe(a.x, a.y, a.z, a.id); return abrirBau(par ? [[a.x, a.y, a.z], par] : [[a.x, a.y, a.z]], kg);
    }
    if (b === 'bau') { if (!J.cont.has(k)) J.cont.set(k, { t: 'bau', slots: Nucleo.saque(J.seed, a.x, a.y, a.z) }); return abrirBau([[a.x, a.y, a.z]], k); }
    if (b.startsWith('porta')) { abrirPorta(a.x, a.y, a.z); efeito('porta'); J.golpe = 1; return; }
    if (b.startsWith('catre')) return dormir(a);
    if (b === 'arbusto') { por(a.x, a.y, a.z, B.arbusto_vazio); J.cresce.set(k, 200); soltar(novo('bagas', 2), [a.x + .5, a.y + .6, a.z + .5]); efeito('colher'); return; }
    if ((it?.ferr === 'enx' || (s?.k === 'multi' && (!j.fixo || j.fixo === 'enx'))) && ['relva', 'relva_ouro', 'terra', 'relva_neve', 'barro'].includes(b) && !J.m.get(a.x, a.y + 1, a.z)) { por(a.x, a.y, a.z, B.arada); J.solo.set(chaveDe(a.x, a.y, a.z), 0); usarFerr(); J.modo = 'enx'; J.modoAte = performance.now() + 700; Som.bloco(B.terra, true); J.golpe = 1; return; }
  }
  if (s?.k === 'celula') return usarCelula(s);
  if (usarFazenda()) return;
  if (it?.carga) {
    if (preso('las')) return recado('A carga tóxica é para o laser, liberado no segundo reparo do fabricador');
    j.toxico = (j.toxico || 0) + it.carga; gastarMao(); efeito('veneno'); J.mudou = true; return recado(`Laser carregado: ${j.toxico} tiros tóxicos`);
  }
  if (it?.tinge) return tingir(it);
  if (it?.come && (j.fome < 20 || it.cura)) { J.comendo = { k: s.k, t: 0 }; return; }
  if (it?.tiro) { if (J.tiro) return; if (!J.criativo && !contar(j.inv, 'lasca')) return recado('O estilingue usa lascas'); J.tiro = { t: 0, cheio: false }; efeito('estica'); return; }
  if (it?.veste !== undefined) { const v = j.veste[it.veste]; j.veste[it.veste] = s; j.inv[j.sel] = v; efeito('mover'); return; }
  // Vagonete apontado para um trilho toma o lugar dele (o desenho já traz o trilho por baixo); o trilho volta para a mochila.
  if (s?.k === 'vagonete' && a && /^trilho_/.test(blocos[a.id].k)) { if (por(a.x, a.y, a.z, B.vagonete)) { if (!J.criativo) soltar(novo('trilho', 1), [a.x + .5, a.y + 1.1, a.z + .5]); gastarMao(); efeito('colocar'); J.golpe = 1; } return; }
  if (it?.bloco && a) {
    const troca = blocos[a.id].troca, x = a.x + (troca ? 0 : a.n[0]), y = a.y + (troca ? 0 : a.n[1]), z = a.z + (troca ? 0 : a.n[2]), la = J.m.get(x, y, z); let id = it.bloco;
    if (la && TIPOS[la] !== 3 && !blocos[la].troca) return; if (TIPOS[id] === 2 && id !== B.corda && !SOLIDO[J.m.get(x, y - 1, z)]) return;
    const celulas = [[x, y, z, id]];
    if (s.k === 'porta') { const e = Math.abs(Math.sin(j.yaw)) > .7 ? 'z' : 'x'; celulas[0][3] = id = B['porta_' + e]; celulas.push([x, y + 1, z, B['porta_' + e + '_cima']]); }
    if (s.k === 'catre') { const f = frente(), d = Math.abs(f[0]) > Math.abs(f[2]) ? (f[0] > 0 ? 0 : 1) : f[2] > 0 ? 2 : 3; celulas[0][3] = id = B['catre_p' + d]; celulas.push([x + CAMA[d][0], y, z + CAMA[d][1], B['catre_c' + d]]); }
    if (s.k === 'placa_vidro') celulas[0][3] = id = Math.abs(Math.sin(j.yaw)) > .7 ? B.placa_z : B.placa_x;
    if (s.k === 'bau_grande') {
      // Estende para a direita de quem coloca; sem espaço, para a esquerda.
      const rx = Math.cos(j.yaw), rz = -Math.sin(j.yaw); let d = Math.abs(rx) > Math.abs(rz) ? (rx > 0 ? 0 : 1) : rz > 0 ? 2 : 3;
      const livre = q => { const o = J.m.get(x + CAMA[q][0], y, z + CAMA[q][1]); return !o || TIPOS[o] === 3 || blocos[o].troca; };
      if (!livre(d)) d ^= 1;
      celulas[0][3] = id = B['bau_gp' + d]; celulas.push([x + CAMA[d][0], y, z + CAMA[d][1], B['bau_gc' + d]]);
    }
    if (blocos[id].vira) celulas[0][3] = id = B[Objetos.nome(s.k, dirFrente() ^ 1)]; // a frente olha para quem coloca
    if (s.k.startsWith('escada_')) celulas[0][3] = id = B[s.k + dirFrente()];
    if (s.k === 'letreiro') celulas[0][3] = id = Math.abs(Math.sin(j.yaw)) > .7 ? B.letreiro_x : B.letreiro_z;
    if (s.k === 'trilho') celulas[0][3] = id = Math.abs(Math.sin(j.yaw)) > .7 ? B.trilho_x : B.trilho_z;
    // Lanterna apontada para uma parede vira tocha de parede.
    if (s.k === 'lanterna' && (a.n[0] || a.n[2]) && Nucleo.OP[a.id]) celulas[0][3] = id = B['tocha_w' + CAMA.findIndex(([dx, dz]) => dx === -a.n[0] && dz === -a.n[2])];
    for (const [X, Y, Z] of celulas) {
      const o = J.m.get(X, Y, Z); if (Y >= Nucleo.H - 1 || (o && TIPOS[o] !== 3 && !blocos[o].troca)) return recado('Não há espaço para isso aqui');
      if (SOLIDO[id]) for (const e of [j, ...J.mobs]) if (e.p[0] + e.l > X && e.p[0] - e.l < X + 1 && e.p[1] + e.h > Y && e.p[1] < Y + 1 && e.p[2] + e.l > Z && e.p[2] - e.l < Z + 1) return;
    }
    if (por(x, y, z, id)) { if (id === B.muda_fruta || blocos[id].muda) J.cresce.set(chaveDe(x, y, z), 240); for (const c of celulas.slice(1)) por(...c); gastarMao(); efeito('colocar'); J.golpe = 1; if (ehBau(id)) J.cont.set(x + ',' + y + ',' + z, { t: 'bau', slots: Array(24).fill(null) }); if (s.k === 'catre') j.cama = [x, y, z]; if (s.k === 'fogueira') { marcaDe([x, y, z]); Som.forja(); recado('Fogueira marcada na bússola. Use-a para dar um nome.'); } if (s.k === 'bau_grande') J.cont.set(x + ',' + y + ',' + z, { t: 'bau', slots: Array(48).fill(null) }); if (s.k === 'letreiro') { const k = x + ',' + y + ',' + z; J.cont.set(k, { t: 'placa', texto: '' }); abrirTela('placa', k); } }
  }
}
/* ---------- laser e energia do traje ---------- */
const noLaser = () => mao()?.k === 'multi' && J.j.fixo === 'las';
function atirarLaser() {
  if (!J.rato[0] || !noLaser() || J.estado !== 'jogo') return; const j = J.j, z = J.lz, i = j.mod.las - 1; if (z.travado > 0 || z.espera > 0) return;
  if (!J.criativo && j.bat < CUSTO_TIRO) { z.espera = .7; efeito('semEnergia'); return recado('Sem energia: carregue num gerador'); }
  j.usouLaser = true; z.espera = .28; z.pausa = .6; J.golpe = .5;
  const o = olho(), f = frente(), h = mirar(o, f, 30); let dist = h?.t ?? 30, alvo = null;
  for (const m of J.mobs) { const c = raioCaixa(o, f, [m.p[0] - m.l, m.p[1], m.p[2] - m.l, m.p[0] + m.l, m.p[1] + m.h, m.p[2] + m.l]); if (c && c.t < dist) { dist = c.t; alvo = m; } }
  const ate = o.map((v, n) => v + f[n] * dist), dir = [Math.cos(j.yaw), 0, -Math.sin(j.yaw)], de = o.map((v, n) => v + f[n] * .95 + dir[n] * .42 - (n === 1 ? .27 : 0));
  const tox = j.toxico > 0; J.raios.push({ de, ate, v: .09, tox }); for (let n = 0; n < 5; n++) part(...ate, tox ? [.9, 3, .3] : [3, .5, .7], { v: [sorte(-2, 2), sorte(3), sorte(-2, 2)], vida: .35, tam: .06, brilho: 1.4 });
  if (alvo) ferirMob(alvo, J.criativo ? 999 : Nucleo.ARMA.dano[i] * (alvo.t === 'cascudo' ? .6 : 1), f[0] * 4, f[2] * 4);
  if (tox && alvo && J.mobs.includes(alvo)) alvo.veneno = 5.2;
  if (tox && !J.criativo && !--j.toxico) recado('A carga tóxica acabou');
  efeito('laser'); 
  if (J.criativo) return; j.bat -= CUSTO_TIRO; z.calor += 1 / Nucleo.ARMA.tiros[i];
  if (z.calor >= .999) { z.calor = 1; z.travado = z.tot = Nucleo.ARMA.trava[i]; z.tentou = false; efeito('superaquece'); recado('Superaqueceu! Aperte R na faixa verde para ventilar'); }
}
// Uma tentativa por superaquecimento: acertar a faixa esfria na hora, errar custa um segundo.
function ventilar() {
  const z = J.lz; if (!z.travado || z.tentou) return; z.tentou = true; const p = 1 - z.travado / z.tot;
  if (p >= .4 && p <= .65) { z.travado = 0; z.calor = 0; efeito('ventila'); recado('Ventilado'); }
  else { z.travado += 1; efeito('errou'); recado('Errou a ventilação'); }
}
const ceuAberto = (x, y, z) => { for (let h = y + 1; h < Nucleo.H; h++) if (Nucleo.OP[J.m.get(x, h, z)]) return false; return true; };
const geradorEm = k => {
  let c = J.cont.get(k); if (!c) J.cont.set(k, c = Nucleo.novoGerador());
  c.en ??= 0; if (c.slots.length < 2) c.slots = [c.slots[0] || null, c.slots[1] || null]; return c;
};
const tipoGerador = k => blocos[J.m.get(...k.split(',').map(Number))]?.gerador;
// O gerador com mais energia a até 4 blocos.
function procurarGerador() {
  const [X, Y, Z] = J.j.p.map(Math.floor); let melhor = null, mais = 0;
  for (let x = X - 4; x <= X + 4; x++) for (let z = Z - 4; z <= Z + 4; z++) for (let y = Y - 2; y <= Y + 2; y++) {
    const tipo = blocos[J.m.get(x, y, z)]?.gerador; if (!tipo) continue;
    const k = x + ',' + y + ',' + z, en = geradorEm(k).en; if (!melhor || en > mais) { melhor = { tipo, k, x, y, z }; mais = en; }
  }
  return melhor;
}
function telaGerador(k) {
  const comb = Nucleo.GERADOR[tipoGerador(k)].item;
  return `<div class="gerador"><div class="carga"><small>Energia guardada</small><b class="pct"></b><div class="barra-ger"><i></i></div></div>
    <div class="carga traje-ger"><small>Bateria do traje</small><b class="pct-traje"></b><div class="barra-ger"><i></i></div></div>
    <div class="vagas-ger">${comb ? `<div class="vaga">${espacos('cont', 0, 1)}<small>${itens[comb].n}</small></div>` : ''}<div class="vaga">${espacos('cont', 1, 2)}<small>Célula reserva</small></div></div>
    <p class="estado" role="status"></p></div>
    ${comb ? `<h3>Abastecer da mochila</h3><div class="fichas" data-vaga="0"></div>` : ''}<p class="dica">Fique a até 4 blocos para carregar o traje. Continua funcionando com a tela fechada.</p>`;
}
function atualizarGerador() {
  const k = J.tela.k, c = geradorEm(k), tipo = tipoGerador(k); if (!tipo) return fecharTela();
  const d = Nucleo.GERADOR[tipo], v = c.en / Nucleo.CAP_GERADOR, t = J.j.bat / BAT, [x, y, z] = k.split(',').map(Number), cheio = c.en >= Nucleo.CAP_GERADOR;
  const barra = (sel, p) => { $(sel + ' .barra-ger i').style.width = p * 100 + '%'; };
  $('.pct').textContent = Math.floor(v * 100) + '%'; barra('.carga', v); $('.pct-traje').textContent = Math.floor(t * 100) + '%'; barra('.traje-ger', t);
  $('.gerador .estado').textContent = cheio ? 'Cheio: parado até gastar.' : !d.item ? (J.t >= .5 ? 'Sem sol: só carrega de dia.' : ceuAberto(x, y, z) ? `Carregando · ${d.taxa} por segundo` : 'O painel precisa ver o céu.') : c.fogo > 0 ? `Queimando · ${Math.ceil(c.fogo)} s restantes` : c.slots[0] ? 'Pronto para queimar.' : `Sem ${itens[d.item].n.toLowerCase()}.`;
  const lista = $('.fichas'); if (!lista) return; const n = contar(J.j.inv, d.item), html = n ? `<button data-poe="0|${d.item}"><img src="${icone(d.item)}" alt=""><span>${itens[d.item].n}<small>${d.seg} s</small></span><b>${n}</b></button>` : `<p class="dica">Sem ${itens[d.item].n.toLowerCase()} na mochila.</p>`;
  if (lista.dataset.h !== html) { lista.dataset.h = html; lista.innerHTML = html; }
}
function usarCelula(s) {
  const j = J.j, q = Math.min(s.c || 0, BAT - j.bat); if (q < 1) return recado(s.c >= 1 ? 'A bateria do traje já está cheia' : 'Célula vazia: carregue num gerador');
  j.bat += q; s.c -= q; J.mudou = true; efeito('recarga'); recado(`Traje recarregado: ${Math.floor(j.bat)}%`);
}
function energia(dt) {
  const j = J.j, z = J.lz; z.espera = Math.max(0, z.espera - dt); z.pausa = Math.max(0, z.pausa - dt);
  if (z.travado > 0) { z.travado = Math.max(0, z.travado - dt); if (!z.travado) z.calor = 0; } else if (!z.pausa) z.calor = Math.max(0, z.calor - .6 * dt);
  for (const r of J.raios) r.v -= dt; J.raios = J.raios.filter(r => r.v > 0);
  if (!j.jato && j.bat < RESERVA) j.bat = Math.min(RESERVA, j.bat + 1.2 * dt);
  if ((z.rel -= dt) <= 0) { z.rel = .5; const antes = z.ger?.k; z.ger = procurarGerador(); if (z.ger && z.ger.k !== antes && geradorEm(z.ger.k).en >= 1 && j.bat < BAT - 1) recado('Traje carregando no gerador'); }
  const g = z.ger; if (!g || blocos[J.m.get(g.x, g.y, g.z)]?.gerador !== g.tipo) return;
  const c = geradorEm(g.k), cel = j.bat >= BAT ? j.inv.find(s => s?.k === 'celula' && (s.c || 0) < BAT) : null, falta = cel ? BAT - (cel.c || 0) : BAT - j.bat, q = Math.min(Nucleo.SAIDA * dt, c.en, falta);
  if (q <= 0) return; c.en -= q; if (cel) cel.c = (cel.c || 0) + q; else j.bat = Math.min(BAT, j.bat + q);
}
const TEMPO_TIRO = .8, forcaTiro = () => J.tiro ? trava(J.tiro.t / TEMPO_TIRO) : 0;
// Segurar o botão estica o elástico; soltar atira. Quanto mais esticado, mais longe e mais forte.
function carregarTiro(dt) {
  const t = J.tiro; if (!t) return; const it = mao() && itens[mao().k]; if (!it?.tiro || J.estado !== 'jogo') { J.tiro = null; return; }
  if (J.rato[2]) { t.t += dt; if (!t.cheio && t.t >= TEMPO_TIRO) { t.cheio = true; efeito('cheio'); } return; }
  const f = forcaTiro(); J.tiro = null; if (!J.criativo) { if (!contar(J.j.inv, 'lasca')) return; tirar(J.j.inv, 'lasca', 1); } const d = frente(), o = olho(); J.proj.push({ p: o.map((v, i) => v + d[i] * .4), v: d.map(v => v * (17 + 23 * f)), dano: it.tiro * (.4 + .6 * f) * (1 + tal('forca') * .12), meu: true, vida: 3 });
  J.usou = .35; J.solta = 1; usarFerr(); efeito('solta'); 
}
const gastarMao = () => { const s = mao(); if (!J.criativo && !--s.n) J.j.inv[J.j.sel] = null; };
function comer(dt) {
  const c = J.comendo; if (!c) return; if (!J.rato[2] || mao()?.k !== c.k || J.estado !== 'jogo') { J.comendo = null; return; }
  c.t += dt; c.s = (c.s || 0) - dt; if (c.s <= 0) { c.s = .55; efeito('comer'); } if (c.t < 1.3) return;
  const it = itens[c.k], j = J.j; j.fome = Math.min(20, j.fome + it.come); j.sac = Math.min(j.fome, j.sac + it.sac); if (it.cura) j.vida = Math.min(vidaMax(), j.vida + it.cura); if (it.venenoso && !J.criativo) { j.envenenado = 8; recado('Você se envenenou. O Amargoso serve para fazer veneno, não para comer'); } gastarMao(); 0; J.comendo = null;
}
// Abrigado: partindo da cabeça, o ar livre é todo fechado por paredes e teto (portas contam como parede).
function abrigo() {
  const j = J.j, ini = [j.p[0], j.p[1] + 1.2, j.p[2]].map(Math.floor), vistos = new Set([ini.join()]), fila = [ini];
  for (let i = 0; i < fila.length; i++) for (const d of Nucleo.DIR) {
    const c = [fila[i][0] + d[0], fila[i][1] + d[1], fila[i][2] + d[2]], k = c.join(); if (vistos.has(k)) continue;
    const id = J.m.get(...c); if (SOLIDO[id] || blocos[id].porta) continue;
    vistos.add(k); fila.push(c); if (vistos.size > 700) return null;
  }
  return vistos;
}
function dormir(a) {
  const j = J.j; j.nasce = [a.x + .5, a.y + 1.05, a.z + .5]; j.cama = [a.x, a.y, a.z]; if (R.noite < .35) return recado('Ponto de retorno definido. Só dá para dormir à noite.');
  // Num abrigo fechado só importa quem está do lado de dentro; a céu aberto, ninguém pode estar perto.
  const casa = abrigo(), ameaca = m => casa ? casa.has([m.p[0], m.p[1] + .5, m.p[2]].map(Math.floor).join()) : Math.hypot(m.p[0] - j.p[0], m.p[1] - j.p[1], m.p[2] - j.p[2]) < 12;
  if (J.mobs.some(m => m.d.mau && ameaca(m))) return recado(casa ? 'Há uma criatura aqui dentro.' : 'Há criaturas hostis por perto. Feche-se num abrigo para dormir.');
  adormecer();
}
// Dormir é um timelapse do próprio mundo: escurece, a câmera sobe, o sol nasce no horizonte e o dia começa.
function adormecer() {
  const j = J.j, epoca = J.epoca, dur = TESTE ? 1500 : 6200, x = Math.floor(j.p[0]), z = Math.floor(j.p[2]), h = .3, sx = Math.cos(h), sz = .32, n = Math.hypot(sx, sz);
  // Alto o bastante para o relevo na direção do sol não tapar o horizonte.
  let alto = j.p[1] + 18; for (let d = 0; d <= 96; d += 8) alto = Math.max(alto, J.g.coluna(Math.floor(x + sx / n * d), Math.floor(z + sz / n * d)).h + 16);
  const de = J.t > .3 ? Math.min(J.t, .93) : .93; // de madrugada, o relógio volta só o bastante para mostrar o nascer
  J.dorme = { ini: performance.now(), dur, de, x: x + .5, y: Math.min(alto, Nucleo.H - 4), z: z + .5, yaw: Math.atan2(-sx, -sz) };
  const tela = $('#sono'); tela.classList.add('on'); tela.style.setProperty('--preto', 0); document.body.classList.add('sonho'); $('#sono p').textContent = 'Amanhecendo';
  setTimeout(() => {
    if (J.epoca !== epoca || !J.dorme) return acordarTela();
    if (J.t > .3 || J.dorme.de > .3) J.dia++; J.t = .03; J.mobs = J.mobs.filter(m => !m.d.mau); dormirPlantas(); j.fome = 20; j.vida = vidaMax(); acordarTela(); salvar(); recado(`Amanheceu o dia ${J.dia}`);
  }, dur);
}
function acordarTela() { J.dorme = 0; suav.y = undefined; $('#sono').classList.remove('on'); document.body.classList.remove('sonho'); }
// Fases, em fração da duração: apaga, abre no horizonte, o sol sobe, apaga de novo. Devolve false enquanto a câmera ainda é a do jogador.
function cameraSono(c) {
  const s = J.dorme, k = Math.min(1, (performance.now() - s.ini) / s.dur), suave = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const preto = k < .12 ? suave(k / .12) : k < .24 ? 1 - suave((k - .12) / .12) : k < .86 ? 0 : suave((k - .86) / .12);
  $('#sono').style.setProperty('--preto', preto.toFixed(3));
  if (k < .12) return false;
  const p = suave((k - .14) / .78), ate = 1.045; let hora = s.de + (ate - s.de) * p; J.t = hora % 1;
  c.position.set(s.x, s.y + p * 3, s.z); c.rotation.set(.03 + p * .07, s.yaw + (p - .5) * .12, 0); if (c.fov !== OP.fov) { c.fov = OP.fov; c.updateProjectionMatrix(); }
  suav.ceu = 1; J.livre = true; J.caverna = false; R.lon.visible = true; U.uAgua.value = 0; R.dano = 0; document.body.classList.remove('vistaFrente');
  return true;
}
function soltar(s, p, v) { J.solto.push({ s: { ...s }, p: [...p], v: v || [sorte(-1.6, 1.6), sorte(2, 3.6), sorte(-1.6, 1.6)], l: .13, h: .26, id: 0 }); if (J.solto.length > 160) J.solto.shift(); }
function largar(tudo) { const s = mao(); if (!s) return; if (s.k === 'multi') return recado('A multiferramenta faz parte do traje'); const f = frente(), n = tudo ? s.n : 1, o = olho(); soltar({ ...s, n }, [o[0] + f[0] * .4, o[1] - .3, o[2] + f[2] * .4], f.map((v, i) => v * 7 + (i === 1 ? 1.5 : 0))); s.n -= n; if (!s.n) J.j.inv[J.j.sel] = null; J.solto.at(-1).id = -1; }

/* ====================== CRIATURAS ====================== */
// Peça: [x, y, z, larg, alt, prof, cor, redondo, brilho, animação, fase, eixo]. Frente = -z.
// eixo: altura do quadril, para o pé girar junto com a perna.
const C = Object.fromEntries(Object.entries({ creme: '#f4ead2', menta: '#8fd9b6', folha: '#3f9c7e', rosa: '#f2a0a0', preto: '#14121d', anil: '#5a4f8c', anilc: '#8b7fc0', osso: '#e9dcc4', coral: '#f0745c', coralc: '#ffb08e', ambar: '#ffb648', noite: '#1b1430', noitec: '#35265a', roxo: '#b87bff', gelo: '#8ff0ff', azul: '#4f8fe0', pedra: '#6b7088', pedrac: '#8f95ab', musgo: '#4a8f74', brasa: '#ff8a3a' }).map(([k, v]) => [k, hex(v).map(x => x * x)]));
const MOB = {
  bolim: { n: 'Bolim', vida: 8, l: .42, h: .95, vel: 1.5, xp: 2, voz: [520, 760], cai: [['felpa', 1, 3], ['carne_crua', 1, 2]], pecas: [
    [0, .52, 0, .86, .78, .98, C.creme, .85], [0, .47, -.47, .42, .36, .22, C.rosa, .75],
    ...[1, -1].flatMap(s => [[s * .23, .62, -.45, .11, .17, .08, C.preto, 1], [s * .21, .66, -.49, .04, .05, .02, C.osso, 1, .4],
      [s * .3, .97, -.2, .2, .46, .11, C.folha, .9, 0, 'orelha', s], [s * .3, .96, -.25, .1, .3, .05, C.menta, .9, 0, 'orelha', s], [s * .39, .46, -.28, .2, .27, .27, C.creme, 1]]),
    [0, .5, .5, .26, .28, .22, C.creme, 1], [0, .89, -.02, .44, .24, .46, C.menta, 1], [0, .82, .3, .38, .24, .36, C.menta, 1],
    ...[[1, -.2, 0], [-1, -.2, 1], [1, .3, 1], [-1, .3, 0]].map(([s, z, f]) => [s * .23, .1, z, .23, .2, .25, C.rosa, .7, 0, 'perna', f])] },
  galhudo: { n: 'Galhudo', vida: 14, l: .45, h: 1.7, vel: 2.1, xp: 3, voz: [180, 260], cai: [['couro', 1, 2], ['carne_crua', 1, 3]], pecas: [
    [0, 1.12, .1, .56, .56, 1.15, C.anil, .9], [0, 1.0, .1, .46, .4, 1.0, C.osso, .95], [0, 1.45, -.5, .24, .72, .28, C.anil, .8], [0, 1.82, -.66, .26, .26, .44, C.anilc, .85], [0, 1.77, -.9, .16, .14, .14, C.osso, 1], [.13, 1.88, -.72, .05, .08, .08, C.preto, 1], [-.13, 1.88, -.72, .05, .08, .08, C.preto, 1],
    ...[1, -1].flatMap(s => [[s * .16, 2.12, -.52, .06, .5, .06, C.osso, .6], [s * .3, 2.3, -.46, .3, .05, .05, C.osso, .6], [s * .43, 2.48, -.46, .05, .36, .05, C.osso, .6], [s * .43, 2.7, -.46, .13, .15, .13, C.gelo, 1, 1.1], [s * .16, 2.42, -.52, .11, .13, .11, C.gelo, 1, 1.1]]),
    [0, 1.25, .72, .1, .3, .12, C.osso, 1, 0, 'cauda', 1], [.2, .45, -.32, .12, .92, .14, C.anilc, .5, 0, 'perna', 0], [-.2, .45, -.32, .12, .92, .14, C.anilc, .5, 0, 'perna', 1], [.2, .45, .5, .12, .92, .14, C.anilc, .5, 0, 'perna', 1], [-.2, .45, .5, .12, .92, .14, C.anilc, .5, 0, 'perna', 0],
    ...[[1, -.32, 0], [-1, -.32, 1], [1, .5, 1], [-1, .5, 0]].map(([s, z, f]) => [s * .2, .045, z - .01, .15, .09, .17, C.anilc, .7, 0, 'perna', f, .91])] },
  pipoco: { n: 'Pipoco', vida: 4, l: .25, h: .62, vel: 2.3, pula: true, xp: 1, voz: [1100, 1700], cai: [['carne_crua', 1, 1], ['semente', 0, 2]], pecas: [
    [0, .41, 0, .47, .52, .57, C.coral, 1], [0, .31, -.15, .38, .31, .32, C.coralc, 1], [0, .48, -.31, .16, .1, .13, C.ambar, .65],
    ...[1, -1].flatMap(s => [[s * .14, .52, -.2, .075, .09, .08, C.preto, 1], [s * .055, .73, -.02 + s * .025, .09, .18, .1, C.ambar, .85],
      [s * .25, .4, 0, .11, .3, .36, C.coral, 1, 0, 'asa', s], [s * .29, .4, 0, .06, .22, .28, C.coralc, 1, 0, 'asa', s]]),
    [0, .35, .3, .1, .15, .14, C.ambar, 1],
    ...[1, -1].flatMap((s, f) => [[s * .09, .13, 0, .07, .18, .07, C.ambar, .6, 0, 'perna', f], [s * .09, .035, -.03, .11, .07, .14, C.ambar, .6, 0, 'perna', f, .22]])] },
  espreita: { n: 'Espreita', mau: true, vida: 15, l: .42, h: .85, vel: 4.5, dano: 3, xp: 6, voz: [130, 70], cai: [['essencia', 0, 2]], fumo: C.noitec, pecas: [
    [0, .52, .1, .44, .42, 1.0, C.noite, .75], [0, .55, -.38, .66, .56, .3, C.noitec, 1], [0, .58, -.62, .5, .44, .46, C.noite, .85], [0, .47, -.87, .26, .18, .2, C.noitec, 1],
    ...[1, -1].flatMap(s => [[s * .13, .61, -.845, .06, .11, .05, C.roxo, 1, 2.2], [s * .18, .9, -.6, .13, .32, .09, C.noite, .9]]),
    [0, .73, -.815, .11, .12, .07, C.roxo, 1, 2.2],
    [0, .6, .72, .11, .11, .42, C.noite, 1, 0, 'cauda', 1], [0, .65, .95, .1, .13, .2, C.noite, 1, 0, 'cauda', 1], [0, .72, 1.08, .15, .16, .24, C.roxo, 1, .7, 'cauda', 1],
    ...[[1, -.25, 0], [-1, -.25, 1], [1, .42, 1], [-1, .42, 0]].flatMap(([s, z, f]) => [[s * .18, .27, z, .14, .42, .15, C.noite, .7, 0, 'perna', f], [s * .18, .06, z - .02, .2, .12, .22, C.noitec, .7, 0, 'perna', f, .48]])] },
  lumia: { n: 'Lúmia', voa: true, alto: 16, vida: 6, l: .34, h: .8, vel: .7, xp: 3, voz: [700, 1400], cai: [['geleia_lume', 1, 2]], pecas: [
    [0, .62, 0, .62, .18, .62, C.gelo, 1, .9], [0, .5, 0, .74, .14, .74, C.menta, .9, .7], [0, .74, 0, .38, .14, .38, C.gelo, 1, 1.4],
    [.14, .52, -.36, .09, .09, .06, C.preto, 1], [-.14, .52, -.36, .09, .09, .06, C.preto, 1],
    ...[0, 1, 2, 3, 4].flatMap(i => { const a = i * 1.2566; return [[Math.cos(a) * .22, .3, Math.sin(a) * .22, .07, .26, .07, C.menta, .9, .8, 'perna', i * .4, .42], [Math.cos(a) * .24, .08, Math.sin(a) * .24, .05, .2, .05, C.gelo, 1, 1.6, 'perna', i * .4 + .5, .42]]; })] },
  lascado: { n: 'Lascado', mau: true, voa: true, vida: 12, l: .4, h: 1.3, vel: 2.4, dano: 3, xp: 7, voz: [900, 1500], cai: [['lasca', 2, 5], ['essencia', 0, 1]], pecas: [
    [0, .75, 0, .44, .66, .44, C.gelo, .25, .22], [0, 1.08, 0, .46, .15, .46, C.gelo, .4, .2], [0, .42, 0, .46, .15, .46, C.gelo, .4, .2],
    [0, 1.21, 0, .25, .14, .25, C.azul, .35, .3], [0, .29, 0, .25, .14, .25, C.azul, .35, .3], [0, .8, -.23, .2, .2, .08, C.brasa, 1, 2.6],
    ...[0, 2.5].flatMap((f, i) => [[0, .97, 0, .19, .13, .19, i ? C.azul : C.gelo, .4, .2, 'orbita', f], [0, .75, 0, .2, .32, .2, i ? C.gelo : C.azul, .2, .2, 'orbita', f], [0, .53, 0, .19, .13, .19, i ? C.azul : C.gelo, .4, .2, 'orbita', f]])] },
  cascudo: { n: 'Cascudo', mau: true, vida: 26, l: .7, h: 1.15, vel: 1.7, dano: 5, xp: 10, voz: [80, 50], cai: [['pedra', 1, 3], ['carvao', 0, 3], ['ferro_bruto', 0, 1]], pecas: [
    [0, .8, .05, 1.5, .56, 1.5, C.pedra, .65], [0, .46, .05, 1.46, .44, 1.46, C.pedra, .65], [0, .61, .05, 1.56, .07, 1.56, C.brasa, .65, 1.2],
    [.4, 1.0, .08, .42, .24, .72, C.pedrac, .75], [-.4, 1.0, .08, .42, .24, .72, C.pedrac, .75], [0, 1.08, .02, .46, .22, .5, C.musgo, 1],
    [0, .36, -.78, .6, .42, .44, C.preto, .75], [0, .7, -.93, .16, .42, .18, C.osso, .8], [.15, .34, -1.0, .1, .16, .06, C.brasa, 1, 2.4], [-.15, .34, -1.0, .1, .16, .06, C.brasa, 1, 2.4],
    ...[-.45, 0, .46].flatMap((z, i) => [1, -1].flatMap(s => [[s * .68, .27, z, .23, .42, .26, C.preto, .6, 0, 'perna', i + (s > 0 ? 0 : 1)], [s * .69, .075, z - .02, .28, .15, .3, C.preto, .6, 0, 'perna', i + (s > 0 ? 0 : 1), .48]]))] },
};
function criarMob(t, p) { const d = MOB[t], m = { t, d, p: [...p], v: [0, 0, 0], l: d.l, h: d.h, vida: d.vida, yaw: sorte(6.28), alvoYaw: sorte(6.28), pensa: 0, anda: 0, fase: sorte(9), dor: 0, espera: 0, medo: 0, chao: false }; J.mobs.push(m); return m; }
function ferirMob(m, d, kx, kz) {
  if (m.d.aoFerir && m.vida > 0) { d = m.d.aoFerir(m, d, kx, kz) ?? d; if (d <= 0) return; } if (m.d.chefe) { kx *= .12; kz *= .12; }
  m.vida -= d; m.dor = .3; m.v[0] += kx; m.v[2] += kz; if (!m.d.voa) m.v[1] = Math.max(m.v[1], 3.6); m.medo = 6; m.bravo = true; efeito('ferido');
  for (let i = 0; i < 6; i++) part(m.p[0], m.p[1] + m.h * .6, m.p[2], m.d.pecas[0][6], { v: [sorte(-3, 3), sorte(1, 4), sorte(-3, 3)], vida: .6, tam: .09 });
  if (m.vida > 0) return; m.d.aoMorrer?.(m); for (const [k, a, b] of m.d.cai) { const n = a + (Math.random() * (b - a + 1) | 0); if (n) soltar(novo(k, n), [m.p[0], m.p[1] + .5, m.p[2]]); }
  for (let i = 0; i < 18; i++) part(m.p[0] + sorte(-.4, .4), m.p[1] + sorte(m.h), m.p[2] + sorte(-.4, .4), pega(m.d.pecas)[6], { v: [sorte(-2, 2), sorte(1, 4), sorte(-2, 2)], vida: 1, tam: .13, brilho: m.d.mau ? .6 : 0 });
  J.j.abates++; registrar(m.t).vencidos++; if (m.d.chefe) conta('chefes'); ganhar(m.d.xp); J.mobs.splice(J.mobs.indexOf(m), 1);
}
function mobs(dt) {
  const j = J.j;
  for (const m of [...J.mobs]) {
    const D = m.d, dx = j.p[0] - m.p[0], dy = j.p[1] - m.p[1], dz = j.p[2] - m.p[2], dh = Math.hypot(dx, dz), dist = Math.hypot(dh, dy); if (dist > 78 || !J.m.chunk(Math.floor(m.p[0]) >> 4, Math.floor(m.p[2]) >> 4)) { if (m.manso) J.rebanho.push(guardaMob(m)); J.mobs.splice(J.mobs.indexOf(m), 1); continue; }
    if (m.veneno > 0) { // veneno: dano a cada segundo, sem empurrar o bicho
      m.veneno -= dt; if ((m.tickVeneno = (m.tickVeneno || 0) + dt) >= 1) {
        m.tickVeneno = 0; m.vida -= 2; m.dor = .2; for (let i = 0; i < 5; i++) part(m.p[0] + sorte(-.3, .3), m.p[1] + sorte(.3, m.h), m.p[2] + sorte(-.3, .3), [.6, 2.4, .2], { v: [0, 1.2, 0], g: 0, brilho: 1, vida: .7 });
        if (m.vida <= 0) { ferirMob(m, 0, 0, 0); continue; }
      }
    }
    m.dor = Math.max(0, m.dor - dt); m.espera -= dt; m.pensa -= dt; m.medo = Math.max(0, m.medo - dt); let vel = 0, cx = Math.floor(m.p[0]), cy = Math.floor(m.p[1] + .3), cz = Math.floor(m.p[2]); const la = J.m.get(cx, cy, cz), nada = !!NIVEL[la] || !!LAVA[la];
    if (D.ia?.(m, dt, { dx, dy, dz, dh, dist, cx, cy, cz, nada })) continue;
    const cacando = D.mau && !J.criativo && J.estado !== 'morto' && dist < (m.bravo ? 30 : j.agacha ? 9 : 19);
    if (cacando) {
      m.alvoYaw = Math.atan2(-dx, -dz); vel = D.vel;
      if (m.t === 'lascado') { vel = dh < 6 ? -D.vel : dh > 11 ? D.vel : 0; if (m.espera <= 0 && dist < 17) { m.espera = 2.3; const o = [m.p[0], m.p[1] + .75, m.p[2]], q = olho().map((v, i) => v - .3 * (i === 1) - o[i]), n = Math.hypot(...q); if (!mirar(o, q.map(v => v / n), n - .5)) { J.proj.push({ p: o, v: q.map((v, i) => v / n * 15 + (i === 1 ? n * .16 : 0)), dano: D.dano, vida: 4 }); efeito('solta'); } } }
      else if (dh < D.l + .75 && Math.abs(dy) < 1.7) { vel = 0; if (m.espera <= 0) { m.espera = 1; m.bote = 1; ferir(D.dano, `foi vencido por um ${D.n}`.replace('um Espreita', 'uma Espreita'), dx / (dh || 1) * 7, dz / (dh || 1) * 7); } }
      else if (m.t === 'espreita' && dh < 5 && dh > 2.4 && m.chao && m.espera <= 0) { m.espera = 1.6; m.v[1] = 6.4; m.v[0] = dx / dh * 9; m.v[2] = dz / dh * 9; }
      else if (m.t === 'cascudo' && dh < 9) vel *= m.investe > 0 ? 3.1 : .6; if (m.t === 'cascudo') { m.investe = (m.investe || 0) - dt; if (m.investe < -2.6 && dh < 9) { m.investe = 1.1; efeito('investida'); } }
    } else if (!(m.medo > 0) && atraido(m)) { const q = atraido(m), qx = q[0] - m.p[0], qz = q[2] - m.p[2]; m.alvoYaw = Math.atan2(-qx, -qz); vel = Math.hypot(qx, qz) > 2 ? D.vel * 1.1 : 0;
    } else if (m.medo > 0 && !D.mau) { m.alvoYaw = Math.atan2(dx, dz) + Math.sin(m.fase * 2) * .5; vel = D.vel * 2.3; }
    else { if (m.pensa <= 0) { m.pensa = sorte(2, 6); m.alvoYaw = sorte(6.28); m.passeia = Math.random() < .55; if (Math.random() < .22 && dist < 18) efeito(m.t, 1 - dist / 20); } vel = m.passeia ? D.vel * .6 : 0; }
    if (!D.voa && nada && !cacando) {
      if ((m.busca = (m.busca || 0) - dt) <= 0) { m.busca = .6; m.margem = acharMargem(m); }
      if (m.margem) { m.alvoYaw = Math.atan2(m.p[0] - m.margem[0], m.p[2] - m.margem[1]); vel = D.vel * 1.3; }
    } else if (!D.mau && !nada && vel) {
      if (m.desvioT > 0) { m.desvioT -= dt; m.alvoYaw = m.desvio; }
      if (!caminhoSeco(m, m.alvoYaw)) { const o = [.8, -.8, 1.6, -1.6, 2.4, -2.4, Math.PI].find(o => caminhoSeco(m, m.alvoYaw + o)); if (o === undefined) vel = 0; else { m.alvoYaw = m.desvio = m.alvoYaw + o; m.desvioT = .9; } }
      // Ainda virando de frente para a água: para no lugar até completar a volta.
      if (!caminhoSeco(m, m.yaw)) { vel = 0; if (m.chao) m.v[0] = m.v[2] = 0; }
    }
    let dy2 = m.alvoYaw - m.yaw; dy2 = Math.atan2(Math.sin(dy2), Math.cos(dy2)); m.yaw += dy2 * Math.min(1, dt * 7);
    const r = Math.min(1, dt * (m.chao || D.voa ? 7 : 1.4)); m.v[0] += (-Math.sin(m.yaw) * vel - m.v[0]) * r; m.v[2] += (-Math.cos(m.yaw) * vel - m.v[2]) * r;
    if (D.voa) { let ch = 0; while (ch < (D.alto || 5) && !SOLIDO[J.m.get(cx, cy - ch, cz)]) ch++; const alvo = cacando ? dy + 1.4 : 0; m.v[1] += ((ch < 2 ? 1.6 : trava(alvo, -1.6, 1.6) - (ch >= (D.alto || 5) && !cacando ? 1 : 0)) + Math.sin(m.fase * 2) * .5 - m.v[1]) * Math.min(1, dt * 3); }
    else if (nada) m.v[1] += (3 - m.v[1]) * Math.min(1, dt * 4); else m.v[1] = Math.max(-40, m.v[1] - 26 * dt);
    let bate = false; for (const a of [0, 2]) if (eixo(m, a, m.v[a] * dt)) bate = true; m.chao = false; const cai = m.v[1]; if (eixo(m, 1, cai * dt)) { if (cai < 0) m.chao = true; m.v[1] = 0; }
    if (nada && bate && !D.voa) m.v[1] = 7.5; // sobe no barranco
    if (m.chao && vel && (bate || D.pula)) m.v[1] = bate ? 8.3 : 3.4; if (bate && !cacando) m.pensa = Math.min(m.pensa, .6);
    // Passivos evitam cair de penhascos.
    if (!cacando && m.chao && vel) { let q = 0; const X = Math.floor(m.p[0] - Math.sin(m.yaw)), Z = Math.floor(m.p[2] - Math.cos(m.yaw)); while (q < 5 && !SOLIDO[J.m.get(X, cy - q, Z)]) q++; if (q > 3) { m.alvoYaw += 2.4; m.pensa = 1; } }
    const and = Math.hypot(m.v[0], m.v[2]); m.fase += dt * (1 + and * 1.6); m.anda = and; m.bote = Math.max(0, (m.bote || 0) - dt * 4);
    const brasa = !!LAVA[la]; if (brasa) m.fogo = 4; else if (NIVEL[la]) m.fogo = 0; else if (m.fogo > 0) m.fogo -= dt;
    const sol = D.mau && !D.chefe && !D.aguentaSol && !J.criativo && R.dia > .55 && J.m.luz(cx, cy + 1, cz, 0) > 13; if (brasa || sol || m.fogo > 0) { if (Math.random() < .5) part(m.p[0] + sorte(-.4, .4), m.p[1] + sorte(m.h), m.p[2] + sorte(-.4, .4), brasa || m.fogo > 0 ? C.brasa : C.roxo, { v: [0, 1.6, 0], g: 0, brilho: 1.2, vida: .8 }); m.vida -= dt * (brasa ? 10 : sol ? 3 : 1.5); if (m.vida <= 0) J.mobs.splice(J.mobs.indexOf(m), 1); }
    if (D.fumo && Math.random() < .25) part(m.p[0] + sorte(-.3, .3), m.p[1] + sorte(.2, .7), m.p[2] + sorte(-.3, .3), D.fumo, { v: [0, .5, 0], g: 0, vida: .9, tam: .16 });
  }
}
// Há água logo abaixo deste ponto?
const sobreAgua = (x, y, z) => { for (let d = 0; d < 5; d++) { const v = J.m.get(Math.floor(x), Math.floor(y) - d, Math.floor(z)); if (NIVEL[v] || LAVA[v]) return true; if (SOLIDO[v]) return false; } return false; };
const caminhoSeco = (m, yaw) => !sobreAgua(m.p[0] - Math.sin(yaw) * (m.l + .7), m.p[1] + .3, m.p[2] - Math.cos(yaw) * (m.l + .7));
// Ponto de terra firme mais próximo, para quem caiu na água.
function acharMargem(m) {
  const cy = Math.floor(m.p[1] + .3), seco = v => !SOLIDO[v] && !NIVEL[v] && !LAVA[v];
  for (let r = 1; r <= 12; r++) for (let a = 0; a < 16; a++) {
    const X = Math.floor(m.p[0] + Math.cos(a * Math.PI / 8) * r), Z = Math.floor(m.p[2] + Math.sin(a * Math.PI / 8) * r);
    for (let y = cy + 2; y >= cy; y--) if (SOLIDO[J.m.get(X, y - 1, Z)] && seco(J.m.get(X, y, Z)) && seco(J.m.get(X, y + 1, Z))) return [X + .5, Z + .5];
  }
  return null;
}
// Quem nasce onde. Cada criatura traz nasce(lugar), com o peso dela ali: 0 é nunca, e uma soma abaixo de 1 vira chance.
// lugar, feito por lugarEm(): { x, y, z, base, bio, serra (0 a 1), ceu, tocha, fundo (blocos abaixo do chão natural), escuro, caverna, dia, noite }.
// Outros campos de MOB: teto (quantas ao mesmo tempo), bando ([mínimo, máximo]), gruta (animal que nasce no escuro do fundo) e claro (hostil que não liga para luz de tocha: a regra dele cuida disso).
for (const [k, nasce] of Object.entries({
  espreita: l => l.escuro ? l.caverna ? 1 : 2 : 0, cascudo: l => l.escuro && l.ceu < 3 ? 2 : 0, lascado: l => l.escuro && l.caverna ? 1 : 0, // cristal vivo só no fundo da terra, nunca na superfície
  bolim: l => l.dia > .3 && [B.relva, B.relva_ouro].includes(l.base) ? 2 : 0, pipoco: l => l.dia > .3 && [B.relva, B.relva_ouro].includes(l.base) ? 2 : 0, galhudo: l => l.dia > .3 && [B.relva, B.relva_ouro, B.relva_neve].includes(l.base) ? 1 : 0,
})) MOB[k].nasce = nasce;
// Tudo o que uma regra de nascimento pode querer saber de um ponto. Chão de fronteira (mix) vale pelo clima que domina ali.
const CHAO_CLIMA = [B.relva, B.relva_ouro, B.areia, B.relva_neve], ehMisto = id => /^mix\d/.test(blocos[id].k);
function lugarEm(x, y, z) {
  const pisa = J.m.get(x, y - 1, z), { h, bio, serra = 0 } = J.g.coluna(x, z), ceu = J.m.luz(x, y, z, 0), l1 = J.m.luz(x, y, z, 1), l2 = J.m.luz(x, y, z, 2);
  return { x, y, z, base: ehMisto(pisa) ? CHAO_CLIMA[bio] ?? pisa : pisa, bio, serra, ceu, tocha: l1, fundo: h + 1 - y, caverna: ceu < 3 && h - y > 2, escuro: l1 <= 3 && l2 <= 7 && ceu * (1 - R.noite * .85) <= 4, dia: R.dia, noite: R.noite };
}
function povoar() {
  const j = J.j, ha = {}; let maus = 0, bons = 0; for (const m of J.mobs) { ha[m.t] = (ha[m.t] || 0) + 1; if (m.d.mau) maus++; else if (!m.manso && !m.d.gruta) bons++; }
  // No fundo da terra só se sorteia por perto na altura também: senão, de noite, os hostis da superfície ocupariam todas as vagas.
  const embaixo = J.m.luz(...olho().map(Math.floor), 0) < 4, limite = J.dif === 2 ? 16 : 10, serve = (D, l) => D.mau && (blocos[l.base].folha || l.tocha > 3 && !D.claro) || !D.mau && !D.gruta && l.ceu <= 13 ? 0 : D.nasce(l), tenta = (mau, gruta) => {
    const a = sorte(6.28), d = sorte(mau ? 20 : 24, 46), x = Math.floor(j.p[0] + Math.cos(a) * d), z = Math.floor(j.p[2] + Math.sin(a) * d), c = J.m.chunk(x >> 4, z >> 4); if (!c) return;
    let y = gruta || mau && (embaixo || Math.random() < .65) ? Math.floor(j.p[1] + sorte(-14, 14)) : c.topo; y = trava(y, 3, Nucleo.H - 4); const chao = (x, q, z) => SOLIDO[J.m.get(x, q - 1, z)] && !J.m.get(x, q, z) && !J.m.get(x, q + 1, z); while (y > 2 && !chao(x, y, z)) y--; if (y < 3) return;
    if (mau && Math.hypot(x + .5 - j.p[0], y - j.p[1], z + .5 - j.p[2]) < 15) return; const lugar = lugarEm(x, y, z), lista = []; let soma = 0;
    for (const k in MOB) { const D = MOB[k]; if (!D.nasce || !!D.mau !== mau || !!D.gruta !== !!gruta || (ha[k] || 0) >= (D.teto ?? 99)) continue; const w = serve(D, lugar); if (w > 0) { lista.push([k, w]); soma += w; } }
    let s = Math.random() * Math.max(1, soma); const t = lista.find(([, w]) => (s -= w) < 0)?.[0]; if (!t) return; const D = MOB[t], [n0, n1] = D.bando || (mau || gruta ? [1, 1] : [1, 3]), vagas = Math.min((D.teto ?? 99) - (ha[t] || 0), mau ? limite - maus : 99);
    // O resto do bando fica a até dois blocos e meio, no chão, e cada um passa pela mesma regra: ninguém cai do outro lado da divisa.
    for (let i = 0, n = Math.min(vagas, n0 + sorte(n1 - n0 + 1) | 0); i < n; i++) {
      const X = i ? Math.floor(x + .5 + sorte(-2.5, 2.5)) : x, Z = i ? Math.floor(z + .5 + sorte(-2.5, 2.5)) : z, Y = i ? [0, 1, -1, 2, -2].map(d => y + d).find(q => chao(X, q, Z)) : y, o = [X + .5, Y + .02, Z + .5];
      if (Y === undefined || i && !(serve(D, lugarEm(X, Y, Z)) > 0) || !livreEm(o, Math.max(.45, D.l), Math.max(1, D.h)) || sobreAgua(...o)) continue; criarMob(t, o); ha[t] = (ha[t] || 0) + 1; if (mau) maus++;
    }
  };
  povoarSumidouro();
  if (J.dif && !J.criativo) for (let i = 0; i < 4 && maus < limite; i++) tenta(true); if (bons < 14) tenta(false); if (embaixo) tenta(false, true);
}

// A tintura colore o traje do jogador (vale em todos os mundos, como o resto da aparência).
function tingir(it) {
  const agachado = J.j.agacha, atual = aparenciaValida(OP.pessoa); OP.pessoa = { ...atual, ...(agachado ? { claro: it.tinge } : { acento: it.tinge, luz: it.tinge }) };
  gravar('opcoes', OP); usarAparencia(OP.pessoa); gastarMao(); efeito('pegar'); recado(agachado ? 'Você tingiu o tecido do traje' : 'Você tingiu os detalhes do traje');
}
// As Lúmias só nascem dentro de um sumidouro.
function povoarSumidouro() {
  const j = J.j, r = J.g.sumidouro(j.p[0], j.p[2]); if (!r || J.mobs.filter(m => m.t === 'lumia').length >= 7) return;
  for (let i = 0; i < 6; i++) {
    const a = sorte(6.28), d = sorte(0, r.raio * .5), x = r.x + Math.cos(a) * d, z = r.z + Math.sin(a) * d, o = [x, r.fundo + sorte(3, (r.borda - r.fundo) * .7), z];
    if (J.m.chunk(Math.floor(x) >> 4, Math.floor(z) >> 4) && Math.hypot(x - j.p[0], o[1] - j.p[1], z - j.p[2]) > 8 && livreEm(o, MOB.lumia.l, MOB.lumia.h)) { criarMob('lumia', o); return; }
  }
}
/* ====================== ITENS NO CHÃO, TIROS E PARTÍCULAS ====================== */
function part(x, y, z, cor, o = {}) { if (J.part.length < 260) J.part.push({ p: [x, y, z], v: o.v || [0, 0, 0], c: cor, vida: o.vida || .7, t: 0, tam: o.tam || .08, g: o.g ?? 14, brilho: o.brilho || 0 }); }
function estilhaco(x, y, z, id, n, face) { const t = blocos[id].tex, c = corMedia[t[Math.random() < .5 ? 0 : 1]]; for (let i = 0; i < n; i++) { const p = face ? [x, y, z].map((v, a) => v + (face[a] ? .5 + face[a] * .54 : sorte(.15, .85))) : [x + sorte(), y + sorte(), z + sorte()], k = sorte(.65, 1.3); part(...p, c.map(v => v * k), { v: [sorte(-1.8, 1.8), sorte(.5, 3.4), sorte(-1.8, 1.8)], vida: sorte(.4, .9), tam: sorte(.05, .13) }); } }
function soltos(dt) {
  const j = J.j, alvo = [j.p[0], j.p[1] + .8, j.p[2]];
  J.solto = J.solto.filter(o => {
    if (!J.m.chunk(Math.floor(o.p[0]) >> 4, Math.floor(o.p[2]) >> 4)) return true; // chunk ausente é sólido e empurraria o item para o topo
    o.id += dt; const d = alvo.map((v, i) => v - o.p[i]), n = Math.hypot(...d);
    if (o.id > .5 && n < 2.7 && J.estado !== 'morto') { const cabe = guardar(j.inv.map(s => s && { ...s }), { ...o.s }) < o.s.n; if (cabe) { if (n < .75) { const r = guardar(j.inv, o.s); if (r !== o.s.n) efeito('pegar'); o.s.n = r; if (!r) return false; } else { for (let i = 0; i < 3; i++) o.p[i] += d[i] / n * dt * 8; return true; } } }
    const na = J.m.get(...o.p.map(Math.floor)); if (LAVA[na]) return false; o.v[1] = NIVEL[na] ? Math.min(1.2, o.v[1] + 9 * dt) : Math.max(-30, o.v[1] - 20 * dt); const f = 1 - Math.min(1, dt * (o.chao ? 9 : .8)); o.v[0] *= f; o.v[2] *= f; for (const a of [0, 2]) if (eixo(o, a, o.v[a] * dt)) o.v[a] = 0; o.chao = false; if (eixo(o, 1, o.v[1] * dt)) { o.chao = o.v[1] < 0; o.v[1] = 0; } return o.id < 300 && o.p[1] > -10;
  });
  J.proj = J.proj.filter(p => {
    p.vida -= dt; const n = Math.hypot(...p.v), d = p.v.map(v => v / n), passo = n * dt, h = mirar(p.p, d, passo); let fim = !!h;
    if (p.meu) { for (const m of J.mobs) { const c = raioCaixa(p.p, d, [m.p[0] - m.l - .1, m.p[1], m.p[2] - m.l - .1, m.p[0] + m.l + .1, m.p[1] + m.h, m.p[2] + m.l + .1]); if (c && c.t < passo && (!h || c.t < h.t)) { ferirMob(m, p.dano, d[0] * 5, d[2] * 5); fim = true; break; } } }
    else { const c = raioCaixa(p.p, d, [j.p[0] - .4, j.p[1], j.p[2] - .4, j.p[0] + .4, j.p[1] + j.h, j.p[2] + .4]); if (c && c.t < passo) { ferir(p.dano, 'foi atingido por um Lascado', d[0] * 4, d[2] * 4); fim = true; } }
    for (let i = 0; i < 3; i++) p.p[i] += p.v[i] * dt; p.v[1] -= 7 * dt; if (Math.random() < .6) part(...p.p, C.gelo, { g: 0, vida: .35, tam: .06, brilho: 1 }); if (fim) for (let i = 0; i < 6; i++) part(...p.p, C.gelo, { v: [sorte(-2, 2), sorte(3), sorte(-2, 2)], vida: .5, brilho: .8 }); return !fim && p.vida > 0;
  });
}
function particulas(dt) {
  J.part = J.part.filter(p => { p.t += dt; p.v[1] -= p.g * dt; const y = p.p[1] + p.v[1] * dt; if (p.g && SOLIDO[J.m.get(Math.floor(p.p[0]), Math.floor(y), Math.floor(p.p[2]))]) { p.v = [p.v[0] * .5, 0, p.v[2] * .5]; } else p.p[1] = y; p.p[0] += p.v[0] * dt; p.p[2] += p.v[2] * dt; return p.t < p.vida; });
  // Pólen de dia e vaga-lumes à noite, sempre ao redor da câmera.
  if (J.livre && Math.random() < .3) { const c = R.cam.position, p = [c.x + sorte(-14, 14), c.y + sorte(-3, 6), c.z + sorte(-14, 14)]; if (!J.m.get(...p.map(Math.floor))) { const nt = R.noite > .4; part(...p, nt ? [.6, 1.4, .5] : [1, .95, .75], { v: [sorte(-.4, .4), sorte(-.1, .3), sorte(-.4, .4)], g: 0, vida: sorte(2, 4), tam: nt ? .05 : .025, brilho: nt ? 2 : .15 }); } }
}

/* ---------- desenho das peças ---------- */
const M = () => new THREE.Matrix4(), mA = M(), mB = M(), mC = M(), qA = new THREE.Quaternion(), eA = new THREE.Euler(), vA = v3(), vB = v3();
const monta = (alvo, x, y, z, rx, ry, rz, sx, sy, sz) => alvo.compose(vA.set(x, y, z), qA.setFromEuler(eA.set(rx, ry, rz, 'YXZ')), vB.set(sx, sy, sz));
const luzEm = p => { const c = p.map(Math.floor); return [0, 1, 2].map(k => J.m.luz(c[0], c[1], c[2], k)); };
const COR_MAT = Object.fromEntries(Object.entries({ madeira: '#c08a58', pedra: '#8d93a8', cobre: '#e88a55', ferro: '#e6ebf2', prisma: '#72f0dc', couro: '#a4674a' }).map(([k, v]) => [k, hex(v).map(x => x * x)]));
const COR_ITEM = Object.fromEntries(Object.entries({ celula: '#35d6ff', graveto: '#b98a5c', carvao: '#24252f', cobre_bruto: '#d0703f', ferro_bruto: '#cbb4a6', cobre: '#e88a55', ferro: '#e6ebf2', prisma: '#72f0dc', diamante: '#d9f6ff', lasca: '#a8c8e8', felpa: '#f4ead2', couro: '#a4674a', essencia: '#a46cff', semente: '#d9b56a', espiga: '#f2c55c', carne_crua: '#e0606a', carne_assada: '#8f4e34', bagas: '#c93a7e', cogu_assado: '#a8682f', pao_recheado: '#d99a52', veneno: '#8fd12f', carga_toxica: '#6fae1c', pao: '#d99a52', ensopado: '#b0704a', elixir: '#ff6f9f', cenoura: '#f08a2c', batata: '#b9854e', batata_assada: '#8f5a32', semente_abobora: '#f4e3b0', abobora: '#e07a22', semente_algodao: '#5a4636', algodao: '#f4f0fa', sopa_abobora: '#f59a2e', torta: '#c9842e', adubo: '#6b4f34', regador: '#d0713f', racao: '#b98a4a', maca: '#d02c38', geleia_lume: '#7ff6e6', cha_floral: '#e8805a', tonico_abissal: '#3fe0e8', tinta_vermelha: '#e2503c', tinta_laranja: '#ff9f3a', tinta_amarela: '#f4cf3a', tinta_verde: '#8fd12f', tinta_ciano: '#3fe0e8', tinta_violeta: '#9a7bff', tinta_branca: '#eef4ff' }).map(([k, v]) => [k, hex(v).map(x => x * x)]));
for (const k in itens) if (itens[k].base) COR_ITEM[k] = COR_ITEM[itens[k].base];
const CABO = hex('#8a5f42').map(x => x * x);
// Ponta da lâmina (e um ponto do meio) de cada ferramenta, para o rastro do golpe.
const PONTA = { esp: [[0, .6, 0], [0, .4, 0]], mac: [[-.28, .48, 0], [-.28, .2, 0]], pic: [[-.39, .29, 0], [-.22, .39, 0]], pa: [[0, .62, 0], [0, .42, 0]], enx: [[-.24, .26, .1], [-.24, .3, -.05]] };
// Movimentos de ataque: [armado, no impacto], somados à pose de repouso.
const MOVIMENTOS = {
  cima: [{ x: -.1, y: .24, z: .08, rx: .9, rz: -.15 }, { x: -.24, y: -.2, z: -.22, rx: -1.5, rz: .2 }],
  lado: [{ x: .16, y: .1, z: .04, rx: -.15, ry: -.4, rz: -1.1 }, { x: -.62, y: .02, z: -.18, rx: -.75, ry: .5, rz: 1.45 }],
  reves: [{ x: -.48, y: .06, z: -.04, rx: -.35, ry: .45, rz: 1.15 }, { x: .12, y: -.06, z: -.14, rx: -.65, ry: -.4, rz: -.95 }],
  estoca: [{ x: .03, y: .02, z: .22, rx: -.6, rz: .2 }, { x: -.3, y: .1, z: -.42, rx: -1.05, rz: .55 }],
  soco: [{ x: .06, y: -.02, z: .14 }, { x: -.34, y: .12, z: -.34 }],
  gancho: [{ x: .18, y: .02, z: .06 }, { x: -.5, y: .08, z: -.2 }],
};
const suaveG = t => t * t * (3 - 2 * t);
// Quanto o braço está no golpe: negativo armando, 1 no impacto.
const forcaDoGolpe = a => { const p = a.p; return p < a.antes ? -.25 * suaveG(p / a.antes) : p < a.fim ? -.25 + 1.25 * ((p - a.antes) / (a.fim - a.antes)) ** 2 : 1 - suaveG((p - a.fim) / (1 - a.fim)); };
function poseAtaque(a, p) {
  const [A, B_] = MOVIMENTOS[a.tipo], o = {};
  for (const e of ['x', 'y', 'z', 'rx', 'ry', 'rz']) { const u = A[e] || 0, v = B_[e] || 0; o[e] = p <= 0 || p >= 1 ? 0 : p < a.antes ? u * suaveG(p / a.antes) : p < a.fim ? u + (v - u) * ((p - a.antes) / (a.fim - a.antes)) ** 2 : v * (1 - suaveG((p - a.fim) / (1 - a.fim))); }
  return o;
}
// Golpe em três tempos: arma, desce com força e volta. p vai de 0 a 1.
const GOLPE = {
  corte: [{ x: .04, y: .1, z: .06, rx: .55, rz: -.2 }, { x: -.22, y: -.08, z: -.16, rx: -1.25, rz: .3 }],
  esp: [{ x: .08, y: .13, z: 0, rx: .15, rz: -.75 }, { x: -.55, y: -.1, z: -.14, rx: -.75, rz: 1.3 }],
  pa: [{ x: .02, y: .02, z: .14, rx: .3 }, { x: -.18, y: .02, z: -.3, rx: -1.15 }],
};
function poseGolpe(f, p) {
  const [a, b] = GOLPE[f === 'esp' || f === 'pa' ? f : 'corte'], suave = t => t * t * (3 - 2 * t), o = {};
  for (const e of ['x', 'y', 'z', 'rx', 'rz']) { const A = a[e] || 0, B_ = b[e] || 0; o[e] = p <= 0 || p >= 1 ? 0 : p < .25 ? A * suave(p / .25) : p < .55 ? A + (B_ - A) * ((p - .25) / .3) ** 1.6 : B_ * (1 - suave((p - .55) / .45)); }
  return o;
}
/* Modelos dos itens: x, y, z, largura, altura, fundo, giro, cor, redondo, brilho. */
const tinta = h => hex(h).map(v => v * v);
const MODELOS = (() => {
  const de = (h, lista) => lista.map(([x, y, z, a, b, c, g = 0, cor = h, r = .25, br = 0]) => [x, y, z, a, b, c, g, tinta(cor), r, br]);
  const folha = '#5cae4e', creme = '#f4ead2';
  // Flor: talo, folhas e pétalas em volta de um miolo saliente, inclinadas para quem segura.
  const flor = (a, b, miolo, n, brilho = 0) => de(a, [[0, -.14, 0, .06, .42, .06, 0, '#2f8a72', .5], [-.11, -.12, .02, .2, .08, .1, .5, '#5cb98a', .8], [.11, -.2, -.02, .2, .08, .1, -.6, '#5cb98a', .8], [0, .14, -.04, .2, .14, .14, 0, '#2f8a72', .7],
    ...Array.from({ length: n }, (_, i) => { const g = i / n * 6.283; return [Math.cos(g) * .17, .18 + Math.sin(g) * .17, i % 2 * .03, .25, .12, .08, g, i % 2 ? a : b, .85]; }), [0, .18, .09, .16, .16, .12, 0, miolo, .9, brilho], [-.02, .2, .155, .06, .06, .03, 0, '#fff2d0', 1, brilho + .2]]);
  const cogu = (x, y, z, t) => [[x, y - .1 * t, z, .1 * t, .26 * t, .1 * t, 0, '#e8dcf0', .7], [x, y + .05 * t, z, .36 * t, .07 * t, .36 * t, 0, '#178a9c', .4], [x, y + .11 * t, z, .32 * t, .14 * t, .32 * t, 0, '#2bb7c9', .9, .35], [x, y + .18 * t, z, .18 * t, .07 * t, .18 * t, 0, '#3fd0e0', 1, .45],
    ...[[-.09, .13, .13], [.08, .15, .11], [.01, .21, .02], [.13, .1, -.02]].map(([a, b, c]) => [x + a * t, y + b * t, z + c * t, .055 * t, .045 * t, .055 * t, 0, '#c8fbff', 1, .9])];
  const paoM = (x, y, z, t) => [[x, y - .08 * t, z, .12 * t, .24 * t, .12 * t, 0, '#efe0c0', .7], [x, y + .06 * t, z, .3 * t, .05 * t, .3 * t, 0, '#eed9ad', .5], [x, y + .11 * t, z, .42 * t, .09 * t, .42 * t, 0, '#a8682f', .8], [x, y + .17 * t, z, .28 * t, .07 * t, .28 * t, 0, '#c8894a', .9]];
  const amargoM = (x, y, z, t) => [[x, y - .08 * t, z, .07 * t, .28 * t, .07 * t, 0, '#e8dcf0', .7], [x, y + .08 * t, z, .3 * t, .08 * t, .3 * t, 0, '#6a2f96', .5], [x, y + .16 * t, z, .2 * t, .09 * t, .2 * t, 0, '#8b47b8', .6], [x, y + .24 * t, z, .1 * t, .1 * t, .1 * t, 0, '#8b47b8', .7],
    ...[[-.12, .1, .1], [.11, .11, .09], [.05, .2, -.06]].map(([a, b, c]) => [x + a * t, y + b * t, z + c * t, .05 * t, .05 * t, .05 * t, 0, '#cdf25a', 1, .5])];
  // Corda enrolada: voltas de gomos, amarradas embaixo.
  const rolo = () => [...[[-.09, .26], [0, .29], [.09, .25]].flatMap(([z, raio], v) => Array.from({ length: 14 }, (_, i) => { const g = (i + v * .5) / 14 * 6.283; return [Math.cos(g) * raio, Math.sin(g) * raio, z, .085, raio * .5, .085, g + .22, i % 2 ? '#c79a63' : '#e4c08c', .6]; })), [0, -.27, 0, .17, .11, .3, 0, '#8a5f42', .35], [.07, -.39, .1, .06, .18, .06, .25, '#c79a63', .5], [.085, -.5, .1, .09, .06, .09, .25, '#e4c08c', .6]];
  return {
    flor_ambar: flor('#ff9f3a', '#ffc861', '#8a3b1c', 8), flor_lilas: flor('#9a7bff', '#d0b6ff', '#5fe8ff', 5, .5),
    brasa_flor: flor('#d8362a', '#ff7a52', '#4a1010', 6), sol_seco: flor('#f4c02a', '#ffe478', '#7a4a10', 10), estrela_gelo: flor('#cfe4ff', '#ffffff', '#6fa8e0', 6, .3), flor_fel: flor('#7fc41c', '#d2ff6a', '#24400a', 5, .3), flor_abissal: flor('#22cbe0', '#a8fbff', '#2a1a6a', 7, .9),
    cogumelo: de('#2bb7c9', [...cogu(-.02, .03, 0, 1), ...cogu(.2, -.1, .08, .55), ...cogu(-.2, -.14, .06, .45)]),
    cogu_pao: de('#a8682f', [...paoM(-.02, .03, 0, 1), ...paoM(.2, -.1, .08, .55)]),
    cogu_amargo: de('#6a2f96', [...amargoM(-.02, .03, 0, 1), ...amargoM(.18, -.09, .08, .6)]),
    corda: de('#c79a63', rolo()),
    muda_fruta: de('#5cae4e', [[0, -.23, 0, .26, .13, .26, 0, '#6b4636', .6], [0, -.2, 0, .3, .05, .3, 0, '#4a3022', .5], [0, -.05, 0, .06, .32, .06, .08, '#8a5f42', .4], [-.05, .02, .03, .04, .16, .04, .9, '#8a5f42'], [.02, .17, 0, .26, .22, .24, 0, '#5cae4e', .9], [-.14, .09, .04, .18, .14, .16, .3, '#3f8f45', .9], [.15, .1, -.03, .17, .14, .16, -.3, '#79c862', .9], [.02, .31, .02, .12, .12, .12, 0, '#79c862', .9], [-.07, .14, .13, .06, .06, .05, 0, '#e0453a', 1], [.1, .2, .12, .05, .05, .04, 0, '#e0453a', 1]]),
    espinheiro: de('#4f8f45', [[0, 0, 0, .22, .7, .22, 0, '#4f8f45', .6], [0, .02, 0, .1, .68, .25, 0, '#6fae4e', .5], [-.17, -.02, 0, .18, .12, .14, 0, '#3f7a3c', .5], [-.23, .09, 0, .13, .26, .13, 0, '#4f8f45', .7], [.17, .1, 0, .18, .12, .14, 0, '#3f7a3c', .5], [.23, .2, 0, .13, .24, .13, 0, '#4f8f45', .7], [0, .38, 0, .12, .09, .12, 0, '#e0668a', 1],
      ...[[-.12, -.22, .06, .9], [.12, -.14, .08, -.9], [-.1, .2, .1, .9], [.11, .29, .05, -.8], [0, -.06, .13, 0], [.02, .16, .13, .3], [-.3, .14, .03, 1.4], [.3, .25, .03, -1.4], [.1, -.28, .06, -1.2]].map(([x, y, z, g]) => [x, y, z, .025, .09, .025, g, '#f2e8c0', .1])]),
    porta: de('#8a4a6a', [[0, 0, 0, .5, .92, .1, 0, '#7a3f5c', .08], ...[.055, -.055].flatMap(z => [[0, .2, z, .34, .32, .035, 0, '#9a5478', .12], [0, -.21, z, .34, .34, .035, 0, '#9a5478', .12], [-.21, 0, z, .05, .86, .02, 0, '#5c2c46', .1], [.21, 0, z, .05, .86, .02, 0, '#5c2c46', .1], [.15, 0, z * 1.6, .07, .07, .06, 0, '#f2c55c', 1, .3]])]),
    placa_vidro: de('#bfe8ff', [[0, 0, 0, .66, .7, .03, 0, '#a9dcf5', .05, .25], [-.36, 0, 0, .08, .86, .11, 0, '#8a5f42', .2], [.36, 0, 0, .08, .86, .11, 0, '#8a5f42', .2], [0, .39, 0, .66, .08, .11, 0, '#a5764e', .2], [0, -.39, 0, .66, .08, .11, 0, '#a5764e', .2], [-.1, .12, .022, .04, .36, .006, -.7, '#ffffff', .2, .5], [.06, .02, .022, .025, .24, .006, -.7, '#ffffff', .2, .5]]),
  };
})();
// Onde a mão fecha em cada coisa, no espaço do próprio item.
// As mudas do Véu seguram-se como a da macieira.
for (const t of ['lumeira', 'chorao', 'cristalino', 'bulbeira']) MODELOS['muda_' + t] = MODELOS.muda_fruta;
const PEGA = { brasa_flor: [0, -.26, 0], sol_seco: [0, -.26, 0], estrela_gelo: [0, -.26, 0], flor_fel: [0, -.26, 0], flor_abissal: [0, -.26, 0], muda_lumeira: [0, -.2, .06], muda_chorao: [0, -.2, .06], muda_cristalino: [0, -.2, .06], muda_bulbeira: [0, -.2, .06],  flor_ambar: [0, -.26, 0], flor_lilas: [0, -.26, 0], cogumelo: [0, -.18, .03], cogu_pao: [0, -.17, .03], cogu_amargo: [0, -.18, .03], corda: [0, -.27, .03], muda_fruta: [0, -.2, .06], espinheiro: [0, -.25, .03], porta: [.2, -.34, .05], placa_vidro: [.3, -.36, .05] };

// alvo: para onde vai o fio da vara ou a bolsa do estilingue, em pontos do mundo.
function pecaItem(k, base, luz, naMao, alvo) {
  const it = itens[k], p = (x, y, z, sx, sy, sz, rz, cor, o) => { monta(mC, x, y, z, 0, 0, rz || 0, sx, sy, sz); mC.premultiply(base); R.peca(mC, cor, luz, { mao: naMao, ...o }); };
  if (k === 'multi') return multiferramenta(p, base, luz, naMao);
  if (desenharItem(k, base, luz, naMao)) { if (k === 'estilingue') naMao ? elastico(base, luz) : alvo ? elastico(base, luz, alvo) : p(0, .33, 0, .4, .03, .03, 0, C.osso); else if (k === 'vara') fioDaVara(base, luz, naMao, alvo); return; }
  if (k === 'fogueira') { for (const [x, z] of [[-.3, 0], [.3, 0], [0, -.3], [0, .3]]) p(x, -.24, z, .24, .18, .24, 0, COR_MAT.pedra, { redondo: .5 }); p(0, -.16, .09, .66, .12, .12, 0, CABO, {}); p(0, -.16, -.09, .66, .12, .12, 0, CABO, {}); p(0, .08, 0, .26, .4, .26, 0, [2.2, .6, .1], { redondo: .7, brilho: .5 }); p(0, .03, .07, .14, .24, .14, 0, [2.6, 1.6, .3], { redondo: .7, brilho: .6 }); return; }
  if (k === 'bau_grande') { p(0, -.06, 0, 1, .34, .46, 0, [1, 1, 1], { lado: Nucleo.T.bau_topo, redondo: .04 }); p(0, .16, 0, 1, .14, .46, 0, [1, 1, 1], { lado: Nucleo.T.bau_topo, redondo: .1 }); p(0, .05, .24, .12, .14, .04, 0, COR_MAT.madeira, { brilho: .3 }); return; }
  if (k === 'catre') { p(0, -.14, 0, .9, .12, .55, 0, CABO, {}); p(-.06, -.02, 0, .74, .14, .5, 0, C.creme, {}); p(-.16, .07, 0, .52, .08, .52, 0, hex('#c4566f').map(v => v * v), {}); p(.24, .1, 0, .2, .12, .4, 0, C.creme, { redondo: .5 }); p(.44, .02, 0, .07, .45, .58, 0, CABO, {}); return; }
  if (k.startsWith('degrau_') || k.startsWith('escada_')) { const l = blocos[it.bloco].tex[1], o = { lado: l, redondo: .02 }; p(0, -.17, 0, .8, .34, .8, 0, [1, 1, 1], o); if (k.startsWith('escada_')) p(.2, .17, 0, .4, .34, .8, 0, [1, 1, 1], o); return; }
  if (k === 'trilho' || k === 'vagonete') {
    const madeira = hex('#7d553c').map(v => v * v), ferro = hex('#4a4350').map(v => v * v), escuro = hex('#2a2632').map(v => v * v);
    if (k === 'trilho') { for (const x of [-.27, 0, .27]) p(x, -.06, 0, .14, .08, .7, 0, madeira); for (const z of [-.22, .22]) p(0, .02, z, .82, .08, .08, 0, ferro, { brilho: .1 }); return; }
    p(0, .02, 0, .64, .36, .46, 0, madeira, { redondo: .02 }); for (const x of [-.22, .22]) p(x, .02, 0, .08, .38, .5, 0, ferro); p(0, .22, 0, .72, .07, .54, 0, ferro);
    for (const x of [-.22, .22]) for (const z of [-.27, .27]) p(x, -.22, z, .18, .18, .08, 0, escuro, { redondo: .5 }); for (const [x, z] of [[-.16, .05], [.08, -.08], [.2, .1]]) p(x, .29, z, .2, .16, .2, 0, escuro, { redondo: .6 }); return;
  }
  if (k === 'cerca') { for (const x of [-.28, .28]) p(x, 0, 0, .16, .8, .16, 0, CABO); for (const y of [.18, -.1]) p(0, y, 0, .62, .1, .08, 0, CABO); return; }
  if (k === 'letreiro') { p(0, -.25, 0, .1, .4, .1, 0, CABO); p(0, .12, 0, .8, .46, .1, 0, [1, 1, 1], { lado: Nucleo.T.tabua, redondo: .03 }); return; }
  if (k === 'barco') { for (const [x, y, z, a, b, c, cor] of CASCO) p(x * .5, y * .5, z * .5, a * .5, b * .5, c * .5, 0, cor); return; }
  if (it.bloco && MODELOS[k]) { for (const [x, y, z, a, b, d, g, cor, redondo, brilho] of MODELOS[k]) p(x, y, z, a, b, d, g, cor, { redondo, brilho }); return; }
  if (it.bloco && blocos[it.bloco].vira) { const b = blocos[naMao ? B[Objetos.nome(k, 1)] : it.bloco]; return pecaObjeto(b.caixas, p, .8 / 16, b.tex); } // na mão, a frente fica à vista
  if (it.bloco) { const b = blocos[it.bloco], [t, l] = b.tex; if (b.tipo === 2) p(0, 0, 0, .9, .9, .05, 0, [1, 1, 1], { lado: l, redondo: 0 }); else p(0, 0, 0, .8, k === 'catre' ? .34 : .8, .8, 0, [1, 1, 1], { lado: l, topo: t, redondo: .05 }); return; }
  const c = COR_ITEM[k] || COR_ITEM.graveto; k = baseDe(k); if (/^(cobre|ferro)$/.test(k)) p(0, 0, 0, .6, .16, .3, 0, c, { redondo: .3 }); else if (k === 'graveto') p(0, 0, 0, .08, .8, .08, .6, c); else if (k === 'prisma' || k === 'lasca' || k === 'diamante') p(0, 0, 0, .26, .6, .26, .3, c, { redondo: .15, brilho: .4 });
  else { p(-.08, -.04, 0, .42, .36, .36, 0, c, { redondo: .9, brilho: k === 'essencia' ? 1 : 0 }); p(.14, .08, .04, .28, .26, .26, 0, c.map(v => Math.min(1, v * 1.35)), { redondo: .9 }); }
}
/* ---------- multiferramenta ---------- */
const COR_MK = [, '#dfe4f0', '#6fe0a0', '#ffad5c', '#6fc4ff', '#c99bff'].map(c => c && hex(c).map(v => v * v));
const COR_LASER = hex('#ff4d6d').map(v => v * v);
const COR_TOXICO = hex('#9dff3d').map(v => v * v);
const corModo = () => COR_MK[J.j?.mod?.[J.modo || 'pic'] || 1];
// Corpo do aparelho e a cabeça do módulo em uso. A frente é -z; a cor acesa é o Mk.
function multiferramenta(p, base, luz, naMao) {
  const modo = J.modo || 'pic', cor = corModo(), ativo = J.golpe > 0 || !!J.minera, gira = ativo ? U.uTempo.value * 22 : 0, jeito = naMao ? NA_MAO : NO_MUNDO, parte = k => esculturaDe('multi_' + k, MULTI[k]);
  porParte(parte('corpo'), base, luz, jeito); mB.makeRotationZ(modo === 'pic' || modo === 'mac' ? gira : 0).premultiply(base); porParte(parte(modo), mB, luz, jeito);
  // O que acende na cor do Mk.
  p(0, .1, .12, .09, .035, .17, 0, cor, { redondo: .3, brilho: .8 });
  if (modo === 'pic') p(0, 0, -.445, .045, .045, .05, gira, cor, { redondo: .3, brilho: .9 }); else if (modo === 'mac') p(0, 0, -.274, .2, .2, .03, gira, cor, { redondo: .9, brilho: .5 }); else if (modo === 'pa') { p(0, 0, -.335, .2, .2, .02, 0, cor, { redondo: .8, brilho: .6 }); }
  else if (modo === 'las') { for (const z of [-.27, -.34, -.41]) p(0, 0, z, .125, .125, .022, 0, cor, { redondo: .6, brilho: .5 }); p(0, 0, -.485, .055, .055, .04, 0, COR_LASER, { redondo: .8, brilho: 1.8 }); }
  else if (modo === 'esp') p(0, 0, -.53, .035, .1, .52, 0, cor, { redondo: .5, brilho: 1.6 }); else for (const x of [-.08, 0, .08]) p(x, -.07, -.39, .026, .1, .026, 0, cor, { brilho: .7 });
}
// Elástico na mão: duas tiras das pontas até a bolsa, que recua ao carregar e passa do ponto ao soltar.
// maoE: em terceira pessoa a bolsa vai até a outra mão, num ponto do mundo.
function elastico(base, luz, maoE) {
  const f = forcaTiro(), s = J.solta || 0, naMao = !maoE, treme = f >= 1 ? Math.sin(U.uTempo.value * 60) * .008 : 0;
  const z = f * .55 - Math.sin(s * 16) * s * .3, y = .32 - f * .1, bolsa = maoE ? maoE.clone().applyMatrix4(mB.copy(base).invert()) : v3(treme, y, z);
  for (const lado of [-1, 1]) { const ponta = v3(lado * .216, .33, 0), d = bolsa.clone().sub(ponta), L = d.length(); mC.compose(ponta.addScaledVector(d, .5), qA.setFromUnitVectors(v3(1, 0, 0), d.normalize()), vB.set(L, .028, .028)); mC.premultiply(base); R.peca(mC, C.osso, luz, { mao: naMao, redondo: .3 }); }
  monta(mC, bolsa.x, bolsa.y, bolsa.z, 0, 0, 0, .09, .07, .05); mC.premultiply(base); R.peca(mC, COR_MAT.couro, luz, { mao: naMao, redondo: .5 });
  if (contar(J.j.inv, 'lasca') && s < .3) { monta(mC, bolsa.x, bolsa.y, bolsa.z - .05, 0, 0, .5, .08, .13, .08); mC.premultiply(base); R.peca(mC, COR_ITEM.lasca, luz, { mao: naMao, redondo: .2, brilho: .1 + f * .25 }); }
}
// Línguas de fogo em volta do corpo, subindo e sumindo.
function labaredas([x, y, z], l, h, t) {
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + t * .7, k = (t * 1.6 + i * .37) % 1, s = (1 - k) * .2 + .04; monta(mA, x + Math.cos(a) * (l + .08), y + k * (h + .3), z + Math.sin(a) * (l + .08), 0, a, Math.sin(t * 9 + i) * .25, s, s * 2.2, s); R.peca(mA, k < .45 ? [3.2, 1.5, .25] : [2.6, .6, .08], [15, 15, 15], { brilho: 1.4, redondo: .8 }); }
}
/* ---------- câmera em terceira pessoa ---------- */
// 0 = primeira pessoa, 1 = de costas, 2 = de frente. A conversa e a morte são sempre em primeira.
const vistaAtual = () => !J.j || J.estado === 'morto' || J.tela?.t === 'troca' ? 0 : J.vista || 0;
function trocarVista() { J.vista = ((J.vista || 0) + 1) % 3; recado(['Primeira pessoa', 'Terceira pessoa', 'Vendo de frente'][J.vista]); }
// Recua a câmera a partir dos olhos, parando antes da parede.
function recuo(o, d, max) {
  for (let s = .1; s <= max; s += .1) for (const [a, b, c] of [[0, 0, 0], [.2, 0, 0], [-.2, 0, 0], [0, .2, 0], [0, -.2, 0], [0, 0, .2], [0, 0, -.2]])
    if (SOLIDO[J.m.get(Math.floor(o[0] + d[0] * s + a), Math.floor(o[1] + d[1] * s + b), Math.floor(o[2] + d[2] * s + c))]) return s - .1;
  return max;
}
function cameraTerceira(c, vista) {
  const o = olho(), f = frente(), s = vista === 1 ? -1 : 1, p = [o[0] + f[0] * s * 4, o[1] + f[1] * s * 4 + .5, o[2] + f[2] * s * 4];
  const d = p.map((v, i) => v - o[i]), n = Math.hypot(...d), dir = d.map(v => v / n), longe = recuo(o, dir, n);
  c.position.set(o[0] + dir[0] * longe, o[1] + dir[1] * longe, o[2] + dir[2] * longe);
  // De costas olha para onde a mira aponta; de frente, para o personagem.
  const k = J.alvo?.t ?? 8, alvo = vista === 1 ? o.map((v, i) => v + f[i] * k) : [o[0], o[1] - .35, o[2]];
  const x = alvo[0] - c.position.x, y = alvo[1] - c.position.y, z = alvo[2] - c.position.z;
  c.rotation.set(Math.atan2(y, Math.hypot(x, z)), Math.atan2(-x, -z), 0); J.recuo = longe;
}
const voltas = a => Math.atan2(Math.sin(a), Math.cos(a));
//@@MODELOS@@
if (typeof TESTE !== 'undefined' && TESTE) queueMicrotask(() => Object.assign(window.T, { usarAparencia, aparenciaValida, soltarPessoa, desenharPessoa, APARENCIA, CORTES, SKINS })); // para os testes do laboratório
function desenharPecas(dt) {
  R.zerar(); abrirModelos(); const t = U.uTempo.value, j = J.j;
  for (const m of J.mobs) {
    if (m.fogo > 0) labaredas(m.p, m.l, m.h, t + m.fase);
    const luz = luzEm([m.p[0], m.p[1] + m.h * .6, m.p[2]]), g = m.dor > 0, e = escalaDe(m); monta(mA, m.p[0], m.p[1] + (m.d.voa ? Math.sin(t * 2 + m.fase) * .06 : 0), m.p[2], m.bote ? m.bote * .3 : 0, m.yaw, 0, e, e, e); const q = Math.min(1, m.anda / 2.2);
    if (ESCULPIDOS[m.t]) { monta(mA, ...m.p, 0, m.yaw, 0, e, e, e); desenharModelo(m, mA, t, dt, luz, g && [1, .22, .18, .4]); continue; }
    for (const [x, y, z, sx, sy, sz, c, red, br, an, fa, eixo] of m.d.pecas) {
      let X = x, Y = y, Z = z, rx = 0, ry = 0, rz = 0;
      if (an === 'perna') { const a = Math.sin(m.fase * 4 + fa * Math.PI) * .75 * q; rx = a; const d = eixo === undefined ? sy * .5 : eixo - y; Z += -Math.sin(a) * d; Y += (1 - Math.cos(a)) * d; } else if (an === 'orelha') rz = -fa * (.25 + Math.sin(t * 2.4 + m.fase) * .08 + q * .18); else if (an === 'asa') rz = fa * (m.chao ? .1 : .9 + Math.sin(t * 30) * .5); else if (an === 'cauda') { ry = Math.sin(t * 3 + m.fase) * .3; X += Math.sin(ry) * (z - .5); }
      else if (an === 'orbita') { const a = t * 1.6 + fa * 1.2566; X = Math.cos(a) * .52; Z = Math.sin(a) * .52; Y += Math.sin(t * 2.2 + fa) * .16; ry = -a; }
      monta(mB, X, Y, Z, rx, ry, rz, sx, sy, sz); mB.premultiply(mA); R.peca(mB, g ? [1, .22, .18] : m.pelado > 0 && (c === C.creme || c === C.menta) ? C.rosa : c, luz, { redondo: red, brilho: (br || 0) + (g ? .4 : 0) });
    }
  }
  for (const o of J.solto) { monta(mA, o.p[0], o.p[1] + .24 + Math.sin(t * 2.6 + o.p[0] * 3) * .05, o.p[2], 0, t * 1.5 + o.p[2], 0, .36, .36, .36); pecaItem(o.s.k, mA.clone(), luzEm([o.p[0], o.p[1] + .3, o.p[2]])); }
  desenharQuedas(); desenharBau(); desenharFogos(t); desenharVida(t);
  for (const r of J.raios) { const de = v3(...r.de), d = v3(...r.ate).sub(de), L = d.length(); if (L < .05) continue; const e = .012 + r.v * .25; mC.compose(de.addScaledVector(d, .5), qA.setFromUnitVectors(v3(1, 0, 0), d.normalize()), vB.set(L, e, e)); R.peca(mC, r.tox ? COR_TOXICO : COR_LASER, [15, 15, 15], { redondo: .6, brilho: 2.2 }); }
  for (const p of J.proj) { monta(mA, ...p.p, t * 9, t * 7, 0, .1, .1, .34); R.peca(mA, C.gelo, [15, 0, 8], { redondo: .2, brilho: 1 }); }
  for (const p of J.part) { const s = p.tam * (1 - (p.t / p.vida) ** 2); monta(mA, ...p.p, 0, p.t * 3, 0, s, s, s); R.peca(mA, p.c, p.brilho ? [8, 4, 4] : luzEm(p.p), { redondo: .5, brilho: p.brilho }); }
  if (!j) desenharPrevia(t, dt);
  if (J.estado === 'menu' || J.estado === 'morto' || !j || J.tela?.t === 'troca') return;
  const s = mao();
  const ferrMao = s && (s.k === 'multi' ? J.modo : itens[s.k].ferr);
  if (J.golpe > (J.golpeAnt || 0) + .01) Som.golpe(ferrMao); J.golpeAnt = J.golpe;
  J.troca = Math.min(1, (J.troca ?? 1) + dt * 5); if (J.kMao !== (s?.k || '')) { J.kMao = s?.k || ''; J.troca = 0; }
  if (FOTO.ativo && FOTO.esconde()) return;
  if (vistaAtual()) return desenharViajante(t, s === naEsquerda() ? null : s, J.atq ? forcaDoGolpe(J.atq) : J.golpe > 0 ? Math.sin((1 - J.golpe) * Math.PI) : 0, dt);
  if (!J.dorme) desenharMaos(t, s);
}

/* ====================== ÍCONES ====================== */
//@@FIGURAS@@
// Já carregadas, para as versões com estrela desenharem por cima.
const figurasImg = Object.fromEntries(Object.entries(FIGURAS).map(([k, u]) => { const i = new Image(); i.src = u; return [k, i]; }));
const icones = {}; const cssDe = c => `rgb(${c.map(v => Math.sqrt(trava(v)) * 255 | 0).join()})`;
function icone(k) {
  if (icones[k]) return icones[k]; if (k.startsWith('ovo_')) return icones[k] = retrato(k.slice(4)); const pedido = k, q = itens[k].q || 0; k = itens[k].base || k;
  const chave = itens[k].ferr ? `${itens[k].ferr}|${itens[k].mat}` : k; if (FIGURAS[chave] && !q) return icones[pedido] = FIGURAS[chave];
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), it = itens[k], b = it.bloco && blocos[it.bloco];
  const f = (cor, ...p) => { c.fillStyle = cor; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }, el2 = (cor, x, y, a, d, r = 0) => { c.fillStyle = cor; c.beginPath(); c.ellipse(x, y, a, d, r, 0, 7); c.fill(); }, tr = (cor, l, ...p) => { c.strokeStyle = cor; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  if (figurasImg[chave]) c.drawImage(figurasImg[chave], 0, 0, 64, 64);
  else if (k === 'lanterna') { tr('#5a4d68', 3, [24, 16], [32, 8], [40, 16]); f('#3b3344', [20, 16], [44, 16], [46, 22], [18, 22]); const g = c.createRadialGradient(32, 36, 2, 32, 36, 17); g.addColorStop(0, '#fff3c4'); g.addColorStop(1, '#ff8a2e'); c.fillStyle = g; c.beginPath(); c.roundRect(20, 22, 24, 28, 7); c.fill(); f('#3b3344', [17, 50], [47, 50], [49, 57], [15, 57]); }
  else if (k === 'multi') {
    c.save(); c.translate(32, 32); c.rotate(-.6); c.translate(-32, -32);
    f('#3a3552', [20, 36], [30, 36], [27, 54], [18, 52]); c.fillStyle = '#dfe4f0'; c.beginPath(); c.roundRect(9, 22, 34, 17, 6); c.fill(); f('#ffb648', [35, 21], [40, 21], [40, 40], [35, 40]);
    f('#8c93ab', [43, 25], [49, 25], [49, 36], [43, 36]); f('#6fc4ff', [49, 26], [62, 30.5], [49, 35]); c.fillStyle = '#6fc4ff'; c.fillRect(15, 25, 14, 4); c.restore();
  }
  else if (k === 'celula') { f('#3a3552', [25, 6], [39, 6], [39, 13], [25, 13]); c.fillStyle = '#dfe4f0'; c.beginPath(); c.roundRect(17, 12, 30, 46, 7); c.fill(); f('#35d6ff', [17, 27], [47, 27], [47, 45], [17, 45]); f('#eaffff', [35, 27], [26, 38], [31, 38], [28, 45], [39, 34], [33, 34]); }
  else if (k === 'porta') { c.drawImage(telas[Nucleo.T.porta_cima], 16, 2, 32, 30); c.drawImage(telas[Nucleo.T.porta], 16, 32, 32, 30); }
  else if (k === 'catre') { f('#6b4636', [6, 20], [12, 20], [12, 52], [6, 52]); f('#6b4636', [52, 30], [58, 30], [58, 52], [52, 52]); f('#a5764e', [8, 38], [56, 38], [56, 46], [8, 46]); f('#f4eefc', [12, 31], [52, 31], [52, 38], [12, 38]); f('#c4566f', [26, 29], [53, 29], [53, 40], [26, 40]); f('#f0b45c', [26, 29], [30, 29], [30, 40], [26, 40]); el2('#ffffff', 18, 29, 7, 5); }
  else if (k === 'placa_vidro') { f('rgba(150,220,235,.45)', [14, 12], [50, 6], [50, 52], [14, 58]); tr('#bfe6ea', 3.5, [14, 12], [50, 6], [50, 52], [14, 58], [14, 12]); tr('rgba(255,255,255,.85)', 3, [21, 34], [34, 17]); tr('rgba(255,255,255,.6)', 2, [28, 40], [44, 20]); }
  else if (k === 'fogueira') { f('#8d93a8', [6, 50], [18, 44], [28, 52], [16, 58]); f('#6f748a', [58, 50], [46, 44], [36, 52], [48, 58]); tr('#8a5f42', 7, [14, 42], [50, 54]); tr('#a4744f', 7, [50, 42], [14, 54]); f('#ff8a3d', [32, 6], [42, 22], [48, 34], [40, 46], [24, 46], [16, 34], [24, 26]); f('#ffd84d', [32, 22], [40, 36], [34, 45], [26, 44], [24, 34]); }
  else if (k === 'bau_grande') { f('#5a3f5e', [4, 22], [60, 22], [60, 50], [4, 50]); f('#755683', [4, 16], [60, 16], [60, 30], [4, 30]); for (const x of [4, 16, 44, 56]) f('#c67b4a', [x, 16], [x + 4, 16], [x + 4, 50], [x, 50]); f('#c67b4a', [4, 29], [60, 29], [60, 33], [4, 33]); el2('#8ff0dc', 32, 33, 6, 6); }
  else if (k.startsWith('degrau_') || k.startsWith('escada_')) { const t = telas[b.tex[1]], peca = (x, y, w, h) => { c.drawImage(t, x, y, w, h, x, y, w, h); c.strokeStyle = 'rgba(16,10,40,.75)'; c.lineWidth = 2.5; c.strokeRect(x, y, w, h); }; peca(6, 34, 52, 22); if (k.startsWith('escada_')) peca(32, 10, 26, 24); }
  else if (k === 'trilho') { tr('#7d553c', 9, [10, 44], [30, 56]); tr('#7d553c', 9, [22, 30], [44, 43]); tr('#7d553c', 9, [36, 17], [56, 29]); tr('#4a4350', 5, [13, 42], [43, 8]); tr('#4a4350', 5, [27, 57], [57, 22]); for (const [x, y] of [[20, 34], [34, 49], [33, 19], [47, 35]]) el2('#d9995f', x, y, 2, 2); }
  else if (k === 'vagonete') { for (const [x, y] of [[22, 17], [33, 13], [44, 18]]) el2('#3a3a46', x, y, 9, 7); f('#7d553c', [8, 22], [56, 22], [48, 46], [16, 46]); tr('#3f281f', 2, [11, 30], [53, 30]); tr('#3f281f', 2, [13, 38], [51, 38]); tr('#2a2632', 6, [17, 22], [22, 46]); tr('#2a2632', 6, [47, 22], [42, 46]); f('#4a4350', [7, 18], [57, 18], [56, 24], [8, 24]); for (const [x, y] of [[18, 29], [20, 39], [46, 29], [44, 39]]) el2('#d9995f', x, y, 2, 2); el2('#2a2632', 21, 49, 8, 8); el2('#2a2632', 43, 49, 8, 8); el2('#d9995f', 21, 49, 3, 3); el2('#d9995f', 43, 49, 3, 3); }
  else if (k === 'cerca') { for (const y of [20, 36]) f('#a5764e', [6, y], [58, y], [58, y + 8], [6, y + 8]); for (const x of [12, 42]) { f('#7c5638', [x, 10], [x + 10, 10], [x + 10, 56], [x, 56]); f('#b98a5c', [x, 10], [x + 4, 10], [x + 4, 56], [x, 56]); } }
  else if (k === 'letreiro') { f('#7c5638', [28, 34], [36, 34], [36, 58], [28, 58]); f('#b98a5c', [8, 10], [56, 10], [56, 36], [8, 36]); tr('#5a3f2c', 3, [15, 19], [49, 19]); tr('#5a3f2c', 3, [15, 27], [40, 27]); }
  else if (k === 'barco') { f('#8a5f42', [4, 30], [60, 30], [50, 50], [14, 50]); f('#b98a5c', [4, 30], [60, 30], [57, 37], [8, 37]); tr('#5a3f2c', 2, [11, 43], [53, 43]); }
  else if (k === 'vara') { tr('#8a5f42', 5, [10, 56], [48, 8]); tr('#f4ead2', 1.5, [48, 8], [52, 42]); el2('#ff6f6a', 52, 46, 6, 7); el2('#f4ead2', 52, 41, 4, 3); tr('#c4566f', 7, [11, 55], [19, 45]); }
  else if (k === 'tesoura') { tr('#e6ebf2', 6, [18, 8], [40, 42]); tr('#c2c9d6', 6, [46, 8], [24, 42]); for (const x of [18, 46]) { c.strokeStyle = '#e88a55'; c.lineWidth = 6; c.beginPath(); c.arc(x, 49, 8, 0, 7); c.stroke(); } el2('#3b3344', 32, 30, 3, 3); }
  else if (k.startsWith('peixe_')) { const m = k === 'peixe_cru' ? '#6fb8d8' : '#c07a3e'; f(m, [46, 32], [60, 18], [58, 46]); el2(m, 28, 32, 23, 13); el2('rgba(255,255,255,.35)', 26, 28, 15, 4); el2('#1c1730', 14, 29, 3, 3); if (k === 'peixe_assado') for (const x of [24, 34]) tr('#6b3c22', 3, [x, 24], [x + 6, 40]); }
  else if (k === 'coroa_veu') { f('#ffc94d', [8, 50], [8, 18], [20, 32], [32, 10], [44, 32], [56, 18], [56, 50]); f('#d89a2a', [8, 42], [56, 42], [56, 50], [8, 50]); el2('#a46cff', 32, 40, 7, 8); el2('#e6d2ff', 30, 37, 2.5, 3); }
  else if (b?.vira) iconeObjeto(c, b);
  else if (b && b.tipo === 2) c.drawImage(telas[b.tex[1]], 6, 4, 52, 56);
  else if (b) { const h = k === 'catre' ? 12 : 30, o = 30 - h; for (const [tx, m, s] of [[b.tex[0], [28 / 64, 14 / 64, -28 / 64, 14 / 64, 32, 4 + o], 0], [b.tex[1], [28 / 64, 14 / 64, 0, h / 64, 4, 18 + o], .34], [b.tex[1], [28 / 64, -14 / 64, 0, h / 64, 32, 32 + o], .14]]) { c.setTransform(...m); c.drawImage(telas[tx], 0, 0, 64, 64); c.fillStyle = `rgba(16,10,40,${s})`; if (k !== 'vidro') c.fillRect(0, 0, 64, 64); } }
  else if (it.ferr || k === 'estilingue') {
    const m = cssDe(COR_MAT[it.mat] || CABO), e = '#1c1730'; c.translate(32, 32); c.rotate(.78);
    const des = (cor, l) => { c.lineJoin = 'round'; c.lineWidth = l; const forma = (cc, fn) => { c.beginPath(); fn(); c.fillStyle = c.strokeStyle = cc; if (l) c.stroke(); else c.fill(); };
      if (k === 'estilingue') { for (const p of [[[0, 26], [0, 4], [-12, -14]], [[0, 4], [12, -14]]]) { c.lineCap = 'round'; c.strokeStyle = l ? e : '#b98a5c'; c.lineWidth = l ? 12 : 7; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } if (!l) tr('#f4ead2', 3, [-12, -14], [0, -6], [12, -14]); return; }
      forma(l ? e : '#a87a50', () => c.roundRect(-3.2, it.ferr === 'esp' ? 12 : -18, 6.4, it.ferr === 'esp' ? 16 : 46, 3));
      forma(l ? e : cor, () => { if (it.ferr === 'pic') { c.moveTo(-25, -8); c.quadraticCurveTo(0, -36, 25, -8); c.quadraticCurveTo(0, -20, -25, -8); } else if (it.ferr === 'mac') { c.moveTo(-6, -24); c.lineTo(8, -26); c.quadraticCurveTo(27, -14, 17, 5); c.quadraticCurveTo(12, -6, -6, -8); } else if (it.ferr === 'pa') c.roundRect(-10, -32, 20, 24, [12, 12, 5, 5]); else if (it.ferr === 'esp') { c.moveTo(-6, 11); c.quadraticCurveTo(-9, -14, 5, -32); c.quadraticCurveTo(9, -10, 6, 11); c.closePath(); c.rect(-11, 9, 22, 5); } else { c.moveTo(-6, -25); c.lineTo(22, -25); c.lineTo(24, -8); c.lineTo(15, -14); c.lineTo(-6, -15); } c.closePath(); }); };
    des(m, 5); des(m, 0); c.globalAlpha = .35; if (it.ferr) tr('#fff', 2, ...(it.ferr === 'esp' ? [[-2, 4], [1, -20]] : it.ferr === 'pa' ? [[-4, -26], [-4, -14]] : [[-4, -21], [10, -20]]));
  } else if (it.veste !== undefined) { const m = cssDe(COR_MAT[it.mat]), s = 'rgba(20,14,44,.35)'; if (it.veste === 0) { c.fillStyle = m; c.beginPath(); c.arc(32, 34, 21, Math.PI, 0); c.lineTo(53, 50); c.lineTo(41, 50); c.lineTo(38, 38); c.lineTo(26, 38); c.lineTo(23, 50); c.lineTo(11, 50); c.fill(); el2('#ffb648', 32, 24, 4, 6); } else if (it.veste === 1) { f(m, [12, 14], [24, 10], [32, 17], [40, 10], [52, 14], [56, 30], [47, 33], [45, 56], [19, 56], [17, 33], [8, 30]); f(s, [32, 17], [45, 30], [45, 56], [32, 56]); el2('#ffb648', 32, 32, 4, 6); } else { f(m, [12, 14], [27, 14], [27, 42], [29, 52], [8, 52], [8, 44], [12, 40]); f(m, [37, 14], [52, 14], [52, 40], [56, 44], [56, 52], [35, 52], [37, 42]); f(s, [12, 14], [27, 14], [27, 20], [12, 20]); f(s, [37, 14], [52, 14], [52, 20], [37, 20]); } }
  else {
    const m = cssDe(COR_ITEM[k]), cl = 'rgba(255,255,255,.4)', es = 'rgba(20,12,40,.35)';
    const bolota = (cor, x, y, rx, ry, g = 0) => { el2(es, x + 1, y + 2, rx, ry, g); el2(cor, x, y, rx, ry, g); el2(cl, x - rx * .35, y - ry * .35, rx * .25, ry * .2, g); };
    if (k === 'cenoura') { tr('#4fae6d', 5, [40, 22], [52, 8]); tr('#4fae6d', 5, [38, 22], [38, 6]); f('#f08a2c', [30, 16], [48, 32], [12, 58]); tr('#b85f14', 2, [28, 36], [36, 40]); }
    else if (k === 'batata') { bolota('#b9854e', 32, 34, 24, 18, -.4); for (const [x, y] of [[24, 30], [38, 40], [40, 26]]) el2(es, x, y, 2.5, 2); }
    else if (k === 'batata_assada') { bolota('#8f5a32', 32, 36, 24, 18, -.4); f('#ffd88a', [18, 36], [30, 30], [46, 26], [36, 40]); }
    else if (k === 'semente_abobora') for (const [x, y, r] of [[22, 24, .5], [42, 30, -.6], [28, 46, .2]]) bolota('#f4e3b0', x, y, 7, 11, r);
    else if (k === 'semente_algodao') for (const [x, y] of [[22, 26], [42, 34], [28, 46]]) { el2('#fff', x, y - 3, 9, 8); bolota('#5a4636', x, y + 2, 6, 8); }
    else if (k === 'abobora') { bolota('#e07a22', 32, 37, 26, 21); for (const x of [-12, 12]) el2('rgba(120,50,0,.35)', 32 + x, 37, 3, 17); tr('#4c7a35', 6, [32, 18], [36, 6]); }
    else if (k === 'algodao') { for (const [x, y, r] of [[22, 30, 13], [42, 30, 13], [32, 18, 13], [32, 38, 13]]) { el2('#cfc8dc', x, y + 2, r, r); el2('#fff', x, y, r, r); } tr('#6f7a48', 5, [32, 48], [32, 60]); }
    else if (k === 'sopa_abobora') { el2('#5a3a2e', 32, 30, 26, 9); c.fillStyle = '#8a5a3c'; c.beginPath(); c.arc(32, 30, 26, 0, Math.PI); c.fill(); el2('#f59a2e', 32, 30, 21, 6); el2('#ffe0a0', 27, 29, 6, 2); }
    else if (k === 'torta') { el2('#9a6230', 32, 40, 28, 15); el2('#e08a2c', 32, 35, 24, 11); for (const x of [16, 28, 40, 50]) el2('#f4c98a', x, 43, 6, 4); el2('#fff1d0', 32, 33, 8, 4); }
    else if (k === 'adubo') { f('#8a6a48', [18, 18], [46, 18], [56, 56], [8, 56]); f('#6b4f34', [22, 8], [42, 8], [38, 18], [26, 18]); el2('#4a3424', 32, 40, 12, 10); el2('#7fd08a', 32, 38, 4, 7, .7); }
    else if (k === 'regador') { f('#d0713f', [16, 24], [44, 24], [42, 54], [18, 54]); tr('#e88a55', 6, [42, 36], [58, 18]); el2('#f0a070', 58, 18, 6, 4, -.7); tr('#a85a30', 5, [20, 24], [30, 10], [40, 24]); f(cl, [20, 28], [26, 28], [27, 50], [22, 50]); }
    else if (k === 'racao') for (const [x, y] of [[20, 44], [34, 46], [47, 42], [27, 32], [41, 30], [33, 20]]) bolota('#b98a4a', x, y, 8, 7);
    else if (k === 'maca') { bolota('#d02c38', 32, 37, 22, 21); tr('#6b4636', 4, [32, 20], [36, 8]); el2('#5cb98a', 44, 13, 9, 5, -.4); }
    else if (k === 'graveto') { tr('#7c5638', 8, [16, 52], [44, 12]); tr(m, 5, [16, 52], [44, 12]); tr(m, 4, [33, 28], [48, 30]); }
    else if (k === 'cobre' || k === 'ferro') { f(m, [18, 16], [46, 16], [58, 34], [46, 50], [18, 50], [6, 34]); f(cl, [18, 16], [46, 16], [40, 26], [24, 26]); f(es, [6, 34], [18, 34], [24, 42], [40, 42], [46, 34], [58, 34], [46, 50], [18, 50]); }
    else if (k === 'diamante') { f('#8fd8f2', [12, 24], [22, 12], [42, 12], [52, 24], [32, 54]); f('#d9f6ff', [12, 24], [52, 24], [32, 54]); f('#ffffff', [22, 12], [42, 12], [36, 24], [28, 24]); f('#a8e4f8', [36, 24], [52, 24], [32, 54]); }
    else if (k === 'prisma') { f(m, [32, 5], [50, 22], [44, 50], [32, 60], [20, 50], [14, 22]); f(cl, [32, 5], [32, 26], [14, 22]); f(es, [32, 26], [50, 22], [44, 50], [32, 60]); }
    else if (k === 'lasca') { f(m, [38, 6], [48, 24], [28, 58], [18, 40]); f(cl, [38, 6], [30, 32], [18, 40]); }
    else if (/bruto|carvao/.test(k)) { f(m, [14, 26], [28, 10], [46, 14], [56, 34], [44, 54], [20, 54], [8, 40]); f(cl, [14, 26], [28, 10], [32, 26], [22, 36]); f(es, [32, 26], [56, 34], [44, 54], [30, 44]); }
    else if (k === 'felpa') for (const [x, y, r] of [[22, 38, 14], [42, 38, 14], [32, 26, 15], [32, 44, 12]]) { el2('#d8ccb0', x, y + 2, r, r); el2(m, x, y, r, r); }
    else if (k === 'couro') { f(m, [16, 10], [28, 16], [38, 14], [50, 10], [50, 24], [44, 34], [52, 52], [36, 48], [26, 50], [12, 54], [18, 36], [12, 24]); f(es, [28, 16], [32, 48], [26, 50]); }
    else if (k.startsWith('tinta_')) { f('#7a5a42', [16, 28], [48, 28], [44, 56], [20, 56]); el2('#5c4030', 32, 28, 17, 6); el2(m, 32, 27, 14, 5); el2(m, 44, 12, 6, 8); el2(cl, 25, 40, 3, 8); }
    else if (k === 'geleia_lume') { el2('rgba(127,246,230,.35)', 32, 36, 24, 22); el2(m, 32, 38, 17, 16); el2('#eafffc', 26, 32, 5, 6); el2('#2a6a7a', 36, 42, 3, 3); }
    else if (k === 'cha_floral' || k === 'tonico_abissal') { f('#cfe6ee', [26, 8], [38, 8], [38, 22], [50, 40], [44, 56], [20, 56], [14, 40], [26, 22]); f(m, [19, 36], [45, 36], [48, 41], [43, 53], [21, 53], [16, 41]); f('#8a5a3c', [25, 4], [39, 4], [39, 11], [25, 11]); el2(cl, 24, 45, 3, 6); }
    else if (k === 'essencia') { el2('rgba(164,108,255,.3)', 32, 34, 24, 25); f(m, [32, 6], [46, 30], [42, 52], [24, 54], [16, 34]); el2('#e6d2ff', 32, 40, 8, 10); }
    else if (k === 'semente') for (const [x, y, r] of [[22, 22, .5], [40, 18, -.4], [32, 36, .2], [18, 46, -.6], [46, 44, .7]]) { el2('#8a6a34', x, y + 2, 5, 8, r); el2(m, x, y, 5, 8, r); }
    else if (k === 'espiga') { tr('#a8823c', 4, [20, 58], [38, 18]); for (let i = 0; i < 6; i++) { el2(m, 24 + i * 3.4 - 6, 42 - i * 6, 4.5, 8, -.4); el2('#ffe09a', 24 + i * 3.4 + 7, 45 - i * 6, 4.5, 8, .9); } }
    else if (k.startsWith('carne')) { el2(es, 33, 38, 25, 17, -.3); el2(m, 32, 34, 25, 17, -.3); el2(k === 'carne_crua' ? '#ffc4bd' : '#c98a5e', 26, 32, 11, 7, -.3); el2('#f4ead2', 25, 33, 4.5, 3, -.3); }
    else if (k === 'bagas') { tr('#3f9c7e', 4, [32, 28], [38, 10]); el2('#5cb98a', 46, 14, 10, 5, -.4); for (const [x, y] of [[22, 34], [42, 34], [32, 48]]) { el2('#8c1f5e', x, y, 11, 11); el2('#ff86b4', x - 3, y - 4, 4, 3); } }
    else if (k === 'pao') { el2('#9a6230', 32, 38, 27, 16); el2(m, 32, 35, 26, 15); for (const x of [20, 32, 44]) tr('#fbe0a8', 4, [x - 4, 40], [x + 3, 28]); }
    else if (k === 'cogu_assado') { tr('#8a5f42', 4, [12, 58], [44, 22]); el2('#eed9ad', 40, 34, 9, 8); el2('#7a4520', 36, 26, 20, 13, -.6); el2(m, 34, 24, 17, 10, -.6); }
    else if (k === 'pao_recheado') { el2('#9a6230', 32, 40, 27, 15); el2(m, 32, 37, 26, 14); el2('#5a3418', 32, 32, 19, 7); for (const x of [22, 34, 44]) el2('#c8894a', x, 30, 7, 5); }
    else if (k === 'carga_toxica') { f('#8a5a3c', [22, 8], [42, 8], [42, 18], [22, 18]); f('#c67b4a', [20, 18], [44, 18], [44, 54], [20, 54]); f(m, [25, 24], [39, 24], [39, 48], [25, 48]); el2('#e8ffb0', 29, 30, 3, 5); f('#8a5a3c', [22, 54], [42, 54], [38, 60], [26, 60]); }
    else if (k === 'ensopado') { el2('#5a3a2e', 32, 30, 26, 9); c.fillStyle = '#8a5a3c'; c.beginPath(); c.arc(32, 30, 26, 0, Math.PI); c.fill(); el2(m, 32, 30, 21, 6); el2('#2bb7c9', 26, 28, 6, 3); el2('#c93a7e', 40, 30, 4, 3); }
    else { f('#d7ecff', [26, 8], [38, 8], [38, 22], [52, 46], [46, 58], [18, 58], [12, 46], [26, 22]); f(m, [21, 34], [43, 34], [49, 47], [44, 55], [20, 55], [15, 47]); el2('#ffd0e0', 26, 44, 4, 5); f('#8a5a3c', [24, 4], [40, 4], [40, 11], [24, 11]); }
  }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  for (let i = 0; i < q; i++) { c.fillStyle = '#ffd34d'; c.strokeStyle = '#3a2a10'; c.lineWidth = 2; c.beginPath(); for (let a = 0; a < 10; a++) { const r = a % 2 ? 4 : 9, g = a * Math.PI / 5 - Math.PI / 2; c.lineTo(54 - i * 17 + Math.cos(g) * r, 11 + Math.sin(g) * r); } c.closePath(); c.stroke(); c.fill(); }
  return icones[pedido] = cv.toDataURL();
}

/* ====================== INTERFACE ====================== */
let cursor = null, grupo = 'Básico';
function estado(e) { J.estado = e; document.body.dataset.estado = e; if (e !== 'jogo') { fecharRoda(false); J.tiro = null; J.tecla = {}; J.rato = [false, false, false]; } }
let tRec; function recado(t) { const r = $('#recado'); r.textContent = t; r.classList.add('on'); clearTimeout(tRec); tRec = setTimeout(() => r.classList.remove('on'), 3200); }
const aviso = t => { $('#erroMenu').textContent = t; };
const sinal = (s, vazio = '') => s ? `${s.k}|${s.n}|${s.d ?? ''}|${s.mk ?? ''}|${Math.round(s.c ?? -1)}` : vazio;
const EQUIP_ICO = { Elmo: '<path d="M4 14a8 8 0 0 1 16 0v5h-5v-5H9v5H4z"/>', Peito: '<path d="M8 4l4 2 4-2 5 4-3 4v8H6v-8L3 8z"/>', Botas: '<path d="M5 4h5v11l2 3v2H3v-4l2-2zM14 4h5v10l2 2v4h-7z"/>', Luz: '<path d="M9 3h6M12 3v3M7 9l2-3h6l2 3v9l-2 3H9l-2-3zM10 11h4v6h-4z"/>' };
function pintarEspaco(e, s, vazio = '') {
  const g = sinal(s, vazio); if (e.dataset.g === g) return; e.dataset.g = g;
  e.dataset.rotulo = vazio; e.innerHTML = s ? `<img src="${icone(s.k)}" alt="" draggable="false">${s.n > 1 ? `<b>${s.n}</b>` : ''}${s.mk ? `<u>${Nucleo.MK[s.mk]}</u>` : ''}${s.d !== undefined && s.d < itens[s.k].dur ? `<i style="--d:${s.d / itens[s.k].dur}"></i>` : ''}${s.k === 'celula' ? `<i style="--d:${(s.c || 0) / BAT}"></i>` : ''}` : EQUIP_ICO[vazio] ? `<svg viewBox="0 0 24 24" aria-label="${vazio}">${EQUIP_ICO[vazio]}</svg>` : vazio ? `<em>${vazio}</em>` : ''; e.classList.toggle('gasta', !!s && s.d !== undefined && s.d <= itens[s.k].dur * .12); e.setAttribute('aria-label', s ? `${itens[s.k].n}, ${s.n}` : vazio || 'Espaço vazio');
}
const LISTAS = { inv: () => J.j.inv, mao2: () => J.j.mao2, veste: () => J.j.veste, cont: () => J.cont.get(J.tela.k)?.slots || [] };
let busca = '', soPosso = false;
const ROTULO = { mao2: ['Luz'], veste: ['Elmo', 'Peito', 'Botas'], forno: ['Entrada', 'Fogo', 'Saída', 'Entrada', 'Saída'], ger: ['Fogo', 'Célula'] };
const aceitaEm = (l, i) => l === 'mao2' ? k => k === 'lanterna' : l === 'veste' ? k => itens[k].veste === i : l === 'cont' && J.tela.t === 'forno' ? k => i === 0 || i === 3 ? Nucleo.aceitaForno(J.cont.get(J.tela.k), k) : i === 1 ? !!Nucleo.QUEIMA[k] : false : l === 'cont' && J.tela.t === 'ger' ? k => i === 0 ? Nucleo.GERADOR[tipoGerador(J.tela.k)]?.item === k : k === 'celula' : l === 'cont' ? k => k !== 'multi' : () => true;
const espacos = (l, a, b, c = '') => `<div class="grade ${c}">${Array.from({ length: b - a }, (_, i) => `<button class="esp" data-l="${l}" data-i="${a + i}"></button>`).join('')}</div>`;
function abrirTela(t, k) {
  document.body.classList.remove('emDialogo');
  J.tela = { t, k }; estado('tela'); document.exitPointerLock?.(); grupo = 'Básico'; busca = ''; soPosso = false; if (emFrentes('tela', t, k)) return;
  if (t === 'diario') return telaDiario(); if (t === 'mapa') return telaMapa(); if (t === 'placa') return telaPlaca(k); if (t === 'criativo') return telaConstrutor(); if (t === 'troca') return telaTroca(k);
  const vagas = t === 'bau' ? J.cont.get(k).slots.length : 0;
  const fogueira = t === 'forno' && J.cont.get(k).fogueira;
  const lado = t === 'bau' ? `<h3>${vagas > 24 ? 'Baú grande' : 'Baú pequeno'} <small>${vagas} espaços</small></h3>${espacos('cont', 0, vagas, vagas > 24 ? '' : 'c6')}<div class="acoes"><button class="mini" data-acao="pegar">Pegar tudo</button><button class="mini" data-acao="guardar">Guardar a mochila</button><button class="mini" data-acao="arrumar">Organizar baú</button></div>`
    : t === 'forno' ? (J.cont.get(k).fab ? abasFab('refinar') : '') + telaForno(fogueira ? marcaDe(k.split(',').map(Number)) : null, J.cont.get(k).mk2)
    : t === 'fab' ? abasFab('criar') + '<div id="aba"></div>'
    : t === 'ger' ? telaGerador(k)
    : `<nav class="abas"><button data-aba="criar" class="on">${t === 'bancada' ? 'Fabricar' : 'Criar'}</button><button data-aba="talentos">Talentos<sup hidden></sup></button></nav><div id="aba"></div>`;
  $('#tela').innerHTML = `<div class="painel${vagas > 24 ? ' largo' : ''}"><header class="topo-tela"><h2><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5a3 3 0 0 1 6 0M6 21V10a6 6 0 0 1 12 0v11zM9 14h6v4H9zM6 12H4v6h2M18 12h2v6h-2"/></svg>${fogueira ? 'Fogueira' : { bau: 'Baú', forno: J.cont.get(k)?.fab ? 'Fabricador' : J.cont.get(k)?.mk2 ? 'Refinador Mk II' : 'Processador', bancada: 'Bancada de criação', fab: 'Fabricador', ger: t === 'ger' && itens['ger_' + tipoGerador(k)].n }[t] || 'Mochila'}</h2><span><kbd>Shift</kbd> + clique move rápido · <kbd>E</kbd> fecha</span><button class="mini" data-acao="mapa">Mapa</button><button class="mini" data-acao="diario">Diário</button><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header>
    <section class="mochila"><div class="perfil"><div class="equip">${espacos('veste', 0, 3, 'contents')}${espacos('mao2', 0, 1, 'contents')}</div><div class="ficha"></div></div>
    <h3>Itens <small id="ocupado"></small><button class="mini" data-acao="organizar">Organizar</button></h3>${espacos('inv', BARRA, ESPACOS)}<h3>Barra rápida</h3>${espacos('inv', 0, BARRA, 'barra')}</section><section class="lado">${lado}</section></div>`;
  if ($('#aba')) aba(t === 'fab' && !estagio() ? 'traje' : 'criar'); atualizarTela();
}
function telaForno(marca, mk2) {
  const linha = (a, b) => `<div class="vaga">${espacos('cont', a, a + 1)}<small>Entrada</small></div>
    <div class="medidor"><div class="anel">${svgIcone(0)}<b></b></div></div>
    <div class="vaga">${espacos('cont', b, b + 1, 'saida')}<small>Pronto</small></div>`;
  return `<div class="forja${mk2 ? ' mk2' : ''}">${linha(0, 2)}${mk2 ? linha(3, 4) : ''}
    <div class="seta"><i></i></div><p class="estado" role="status"></p>
    <div class="combustivel">${espacos('cont', 1, 2)}<div><small>Combustível</small><div class="brasa"><i></i></div><small class="resta"></small></div></div></div>
    <h3>Fundir da mochila</h3><div class="fichas" data-vaga="0"></div><h3>Acender com</h3><div class="fichas" data-vaga="1"></div>
    ${marca ? `<h3>Marcação na bússola e no mapa</h3><div class="marcacao"><input id="nomeFogo" maxlength="24" value="${esc(marca.nome)}" aria-label="Nome da fogueira" autocomplete="off">
      <div class="cores">${CORES.map((c, i) => `<button data-cor="${i}" style="--c:${c}" class="${marca.cor === i ? 'on' : ''}" aria-label="Cor ${i + 1}"></button>`).join('')}</div>
      <div class="simbolos" style="color:${CORES[marca.cor]}">${ICONES.map((_, i) => `<button data-icone="${i}" class="${marca.icone === i ? 'on' : ''}" aria-label="${['Chama', 'Casa', 'Mina', 'Estrela'][i]}">${svgIcone(i)}</button>`).join('')}</div></div>` : '<p class="dica">Continua funcionando com a tela fechada.</p>'}`;
}
function atualizarForno() {
  const c = J.cont.get(J.tela.k), comb = c.slots[1], aceso = c.fogo > 0, vel = c.mk2 ? Nucleo.VEL_MK2 : 1;
  const linhas = [[0, 2, c.prog], [3, 4, c.prog2]].slice(0, c.mk2 ? 2 : 1).map(([a, b, p]) => { const e = c.slots[a], s = c.slots[b], r = e && Nucleo.aceitaForno(c, e.k) && Nucleo.FUSAO[e.k]; return { e, r, pct: (p || 0) / Nucleo.T_FUSAO, p: p || 0, travado: r && s && (s.k !== r[0] || s.n >= itens[s.k].max) }; });
  $('.brasa i').style.width = (c.total ? c.fogo / c.total * 100 : 0) + '%'; $('.forja').classList.toggle('aceso', aceso);
  document.querySelectorAll('.anel').forEach((el, i) => { const l = linhas[i]; el.style.setProperty('--v', l.pct); el.querySelector('b').textContent = l.pct ? Math.floor(l.pct * 100) + '%' : ''; });
  $('.seta i').style.width = linhas[0].pct * 100 + '%';
  $('.resta').textContent = aceso ? `queima por mais ${Math.ceil(c.fogo)} s` : comb ? 'pronto para acender' : 'vazio';
  const frase = ({ e, r, p, travado }) => travado ? 'Retire o que está pronto para continuar.' : !e ? 'Escolha o que fundir.' : !r ? (c.fogueira && Nucleo.FUSAO[e.k] ? 'A fogueira não refina isso: use a refinaria.' : 'Isso não funde.') : !aceso && !comb ? 'Falta combustível.' : `Virando ${itens[r[0]].n.toLowerCase()} · ${e.n} na fila, cerca de ${Math.ceil((e.n * Nucleo.T_FUSAO - p) / vel)} s`;
  const ocupadas = linhas.filter(l => l.e); $('.estado').textContent = (ocupadas.length ? ocupadas : linhas.slice(0, 1)).map(frase).join(' | ');
  document.querySelectorAll('.fichas').forEach(d => {
    const v = +d.dataset.vaga, tab = v ? Nucleo.QUEIMA : Nucleo.FUSAO, html = Object.keys(tab).filter(k => contar(J.j.inv, k) && (v || Nucleo.aceitaForno(c, k))).map(k => `<button data-poe="${v}|${k}"><img src="${icone(k)}" alt=""><span>${itens[k].n}<small>${v ? tab[k] + ' s' : '→ ' + itens[tab[k][0]].n}</small></span><b>${contar(J.j.inv, k)}</b></button>`).join('') || `<p class="dica">${v ? 'Sem carvite nem madeira na mochila.' : 'Nada para fundir na mochila.'}</p>`;
    if (d.dataset.h !== html) { d.dataset.h = html; d.innerHTML = html; }
  });
}
// Leva da mochila para a vaga tudo o que couber; o que estava lá volta para a mochila.
function porNoForno(vaga, k) {
  const forno = J.cont.get(J.tela.k), c = forno.slots;
  // No Mk II o material vai para a linha que já o funde, ou para a primeira livre.
  if (forno.mk2 && vaga === 0) vaga = c[0]?.k === k ? 0 : c[3]?.k === k ? 3 : !c[0] ? 0 : !c[3] ? 3 : 0;
  if (c[vaga] && c[vaga].k !== k) { const r = guardar(J.j.inv, c[vaga]); if (r) { c[vaga].n = r; return; } c[vaga] = null; }
  for (let i = 0; i < J.j.inv.length; i++) { const s = J.j.inv[i]; if (!s || s.k !== k) continue; const r = guardar(c, s, vaga, vaga + 1); if (r) { s.n = r; break; } J.j.inv[i] = null; }
  efeito('mover'); J.mudou = true; atualizarTela();
}
const estagio = () => J.criativo ? 3 : J.j.fab || 0;
const usaHtml = usa => Object.entries(usa).map(([k, q]) => `<span data-k="${k}" data-q="${q}"><img src="${icone(k)}" alt="">${itens[k].n} <b></b></span>`).join('');
// Reparos do fabricador e melhorias dos módulos.
function htmlTraje() {
  const j = J.j, f = estagio(), r = Nucleo.REPAROS[f];
  const reparo = r ? `<div class="obra"><small>Reparo ${f + 1} de ${Nucleo.REPAROS.length}</small><strong>${r.n}</strong><p>${r.libera}</p><span class="usa">${usaHtml(r.usa)}</span><button data-reparo>Consertar</button></div>` : `<div class="obra pronta"><strong>Fabricador consertado</strong><p>Tudo liberado. Quebre-o para levar à sua base.</p></div>`;
  const mods = Object.entries(Nucleo.MODULOS).map(([m, nome]) => { const n = j.mod[m], p = Nucleo.MELHORIA[n + 1], falta = p && p.estagio > f; if (m === 'las' && f < 2) return `<div class="modulo"><strong>${nome}</strong><span class="usa"><span>Pede o reparo 2</span></span></div>`; return `<div class="modulo"><strong>${nome}<em>Mk ${Nucleo.MK[n]}</em></strong>${p ? `<span class="usa">${falta ? `<span>Pede o reparo ${p.estagio}</span>` : usaHtml(p.usa)}</span><button data-mod="${m}" ${falta ? 'data-preso' : ''}>Mk ${Nucleo.MK[n + 1]}</button>` : '<span class="usa"><span>No máximo</span></span>'}${m === 'pic' ? escadaBroca(n) : ''}<span class="ganho">${GANHO[m]}</span></div>`; }).join('');
  const pecas = j.veste.map((v, i) => { if (!v) return ''; const n = v.mk || 1, p = Nucleo.BLINDAGEM[n + 1], falta = p && p.estagio > f; return `<div class="modulo"><strong>${itens[v.k].n}<em>Mk ${Nucleo.MK[n]}</em></strong>${p ? `<span class="usa">${falta ? `<span>Pede o reparo ${p.estagio}</span>` : usaHtml(p.usa)}</span><button data-armadura="${i}" ${falta ? 'data-preso' : ''}>Mk ${Nucleo.MK[n + 1]}</button>` : '<span class="usa"><span>No máximo</span></span>'}</div>`; }).join('');
  const q = Nucleo.REFINO, mk2 = (j.refino || 1) > 1, refino = `<div class="modulo"><strong>Refinaria<em>Mk ${mk2 ? 'II' : 'I'}</em></strong>${mk2 ? '<span class="usa"><span>Duas linhas, 20% mais rápida</span></span>' : f < q.estagio ? `<span class="usa"><span>Pede o reparo ${q.estagio}</span></span>` : `<span class="usa">${usaHtml(q.usa)}</span><button data-refino>Mk II</button>`}</div>`;
  return `<div class="traje">${reparo}<h4>Refinaria</h4>${refino}<h4>Multiferramenta</h4>${mods}<h4>Armadura vestida</h4>${pecas || '<p class="dica">Vista uma peça de armadura para reforçá-la.</p>'}</div>`;
}
const abasFab = on => `<nav class="abas">${[['criar', 'Fabricar'], ['refinar', 'Refinar'], ['traje', 'Traje'], ['talentos', 'Talentos<sup hidden></sup>']].map(([k, n]) => `<button data-aba="${k}" class="${k === on ? 'on' : ''}">${n}</button>`).join('')}</nav>`;
// A refinaria é a tela de forno do fabricador, com as mesmas abas em cima.
function trocarAba(n) {
  const { t, k } = J.tela;
  if (n === 'refinar' && estagio() >= 2) {
    if (t === 'forno') return;
    if (!J.cont.has(k)) J.cont.set(k, { t: 'forno', fab: true, slots: [null, null, null], fogo: 0, total: 0, prog: 0, xp: 0 });
    // A melhoria é do traje: vale para o fabricador onde quer que ele seja montado.
    const c = J.cont.get(k); if ((J.j.refino || 1) > 1 && !c.mk2) Object.assign(c, { mk2: true, prog2: 0, slots: [...c.slots, null, null] });
    fecharTela(); Som.forja(); return abrirTela('forno', k);
  }
  if (t === 'forno') { fecharTela(); abrirTela('fab', k); }
  aba(n);
}
function aba(n) {
  document.querySelectorAll('.abas button').forEach(b => b.classList.toggle('on', b.dataset.aba === n)); const a = $('#aba'); J.tela.aba = n;
  if (n === 'refinar') a.innerHTML = '<p class="dica">Religue a refinaria na aba Traje (reparo 2) para fundir minérios.</p>';
  else if (n === 'traje') a.innerHTML = htmlTraje();
  else if (n === 'talentos') a.innerHTML = `<div class="pontos"></div><div class="tal">${Object.entries(TAL).map(([k, [nome, ic, d]]) => `<div class="cartao" data-cartao="${k}"><img src="${k === 'jato' ? ICO_JATO : icone(ic)}" alt=""><strong>${nome}</strong><small>${d}</small><div class="valor"></div><div class="pips">${'<i></i>'.repeat(5)}</div><button data-tal="${k}"></button></div>`).join('')}</div>`;
  else {
    a.innerHTML = `<div class="busca"><input id="busca" type="search" placeholder="Buscar receita" autocomplete="off" aria-label="Buscar receita"><button data-acao="filtro">Só o que posso fazer</button></div><div class="grupos"></div><div class="receitas"></div>${J.tela.t === 'fab' ? (estagio() >= 3 ? '' : '<p class="dica">A aba Traje conserta o fabricador e libera mais receitas.</p>') : J.tela.t === 'bancada' ? '' : '<p class="dica">Faça a bancada de criação (4 tábuas) ou use o fabricador da cápsula.</p>'}`;
    $('#busca').value = busca; $('#busca').addEventListener('input', e => { busca = e.target.value; listarReceitas(); }); listarReceitas();
  }
  atualizarTela();
}
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Com busca preenchida, procura em todos os grupos; sem busca, mostra o grupo escolhido.
// Baús a até 8 blocos também servem de estoque para fabricar e melhorar.
const ALCANCE_BAU = 8;
function bausPerto() {
  const j = J.j, lista = [];
  for (const [k, c] of J.cont) { if (c.t !== 'bau') continue; const [x, y, z] = k.split(',').map(Number); if (Math.hypot(x + .5 - j.p[0], y + .5 - j.p[1], z + .5 - j.p[2]) <= ALCANCE_BAU && /^bau/.test(blocos[J.m.get(x, y, z)].k)) lista.push(c.slots); }
  return lista;
}
const emEstoque = (k, baus = bausPerto()) => [J.j.inv, ...baus].reduce((n, l) => n + contar(l, k), 0);
const temTudo = (usa, baus = bausPerto()) => Object.entries(usa).every(([k, q]) => emEstoque(k, baus) >= q);
// Gasta primeiro o que está na mochila e completa com os baús.
function consumir(usa) { const baus = bausPerto(); for (const k in usa) { let falta = usa[k]; for (const l of [J.j.inv, ...baus]) if (falta) falta = tirar(l, k, falta); } }
function listarReceitas() {
  const pode = r => r.em === 'mao' || J.tela.t === 'bancada' || (J.tela.t === 'fab' && r.estagio <= estagio()), gs = [...new Set(receitas.filter(r => pode(r) && !r.oculta).map(r => r.grupo))]; if (!gs.includes(grupo)) grupo = gs[0];
  $('.grupos').innerHTML = gs.map(g => `<button data-grupo="${g}" class="${g === grupo && !busca ? 'on' : ''}">${g}</button>`).join('');
  const b = semAcento(busca.trim());
  $('.receitas').innerHTML = receitas.map((r, i) => pode(r) && (!r.oculta || temTudo(r.usa)) && (b ? semAcento(itens[r.k].n).includes(b) : r.grupo === grupo) ? `<button class="rec" data-r="${i}"><img src="${icone(r.k)}" alt=""><span><strong>${itens[r.k].n}${r.n > 1 ? ` <small>× ${r.n}</small>` : ''}</strong><span class="usa">${usaHtml(r.usa)}</span></span><i>Criar</i></button>` : '').join('') || '<p class="dica">Nenhuma receita com esse nome.</p>';
  const n = bausPerto().length; if (n) $('.receitas').insertAdjacentHTML('afterbegin', `<p class="dica estoque">Contando ${n} baú${n > 1 ? 's' : ''} por perto.</p>`);
  atualizarTela();
}
// Junta pilhas e ordena a mochila (a barra rápida fica como está) ou um baú inteiro.
function organizar(inv = J.j.inv, de = BARRA) {
  const ordem = Object.keys(itens), l = inv.slice(de).filter(Boolean).sort((a, b) => ordem.indexOf(a.k) - ordem.indexOf(b.k) || b.n - a.n);
  inv.fill(null, de); for (const s of l) guardar(inv, s, de);
}
function acaoTela(a) {
  const j = J.j;
  if (a === 'fechar') { fecharTela(); travar(); return; }
  if (a === 'diario' || a === 'mapa') { fecharTela(); abrirTela(a); return; }
  if (a === 'organizar') organizar();
  else if (a === 'arrumar') organizar(LISTAS.cont(), 0);
  else if (a === 'filtro') soPosso = !soPosso;
  else { const c = LISTAS.cont(), [de, para, i0] = a === 'pegar' ? [c, j.inv, 0] : [j.inv, c, BARRA]; for (let i = i0; i < de.length; i++) if (de[i] && de[i].k !== 'multi') { const r = guardar(para, de[i]); if (r) de[i].n = r; else de[i] = null; } }
  efeito('mover'); J.mudou = true; atualizarTela();
}
function atualizarTela() {
  if (!J.tela || ['diario', 'mapa', 'placa', 'criativo', 'troca'].includes(J.tela.t)) return; const j = J.j;
  document.querySelectorAll('#tela .esp').forEach(e => { const l = e.dataset.l, i = +e.dataset.i; pintarEspaco(e, LISTAS[l]()[i], (l === 'veste' || l === 'mao2' ? ROTULO[l] : l === 'cont' && J.tela.t === 'forno' ? ROTULO.forno : l === 'cont' && J.tela.t === 'ger' ? ROTULO.ger : [])[i]); });
  pintarEspaco($('#cursor'), cursor); const def = j.veste.reduce((s, v) => s + Nucleo.defesaDe(v), 0);
  const it = mao()?.k === 'multi' ? Nucleo.ferramenta(j.mod, 'esp') : mao() && itens[mao().k], dano = (it?.ferr ? it.dano : 1) * (1 + bonus('forca', .06)), linha = (n, v) => `<span><i style="color:${ICO_FICHA[n]?.[1]}">${ICO_FICHA[n]?.[0] || ''}</i>${n}<b>${v}</b></span>`;
  const ficha = `<span class="nivel" style="--v:${(j.xp / xpPara(j.nivel)).toFixed(2)}">Nível ${j.nivel}<b>${Math.floor(j.xp)} de ${xpPara(j.nivel)} XP</b></span>` + linha('Vida', `${Math.ceil(j.vida)}/${vidaMax()}`) + linha('Fome', `${Math.ceil(j.fome)}/20`) + linha('Proteção', `${Math.round(Math.min(.75, def * .055) * 100)}%`) + linha('Dano', +dano.toFixed(1)) + linha('Vencidas', j.abates) + linha('Talentos', j.pontos ? `<mark>${j.pontos} livre${j.pontos > 1 ? 's' : ''}</mark>` : 'em dia');
  const f = $('.ficha'); if (f.dataset.h !== ficha) { f.dataset.h = ficha; f.innerHTML = ficha; }
  $('#ocupado').textContent = `${j.inv.slice(BARRA).filter(Boolean).length} de ${ESPACOS - BARRA}`;
  const baus = bausPerto();
  document.querySelectorAll('.rec').forEach(e => { const r = receitas[e.dataset.r]; e.disabled = !temTudo(r.usa, baus); e.hidden = soPosso && e.disabled; e.querySelectorAll('[data-k]').forEach(q => { const n = emEstoque(q.dataset.k, baus); q.classList.toggle('falta', n < q.dataset.q); q.querySelector('b').textContent = `${Math.min(n, 999)}/${q.dataset.q}`; }); });
  const tr = $('.traje'); if (tr) tr.querySelectorAll('.obra, .modulo').forEach(e => { let ok = true; e.querySelectorAll('[data-k]').forEach(q => { const n = emEstoque(q.dataset.k, baus), falta = n < q.dataset.q; ok &&= !falta; q.classList.toggle('falta', falta); q.querySelector('b').textContent = `${Math.min(n, 999)}/${q.dataset.q}`; }); const b = e.querySelector('button'); if (b) b.disabled = !ok || 'preso' in b.dataset; });
  $('[data-acao=filtro]')?.classList.toggle('on', soPosso);
  const sup = $('.abas sup'); if (sup) { sup.hidden = !j.pontos; sup.textContent = j.pontos; }
  const pt = $('.pontos'); if (pt) pt.innerHTML = `<b>${j.pontos}</b>${j.pontos === 1 ? 'ponto disponível' : 'pontos disponíveis'} · cada nível dá 1`;
  document.querySelectorAll('.cartao').forEach(e => { const k = e.dataset.cartao, [, , , pct, extra] = TAL[k], n = tal(k), b = e.querySelector('button'); e.classList.toggle('ativo', n > 0); e.querySelector('.valor').innerHTML = `${pct(n)}<small>${extra(n)}</small>`; e.querySelectorAll('.pips i').forEach((p, i) => p.classList.toggle('on', i < n)); b.disabled = !j.pontos || n >= 5; b.textContent = n >= 5 ? 'Nível máximo' : `Melhorar para ${pct(n + 1)}`; e.title = `Nível ${n} de 5`; });
  if (J.tela.t === 'forno') { if (!J.cont.get(J.tela.k)) return fecharTela(); atualizarForno(); }
  if (J.tela.t === 'ger') atualizarGerador();
  if (J.tela?.t === 'bau' && !J.cont.has(J.tela.k)) fecharTela();
}
function fecharTela() { if (cursor) { const r = guardar(J.j.inv, cursor); if (r) soltar({ ...cursor, n: r }, olho()); cursor = null; } J.tela = null; document.body.classList.remove('emDialogo'); if (J.bau) J.bau.alvo = 0; $('#tela').innerHTML = ''; $('#dica').hidden = true; pintarEspaco($('#cursor'), null); estado('jogo'); }
function colherForno(c) { if (c.xp >= 1) { ganhar(Math.floor(c.xp)); c.xp = 0; } }
$('#tela').addEventListener('mousedown', e => {
  const b = e.target.closest('.esp'); if (!b || !b.dataset.l) return; e.preventDefault(); const l = b.dataset.l, i = +b.dataset.i, L = LISTAS[l](), s = L[i], forno = l === 'cont' && J.tela.t === 'forno';
  if (e.shiftKey && s && !cursor) {
    // Transferência rápida: mochila <-> recipiente, vestir, ou barra <-> mochila.
    const c = LISTAS.cont(), it = itens[s.k]; let r = s.n;
    if (l !== 'inv') r = guardar(J.j.inv, s); else if (J.tela.t === 'bau') r = s.k === 'multi' ? s.n : guardar(c, s); else if (J.tela.t === 'forno' && (Nucleo.FUSAO[s.k] || Nucleo.QUEIMA[s.k])) { const p = Nucleo.FUSAO[s.k] && !(s.k.startsWith('tronco') && c[0]) ? (J.cont.get(J.tela.k).mk2 && c[0] && c[0].k !== s.k ? 3 : 0) : 1; r = guardar(c, s, p, p + 1); } else if (J.tela.t === 'ger' && (s.k === 'celula' || s.k === Nucleo.GERADOR[tipoGerador(J.tela.k)]?.item)) { const p = s.k === 'celula' ? 1 : 0; r = guardar(c, s, p, p + 1); } else if (J.tela.t === 'ger') r = i < BARRA ? guardar(L, s, BARRA) : guardar(L, s, 0, BARRA); else if (it.veste !== undefined && !J.j.veste[it.veste]) { J.j.veste[it.veste] = s; r = 0; } else r = i < BARRA ? guardar(L, s, BARRA) : guardar(L, s, 0, BARRA);
    if (r) s.n = r; else L[i] = null; if (forno && (i === 2 || i === 4) && !r) colherForno(J.cont.get(J.tela.k));
  } else { const antes = cursor?.n || 0; cursor = clicar(L, i, cursor, e.button === 2, aceitaEm(l, i)); if (forno && (i === 2 || i === 4) && (cursor?.n || 0) > antes) colherForno(J.cont.get(J.tela.k)); }
  efeito('mover'); J.mudou = true; atualizarTela();
});
$('#tela').addEventListener('click', e => {
  const q = s => e.target.closest(s), po = q('[data-poe]'), cr = q('[data-cor]'), ic = q('[data-icone]'), fc = q('[data-foco]'), zm = q('[data-zoom]'), mn = q('[data-mini]');
  if (mn) { const [k, v] = mn.dataset.mini.split(':'); return ajustarMini(k, +v); }
  if (po) { const [v, k] = po.dataset.poe.split('|'); return porNoForno(+v, k); }
  if (cr || ic) { const f = marcaDe(J.tela.k.split(',').map(Number)); if (cr) f.cor = +cr.dataset.cor; else f.icone = +ic.dataset.icone; J.mudou = true; efeito('opcao');
    document.querySelectorAll('[data-cor]').forEach(b => b.classList.toggle('on', +b.dataset.cor === f.cor)); document.querySelectorAll('[data-icone]').forEach(b => b.classList.toggle('on', +b.dataset.icone === f.icone)); $('.simbolos').style.color = CORES[f.cor]; return; }
  if (fc) { J.tela.centro = fc.dataset.foco.split(',').map(Number); return desenharMapa(); }
  if (zm) { const z = +zm.dataset.zoom; if (z) J.tela.zoom = trava(J.tela.zoom + z, 0, 2); else J.tela.centro = [J.j.p[0], J.j.p[2]]; return desenharMapa(); }
  const r = q('.rec'), a = q('[data-aba]'), g = q('[data-grupo]'), t = q('[data-tal]'), ac = q('[data-acao]'), j = J.j;
  const md = q('[data-mod]'), rp = q('[data-reparo]'), ar = q('[data-armadura]');
  if (q('[data-refino]')) { const usa = Nucleo.REFINO.usa; if (!temTudo(usa)) return; consumir(usa); j.refino = 2; recado('A refinaria do fabricador agora é Mk II'); Som.martelo(); J.mudou = true; return aba('traje'); }
  if (ar) {
    const v = j.veste[+ar.dataset.armadura], custo = v && Nucleo.BLINDAGEM[(v.mk || 1) + 1]?.usa; if (!custo || !temTudo(custo)) return;
    consumir(custo); v.mk = (v.mk || 1) + 1; v.d = itens[v.k].dur; // o reforço também conserta a peça
    recado(`${itens[v.k].n} agora é Mk ${Nucleo.MK[v.mk]}`); Som.martelo(); J.mudou = true; return aba('traje');
  }
  if (md || rp) {
    const m = md?.dataset.mod, custo = rp ? Nucleo.REPAROS[estagio()]?.usa : Nucleo.MELHORIA[j.mod[m] + 1]?.usa; if (!custo || !temTudo(custo)) return;
    consumir(custo);
    if (rp) { j.fab++; recado(`${Nucleo.REPAROS[j.fab - 1].n}: feito`); } else { j.mod[m]++; recado(`${Nucleo.MODULOS[m]} agora é Mk ${Nucleo.MK[j.mod[m]]}`); }
    Som.martelo(); j.feitos++; J.mudou = true; return aba('traje');
  }
  if (ac) acaoTela(ac.dataset.acao); else if (a) trocarAba(a.dataset.aba); else if (g) { grupo = g.dataset.grupo; busca = $('#busca').value = ''; listarReceitas(); } else if (t && j.pontos) { j.pontos--; j.tal[t.dataset.tal] = tal(t.dataset.tal) + 1; if (t.dataset.tal === 'vigor') j.vida += 2; efeito('talento'); atualizarTela(); }
  else if (r) { const x = receitas[r.dataset.r]; for (let n = e.shiftKey ? 20 : 1; n-- && temTudo(x.usa);) { consumir(x.usa); const s = novo(x.k, x.n), res = guardar(j.inv, s); if (res) soltar({ ...s, n: res }, olho()); j.feitos++; } if (J.tela.t === 'bancada' || J.tela.t === 'fab') { Som.martelo(); r.classList.remove('feito'); void r.offsetWidth; r.classList.add('feito'); } else Som.tom(320, 520, .09, .22, 'triangle'); J.mudou = true; atualizarTela(); }
  else if (e.target.id === 'tela' && cursor && cursor.k !== 'multi') { soltar(cursor, olho(), frente().map(v => v * 6)); J.solto.at(-1).id = -1; cursor = null; atualizarTela(); }
});
$('#tela').addEventListener('input', e => { if (e.target.id !== 'nomeFogo') return; const f = marcaDe(J.tela.k.split(',').map(Number)); f.nome = e.target.value.trim() || 'Fogueira'; J.mudou = true; });
addEventListener('mousemove', e => {
  $('#cursor').style.transform = `translate(${e.clientX - 24}px,${e.clientY - 24}px)`; const b = J.tela && e.target.closest?.('.esp'), s = b && LISTAS[b.dataset.l]()[b.dataset.i], d = $('#dica'); d.hidden = !s || !!cursor;
  if (s && !cursor) { const it = itens[s.k], i = [it.info, it.ferr && `Dano ${it.dano} · velocidade ${it.vel}`, it.def && `Proteção ${Nucleo.defesaDe(s)}${s.mk ? ` · Mk ${Nucleo.MK[s.mk]}` : ''}`, it.come && `Fome +${it.come}${it.cura ? ` · vida +${it.cura}` : ''}`, s.d && `Durabilidade ${s.d}/${it.dur}`, s.k === 'multi' && Object.entries(Nucleo.MODULOS).map(([m, n]) => `${n} Mk ${Nucleo.MK[J.j.mod[m]]}`).join('<br>')].filter(Boolean).join('<br>'); d.innerHTML = `<strong>${it.n}</strong>${i}`; d.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 230)}px,${Math.min(e.clientY + 14, innerHeight - 90)}px)`; }
  if (J.roda) return moverRoda(e.movementX, e.movementY);
  if (J.estado === 'jogo' && (document.pointerLockElement || (J.semTrava && e.buttons & 4))) { const k = .0022 * OP.sens; J.j.yaw -= e.movementX * k; J.j.pit = trava(J.j.pit - e.movementY * k, -1.55, 1.55); }
});
const ICO_FICHA = { Vida: ['♥', '#ff6f6a'], Fome: ['⚡', '#ffb648'], 'Proteção': ['⛊', '#8fd0ff'], Dano: ['⚔', '#ff9a7a'], Vencidas: ['☠', '#b9c8d8'], Talentos: ['★', '#ffd27a'] };
// Os custos vêm das próprias receitas, para o guia e o manual nunca ficarem desatualizados.
const custo = usa => Object.entries(usa).map(([k, n]) => `${n}× ${itens[k].n.toLowerCase()}`).join(' + '), receitaDe = k => custo(receitas.find(r => r.k === k).usa);
const temPicareta = n => J.j.mod.pic >= n - 1 || J.j.inv.some(s => s && itens[s.k].ferr === 'pic' && itens[s.k].nivel >= n);
// Cada passo: [objetivo, quando está feito, como fazer].
const PASSOS = [
  ['Quebre um tronco com a multiferramenta', j => ['tronco_mar', 'tronco_rubro', 'tronco_gelo', 'tabua'].some(k => contar(j.inv, k)) || j.feitos,
    () => 'Mire no tronco e segure o botão esquerdo. O manual completo fica no Diário (J).'],
  ['Abra a mochila (E) e faça tábuas', j => contar(j.inv, 'tabua') >= 4 || j.fab > 0, () => 'Um tronco vira 4 tábuas, na aba Criar.'],
  ['Faça o primeiro reparo no fabricador da cápsula', j => j.fab > 0, () => `Clique nele com o botão direito, aba Traje. Precisa de ${custo(Nucleo.REPAROS[0].usa)} (quebre rocha para ter pedra).`],
  ['Escolha um módulo na roda: segure Tab', j => j.usouRoda, () => 'Mova o mouse até o módulo e solte. “Automático” escolhe sozinho pelo alvo.'],
  ['Faça uma lanterna', j => contar(j.inv, 'lanterna') || j.mao2[0], () => `${receitaDe('lanterna')}. Carvite sai dos veios escuros. Com F ela vai para a mão esquerda.`],
  ['Consiga comida', j => j.inv.some(s => s && itens[s.k].come), () => 'Bagas (botão direito no arbusto), carne ou colheita. Coma segurando o botão direito.'],
  ['Faça um catre e marque sua casa', j => j.cama, () => `${receitaDe('catre')}, no fabricador. Felpa vem dos Bolins. Ponha no chão: você renasce ali.`],
  ['Sobreviva à primeira noite', () => J.dia > 1, () => 'As sombras evitam a luz. Cerque-se de lanternas ou durma no catre.'],
  ['Religue a refinaria do fabricador', j => j.fab >= 2, () => `Segundo reparo: ${custo(Nucleo.REPAROS[1].usa)}. Libera refino, laser e módulos Mk II.`],
  ['Refine uma barra de cuprel', j => contar(j.inv, 'cobre') || j.mod.pic >= 2, () => 'Minere o veio alaranjado e use a aba Refinar, com carvite ou madeira de combustível.'],
  ['Melhore a Broca para Mk II', () => temPicareta(3), () => `Aba Traje: ${custo(Nucleo.MELHORIA[2].usa)}. Com ela você minera ferrite.`],
  ['Monte um gerador e abasteça o traje', j => j.usouGerador, () => `Carvite: ${receitaDe('ger_carvite')}. Solar: ${receitaDe('ger_solar')}. Clique nele e fique por perto.`],
  ['Experimente o laser', j => j.usouLaser, () => 'Escolha na roda (Tab) e segure o botão esquerdo. Se superaquecer, aperte R na faixa verde.'],
  ['Recalibre o núcleo do fabricador', j => j.fab >= 3, () => `Terceiro reparo: ${custo(Nucleo.REPAROS[2].usa)}. A ferrite fica abaixo do nível 38.`],
  ['Procure um poço com corda', j => j.p[1] < 26 && J.g.minasPerto(j.p[0], j.p[2]).some(m => Math.abs(m.y - j.p[1]) < 3 && m.seg.some(s => Math.hypot(s.x - j.p[0], s.z - j.p[2]) < 14)), () => 'Ele desce às galerias e aos baús. Leve lanternas, comida e bateria.'],
  ['Encontre prisma nas profundezas', j => contar(j.inv, 'prisma') || j.mod.pic >= 4, () => `Fica abaixo do nível 15 e pede Broca Mk III (${custo(Nucleo.MELHORIA[3].usa)}).`],
  ['Extraia adamante', j => contar(j.inv, 'diamante') || j.mod.pic >= 5, () => `Fica entre os níveis 2 e 12 e pede Broca Mk IV (${custo(Nucleo.MELHORIA[4].usa)}). Veja o Y no canto da tela.`]];
function telaManual() {
  const reparos = Nucleo.REPAROS.map((r, i) => `<li><b>Reparo ${i + 1}, ${r.n.toLowerCase()}:</b> ${custo(r.usa)}. Libera: ${r.libera.toLowerCase()}.</li>`).join('');
  const temas = [
    ['Primeiros passos', ['Segure o botão esquerdo para quebrar e use o direito para colocar, abrir e comer.', 'E abre a mochila, J o diário, M o mapa. As teclas 1 a 9 escolhem o item.', `Tronco vira tábua, tábua vira graveto. Bancada de criação: ${receitaDe('bancada')}.`]],
    ['Multiferramenta', ['Segure Tab, aponte o módulo e solte: Broca (pedra e minério), Serra (madeira), Coletor (terra e areia), Lâmina de luz (combate), Arador (canteiros) e Laser.', `Melhorias no fabricador, por módulo: Mk II ${custo(Nucleo.MELHORIA[2].usa)}; Mk III ${custo(Nucleo.MELHORIA[3].usa)}; Mk IV ${custo(Nucleo.MELHORIA[4].usa)}; Mk V ${custo(Nucleo.MELHORIA[5].usa)}.`, 'Os talentos não mudam a multiferramenta: ela só evolui pelos módulos.']],
    ['Fabricador da cápsula', [null, 'Depois de consertado, pode ser quebrado e levado para a sua base.']],
    ['Sem a multiferramenta', [`Na bancada de criação dá para fazer picareta, machado, pá, lâmina e enxada de madeira, pedra, cuprel, ferrite e prisma.`, `O processador (${receitaDe('fornalha')}) funde as barras: coloque o minério, o combustível e espere.`, `O Refinador Mk II (${receitaDe('refinador')}) funde dois materiais ao mesmo tempo, 20% mais rápido, com o mesmo fogo.`, `A refinaria do fabricador também vira Mk II na aba Traje: ${custo(Nucleo.REFINO.usa)}.`]],
    ['Minérios', ['Carvite e cuprel: Broca Mk I ou picareta de madeira.', 'Ferrite: Broca Mk II ou picareta de cuprel. Prisma: Mk III ou picareta de ferrite, abaixo do nível 15.', 'Adamante: Mk IV ou picareta de prisma, entre os níveis 2 e 12.']],
    ['Energia do traje', ['A bateria move o laser e o jetpack (dois toques no Espaço). Sozinha, só volta até 30%.', `Geradores carregam quem está a até 4 blocos: solar (${receitaDe('ger_solar')}), de carvite (${receitaDe('ger_carvite')}) e do Véu (${receitaDe('ger_veu')}).`, `Célula reserva (${receitaDe('celula')}): carregue no gerador e clique com o botão direito longe da base.`]],
    ['Combate e proteção', ['O laser acerta de longe e superaquece: aperte R na faixa verde para ventilar.', `Veneno: o Amargoso cresce no Bosque rubro e no fundo das minas. Frasco (${receitaDe('veneno')}) e Carga tóxica (${receitaDe('carga_toxica')}); use a carga com o botão direito e o laser envenena.`, 'Cascudos pedem a Broca; a lâmina mal os arranha.', 'Armaduras vestidas podem ser reforçadas no fabricador, com essência de sombra e adamante.', `Estilingue (${receitaDe('estilingue')}) usa lascas como munição.`]],
    ['Noite, casa e viagem', [`O catre (${receitaDe('catre')}) marca onde você renasce e deixa dormir à noite. Dormir recupera toda a vida e a fome, mas não a bateria. Numa casa fechada dá para dormir mesmo com criaturas do lado de fora.`, `Fogueira (${receitaDe('fogueira')}) ilumina, cozinha e faz carvite. Chuva apaga se não houver teto.`, 'Perto de uma fogueira, o mapa permite viajar até outra, por pontos de talento.']],
    ['Flores e sumidouro', ['Flores viram tintura (2 da mesma cor): botão direito tinge os detalhes do traje; agachado, o tecido. Também rendem chá e tônico.', 'O sumidouro é uma cratera rara nas campinas e nos bosques: desça pela rampa. Lá vivem as Lúmias e nasce a Flor abissal.']],
    ['Comida e plantio', ['Are relva ou terra com o Arador (ou enxada) e plante. Sementes caem do capim.', `Canteiro molhado rende melhor: o regador (${receitaDe('regador')}) enche na água.`, `Adubo (${receitaDe('adubo')}) vai antes de a planta brotar. Colher planta madura replanta.`, `Cogumelos: o Lume cresce nas cavernas; o Cogumelo-pão, à sombra das árvores da Campina, vai à fogueira ou vira Pão recheado (${receitaDe('pao_recheado')}); o roxo de pintas verdes é o Amargoso, venenoso.`]],
    ['Pesca e animais', [`Vara (${receitaDe('vara')}): botão direito na água e siga o minijogo.`, 'Bolins dão felpa, Galhudos dão couro. Cada bicho visto aparece neste diário.']],
    ['Mercadores', ['Fazendeiro e minerador atendem de dia, em postos espalhados. Vistos uma vez, ficam no mapa.', 'Três trocas viram amizade: 25% de desconto nas ofertas maiores e novos assuntos.']]];
  return `<h3>Manual do sobrevivente <small>clique num tema</small></h3><div class="manual">${temas.map(([t, l]) => `<details><summary>${t}</summary><ul>${l.map(x => x === null ? reparos : `<li>${x}</li>`).join('')}</ul></details>`).join('')}</div>`;
}
const CLIMA_ICO = { areia: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h7M5 20h2M10 20h2M15 20h2"/>', neve: '<path d="M12 2v20M3.500 7l17 10M3.500 17l17-10M9 3l3 3 3-3M9 21l3-3 3 3"/>', chuva: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', folha: '<path d="M5 19C5 9 11 5 20 4c0 10-5 15-12 15zM5 20c3-5 6-8 10-10"/>', gruta: '<path d="M3 20L10 7l3 5 3-4 5 12z"/>' };
// Um medidor cheio e parado some da tela; volta quando cai, sobe ou acaba de mudar.
function recolher(e, v, cheio) { const agora = performance.now(); if (e.dataset.v !== undefined && e.dataset.v !== String(v)) e.dataset.ate = agora + 2500; e.dataset.v = v; e.classList.toggle('oculto', cheio && agora > (+e.dataset.ate || 0)); }
const teclas = t => t.replace(/\((Tab|[A-Z])\)/g, '<kbd>$1</kbd>');
function hud() {
  const j = J.j; if (!j) return; const barra = (id, v, m) => { const e = $(id); e.style.setProperty('--v', trava(v / m)); e.querySelector('b').textContent = `${Math.max(0, Math.ceil(v))} / ${m}`; };
  barra('#vida', j.vida, vidaMax()); barra('#fome', j.fome, 20); $('#vida').classList.toggle('mal', j.vida <= 6); $('#fome').classList.toggle('mal', j.fome <= 5); $('#ar').hidden = j.ar >= arMax() - .1; $('#ar').style.setProperty('--v', trava(j.ar / arMax()));
  recolher($('#vida'), Math.ceil(j.vida), j.vida >= vidaMax()); recolher($('#fome'), Math.ceil(j.fome), j.fome >= 20); recolher($('#xp'), j.nivel * 1000 + Math.floor(j.xp), true);
  { const v = trava(j.bat / BAT), e = $('#jato'); e.hidden = false; recolher(e, v.toFixed(2), v >= .999 && !j.jato && !noLaser()); e.style.setProperty('--v', v); e.classList.toggle('medio', v <= .6 && v > .3); e.classList.toggle('baixo', v <= .3); e.querySelector('b').textContent = `Bateria ${v <= .3 ? 'baixa' : v <= .6 ? 'média' : 'alta'}: ${Math.floor(v * 100)}%`; }
  { const z = J.lz, e = $('#calor'); e.hidden = !noLaser() || (z.calor < .01 && !z.travado); if (!e.hidden) { e.classList.toggle('travado', !!z.travado); e.classList.toggle('tentou', z.tentou); e.style.setProperty('--v', z.calor); e.style.setProperty('--p', z.travado ? 1 - z.travado / z.tot : 0); } }
  $('#xp').style.setProperty('--v', j.xp / xpPara(j.nivel)); $('#xp b').textContent = j.nivel; document.querySelectorAll('#barra .esp').forEach((e, i) => { pintarEspaco(e, j.inv[i]); e.classList.toggle('on', i === j.sel); });
  pintarEspaco($('#mao2'), j.mao2[0]); $('#mao2').hidden = !j.mao2[0];
  const c = J.g.coluna(Math.floor(j.p[0]), Math.floor(j.p[2])), lugar = J.livre ? NOME_BIOMA[c.bio] : 'Subterrâneo', txt = `Dia ${J.dia} · ${lugar}`; if ($('#lugar').textContent !== txt) $('#lugar').textContent = txt; $('#relogio').style.setProperty('--t', J.t); $('#relogio').classList.toggle('noite', R.noite > .5);
  const tipo = !J.livre ? 'gruta' : (J.clima?.i || 0) > .2 ? (c.bio === 3 || c.bio === 4 ? 'neve' : c.bio === 2 ? 'areia' : 'chuva') : c.bio === 3 || c.bio === 4 ? 'neve' : c.bio === 2 || c.bio === 5 ? 'sol' : 'folha', cl = $('#clima'); if (cl.dataset.t !== tipo) { cl.dataset.t = tipo; cl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${CLIMA_ICO[tipo]}</svg>`; }
  const co = $('#coords'); co.hidden = !OP.mini; co.style.setProperty('--t', TAMANHOS[OP.miniTam] + 'px'); co.querySelectorAll('b').forEach((e, i) => e.textContent = `${'XYZ'[i]}: ${Math.floor(j.p[i])}`); co.querySelector('i').textContent = lugar; co.querySelector('i').style.fontStyle = 'normal';
  while (j.passo !== 99 && PASSOS[j.passo || 0]?.[1](j)) { j.passo = (j.passo || 0) + 1; if (j.passo >= PASSOS.length) j.passo = 99; else efeito('diario'); } const np = j.passo === 99 ? 0 : (j.passo || 0) + 1, gp = $('#passo'); gp.hidden = !OP.guia || !np; if (gp.dataset.p !== String(np)) { gp.dataset.p = np; gp.innerHTML = np ? `<header>Guia ${np} de ${PASSOS.length}<small>${np}/${PASSOS.length}</small></header><div class="trilha"><i style="width:${np / PASSOS.length * 100}%"></i></div><p><span>${teclas(PASSOS[np - 1][0])}</span></p><small class="como">${teclas(PASSOS[np - 1][2]())}</small>` : ''; }
  const nm = J.alvoMob ? `${J.alvoMob.d.n} · ${Math.ceil(J.alvoMob.vida)}` : textoAlvo(); if ($('#nome').textContent !== nm) $('#nome').textContent = nm;
  $('#info').hidden = !J.info; if (J.info) $('#info').textContent = `${R.fps | 0} qps · ${R.w}×${R.h} · ${R.r.info.render.calls} desenhos · ${(R.r.info.render.triangles / 1e3) | 0} mil triângulos\nx ${j.p[0].toFixed(1)}  y ${j.p[1].toFixed(1)}  z ${j.p[2].toFixed(1)} · ${J.m.c.size} chunks · ${J.mobs.length} criaturas\nsemente ${J.seed}`;
}

/* ---------- bússola ---------- */
// +x é o leste (onde o sol nasce), então o norte é -z. Ângulos em graus, no sentido horário.
const RUMOS = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'], marcas = Array.from({ length: 24 }, (_, i) => { const g = i * 15, e = i % 3 ? el('i') : el('b', i % 6 ? 'menor' : i ? '' : 'norte'); if (i % 3 === 0) e.textContent = RUMOS[i / 3]; $('#rumos').append(e); return [g, e]; });
const volta = g => ((g % 360) + 540) % 360 - 180;
// Hostis por perto: seta em volta da mira apontando o lado, e ponto vermelho na bússola.
const PERIGO = 18;
function hostisPerto() {
  const j = J.j, rumo = -j.yaw * 180 / Math.PI;
  return J.mobs.filter(m => m.d.mau && !m.oculto).map(m => { const dx = m.p[0] - j.p[0], dy = m.p[1] - j.p[1], dz = m.p[2] - j.p[2]; return { d: Math.hypot(dx, dz), dy, r: volta(Math.atan2(dx, -dz) * 180 / Math.PI - rumo) }; })
    .filter(h => h.d < PERIGO && Math.abs(h.dy) < 9).sort((a, b) => a.d - b.d).slice(0, 4);
}
function perigo() {
  const l = J.j && J.estado === 'jogo' && !J.criativo ? hostisPerto() : [];
  const encher = (e, tag) => { while (e.children.length > l.length) e.lastChild.remove(); while (e.children.length < l.length) e.appendChild(document.createElement(tag)); return e.children; };
  const setas = encher($('#perigo'), 'i'), pontos = encher($('#rumoMobs'), 'i');
  l.forEach((h, i) => { setas[i].style.transform = `rotate(${h.r.toFixed(1)}deg) translateY(-96px)`; setas[i].style.opacity = (1 - h.d / PERIGO * .55).toFixed(2); pontos[i].style.left = 50 + trava(h.r / 90, -.96, .96) * 50 + '%'; });
}
function bussola() {
  const j = J.j, b = $('#bussola'); b.hidden = !j || !OP.bussola; if (b.hidden) return;
  const rumo = -j.yaw * 180 / Math.PI;
  for (const [g, e] of marcas) { const r = volta(g - rumo); e.hidden = Math.abs(r) > 95; if (!e.hidden) e.style.left = 50 + r / 90 * 50 + '%'; }
  const fav = favorito(), fg = $('#rumoFogos'), marcadas = fav ? [...j.fogueiras, { p: fav.p, cor: -1, icone: MERCADORES[fav.tipo].icone, tom: MERCADORES[fav.tipo].cor, nome: MERCADORES[fav.tipo].n }] : j.fogueiras, sig = marcadas.map(f => f.cor + ':' + f.icone).join();
  if (fg.dataset.s !== sig) { fg.dataset.s = sig; fg.innerHTML = marcadas.map(f => `<span style="color:${f.tom || CORES[f.cor]}">${svgIcone(f.icone)}<b></b></span>`).join(''); }
  // Só a fogueira mais à frente mostra nome e distância, para os textos não se atropelarem.
  let frente_ = null, menor = 16; const giro = marcadas.map((f, i) => { const dx = f.p[0] + .5 - j.p[0], dz = f.p[2] + .5 - j.p[2], d = Math.hypot(dx, dz), r = d < 1.5 ? 0 : volta(Math.atan2(dx, -dz) * 180 / Math.PI - rumo); if (Math.abs(r) < menor) { menor = Math.abs(r); frente_ = i; } return [r, d]; });
  giro.forEach(([r, d], i) => { const e = fg.children[i], txt = i === frente_ ? `${marcadas[i].nome} · ${Math.round(d)} m` : ''; e.style.left = 50 + trava(r / 90, -.9, .9) * 50 + '%'; const t = e.lastChild; if (t.textContent !== txt) t.textContent = txt; });
  b.classList.toggle('alta', !!marcadas.length || !!j.cama);
  const m = $('#rumoCama'); m.hidden = !j.cama; if (m.hidden) return;
  const dx = j.cama[0] + .5 - j.p[0], dz = j.cama[2] + .5 - j.p[2], d = Math.hypot(dx, dz), r = d < 1.5 ? 0 : volta(Math.atan2(dx, -dz) * 180 / Math.PI - rumo);
  m.style.left = 50 + trava(r / 90, -.82, .82) * 50 + '%';
  const txt = (r < -74 ? '‹ ' : '') + Math.round(d) + ' m' + (r > 74 ? ' ›' : ''), s = m.querySelector('span'); if (s.textContent !== txt) s.textContent = txt;
}

/* ---------- mapa ---------- */
// Cada pedaço visitado vira 8x8 amostras: bloco do topo e altura.
function amostrar(cx, cz) {
  const u = new Uint8Array(128);
  for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { const x = cx * 16 + a * 2 + 1, z = cz * 16 + b * 2 + 1; let y = Nucleo.H - 2, id = 0; for (; y > 0; y--) { id = J.m.get(x, y, z); if (id && TIPOS[id] !== 2) break; } u[b * 8 + a] = id; u[64 + b * 8 + a] = y; }
  J.mapa.set(cx + ',' + cz, Nucleo.b64(u)); if (J.mapa.size > 1500) J.mapa.delete(J.mapa.keys().next().value);
}
function mapear() {
  const px = Math.floor(J.j.p[0]) >> 4, pz = Math.floor(J.j.p[2]) >> 4; let novos = 6;
  for (let r = 0; r <= 5 && novos > 0; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) {
    if (Math.max(Math.abs(a), Math.abs(b)) !== r || novos <= 0 || !J.m.chunk(px + a, pz + b)) continue;
    // O pedaço onde o jogador está é refeito, para as construções aparecerem.
    if (r && J.mapa.has((px + a) + ',' + (pz + b))) continue; amostrar(px + a, pz + b); novos--;
  }
}
// Cada pedaço vira uma imagem 8x8, refeita só quando as amostras mudam.
const ladrilhos = new Map();
function ladrilho(k, v) {
  let l = ladrilhos.get(k); if (l?.v === v) return l.cv;
  const cv = l?.cv || Object.assign(document.createElement('canvas'), { width: 8, height: 8 }), c = cv.getContext('2d'), u = atob(v); c.clearRect(0, 0, 8, 8);
  for (let i = 0; i < 64; i++) { const id = u.charCodeAt(i); if (!id) continue; const sombra = 1 + trava((u.charCodeAt(64 + i) - u.charCodeAt(64 + (i > 7 ? i - 8 : i))) * .16, -.35, .4); c.fillStyle = cssDe(corMedia[blocos[id].tex[0]].map(x => x * sombra * sombra)); c.fillRect(i & 7, i >> 3, 1, 1); }
  if (ladrilhos.size > 1600) ladrilhos.clear(); ladrilhos.set(k, { v, cv }); return cv;
}
// Desenha o terreno explorado num círculo de "alcance" blocos ao redor de (ox, oz), com o centro na origem.
function terreno(c, ox, oz, escala, alcance) {
  c.imageSmoothingEnabled = false;
  for (const [k, v] of J.mapa) {
    const [cx, cz] = k.split(',').map(Number), x = cx * 16 - ox, z = cz * 16 - oz; if (x > alcance || x + 16 < -alcance || z > alcance || z + 16 < -alcance) continue;
    c.drawImage(ladrilho(k, v), x * escala, z * escala, 16 * escala + .6, 16 * escala + .6);
  }
}

/* ---------- minimapa ---------- */
const ZOOMS = [.8, 1.5, 2.8, 5], TAMANHOS = [150, 190, 250];
function ajustarMini(chave_, valor) {
  OP[chave_] = chave_ === 'miniZoom' ? trava(valor, 0, ZOOMS.length - 1) : valor; gravar('opcoes', OP); efeito('opcao');
  if (J.tela?.t === 'mapa') opcoesMini();
}
function minimapa() {
  const j = J.j, cv = $('#mini'); cv.hidden = !j || !OP.mini; if (cv.hidden) return;
  cv.style.setProperty('--t', TAMANHOS[OP.miniTam] + 'px'); cv.classList.toggle('quadrado', !!OP.miniForma);
  const c = cv.getContext('2d'), L = cv.width, m = L / 2, s = ZOOMS[OP.miniZoom], a = OP.miniGira ? j.yaw : 0, cos = Math.cos(a), sen = Math.sin(a);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1d2838'; c.fillRect(0, 0, L, L);
  c.save(); c.translate(m, m); c.rotate(a); terreno(c, j.p[0], j.p[2], s, m * 1.45 / s); c.restore();
  // Leva um deslocamento do mundo para a tela, sem deixar passar da borda.
  const borda = (dx, dz, folga, sempre) => {
    let x = (dx * cos - dz * sen), y = (dx * sen + dz * cos); const r = m - folga, d = OP.miniForma ? Math.max(Math.abs(x), Math.abs(y)) : Math.hypot(x, y);
    if (sempre || d > r) { x *= r / (d || 1); y *= r / (d || 1); } return [m + x, m + y];
  };
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [letra, dx, dz] of [['N', 0, -1], ['L', 1, 0], ['S', 0, 1], ['O', -1, 0]]) {
    const [x, y] = borda(dx, dz, 15, true); c.fillStyle = 'rgba(18,13,38,.85)'; c.beginPath(); c.arc(x, y, 12, 0, 6.29); c.fill(); c.font = '700 17px Bahnschrift, sans-serif'; c.fillStyle = letra === 'N' ? '#ff6f6a' : '#f3eeff'; c.fillText(letra, x, y + 1);
  }
  const marca = (p, cor, icone) => {
    const [x, y] = borda((p[0] + .5 - j.p[0]) * s, (p[2] + .5 - j.p[2]) * s, 30); c.save(); c.translate(x, y); c.fillStyle = 'rgba(18,13,38,.9)'; c.beginPath(); c.arc(0, 0, 13, 0, 6.29); c.fill(); c.strokeStyle = cor; c.lineWidth = 2; c.stroke(); c.translate(-9, -9); c.scale(.75, .75); c.fillStyle = cor; c.fill(new Path2D(ICONES[icone] || icone)); c.restore();
  };
  if (j.cama) marca(j.cama, '#7ff0cf', 1);
  for (const f of j.fogueiras) marca(f.p, CORES[f.cor], f.icone);
  const fav = favorito(); if (fav) marca(fav.p, MERCADORES[fav.tipo].cor, MERCADORES[fav.tipo].icone);
  c.save(); c.translate(m, m); c.rotate(OP.miniGira ? 0 : -j.yaw); c.fillStyle = '#fff'; c.strokeStyle = '#120e24'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -11); c.lineTo(8, 9); c.lineTo(0, 4); c.lineTo(-8, 9); c.closePath(); c.stroke(); c.fill(); c.restore();
}
function opcoesMini() {
  const linha = (nome, chave_, opcoes_) => `<span>${nome}</span><div>${opcoes_.map(([v, t]) => `<button data-mini="${chave_}:${v}" class="${OP[chave_] === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  $('.minicfg').innerHTML = linha('Mostrar', 'mini', [[1, 'Fixo na tela'], [0, 'Escondido']]) +
    `<span>Zoom</span><div><button data-mini="miniZoom:${OP.miniZoom - 1}" aria-label="Afastar o minimapa" ${OP.miniZoom ? '' : 'disabled'}>−</button><b>${OP.miniZoom + 1} de ${ZOOMS.length}</b><button data-mini="miniZoom:${OP.miniZoom + 1}" aria-label="Aproximar o minimapa" ${OP.miniZoom < ZOOMS.length - 1 ? '' : 'disabled'}>+</button></div>` +
    linha('Direção', 'miniGira', [[1, 'Gira comigo'], [0, 'Norte fixo']]) + linha('Formato', 'miniForma', [[0, 'Redondo'], [1, 'Quadrado']]) +
    linha('Tamanho', 'miniTam', [[0, 'P'], [1, 'M'], [2, 'G']]) + linha('Bússola do topo', 'bussola', [[1, 'Ligada'], [0, 'Desligada']]);
}
function telaMapa() {
  J.tela.zoom = 1; J.tela.centro = [J.j.p[0], J.j.p[2]];
  const item = (x, z, cor, icone, nome) => `<button data-foco="${x},${z}" style="color:${cor}">${icone}<span>${esc(nome)}<small>${Math.round(Math.hypot(x - J.j.p[0], z - J.j.p[2]))} m</small></span></button>`;
  $('#tela').innerHTML = `<div class="painel mapa"><header class="topo-tela"><h2>Mapa</h2><span><kbd>M</kbd> fecha · norte para cima</span><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header>
    <div class="quadro"><canvas id="cartografia" width="640" height="640"></canvas><div class="zoom"><button data-zoom="1" aria-label="Aproximar">+</button><button data-zoom="-1" aria-label="Afastar">−</button><button data-zoom="0">Eu</button></div></div>
    <section class="lado"><h3>Mapa no canto</h3><div class="minicfg"></div><p class="dica"><kbd>N</kbd> mostra ou esconde · <kbd>+</kbd> <kbd>−</kbd> zoom</p><h3>Marcações</h3><div class="marcas">${item(J.j.p[0], J.j.p[2], '#fff', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 19-8-4-8 4z" fill="currentColor"/></svg>', 'Você')}${J.j.cama ? item(J.j.cama[0], J.j.cama[2], '#7ff0cf', svgIcone(1), 'Cama') + botaoViagem(J.j.cama, 2) : ''}${meusPostos().map(p => item(p.p[0], p.p[2], MERCADORES[p.tipo].cor, svgIcone(MERCADORES[p.tipo].icone), MERCADORES[p.tipo].n + (p.trocas >= AMIGO ? ' · amigo' : '')) + botaoFavorito(chavePosto(p))).join('')}${J.j.fogueiras.map(f => item(f.p[0], f.p[2], CORES[f.cor], svgIcone(f.icone), f.nome) + botaoViagem(f.p, 1)).join('')}</div><p class="dica">${dicaViagem()}</p><p class="dica">Acenda fogueiras para marcar lugares. Só aparece o que você já explorou.</p></section></div>`;
  opcoesMini(); desenharMapa();
}
function desenharMapa() {
  const cv = $('#cartografia'), c = cv.getContext('2d'), L = cv.width, esc_ = [1.25, 2.5, 5][J.tela.zoom], [ox, oz] = J.tela.centro, X = x => L / 2 + (x - ox) * esc_, Z = z => L / 2 + (z - oz) * esc_;
  c.fillStyle = '#1d2838'; c.fillRect(0, 0, L, L);
  c.save(); c.translate(L / 2, L / 2); terreno(c, ox, oz, esc_, L / 2 / esc_); c.restore();
  const marca = (x, z, cor, i, nome) => {
    const a = trava(X(x), 16, L - 16), b = trava(Z(z), 16, L - 16);
    c.save(); c.translate(a, b); c.fillStyle = 'rgba(18,13,38,.85)'; c.beginPath(); c.arc(0, 0, 15, 0, 6.29); c.fill(); c.strokeStyle = cor; c.lineWidth = 2; c.stroke(); c.translate(-10, -10); c.scale(.83, .83); c.fillStyle = cor; c.fill(new Path2D(ICONES[i] || i)); c.restore();
    if (nome) { c.font = '600 14px Bahnschrift, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(12,8,28,.9)'; c.strokeText(nome, a, b + 30); c.fillStyle = '#fff'; c.fillText(nome, a, b + 30); }
  };
  if (J.j.cama) marca(J.j.cama[0] + .5, J.j.cama[2] + .5, '#7ff0cf', 1, 'Cama');
  if (J.j.capsula) marca(J.j.capsula[0] + .5, J.j.capsula[2] + .5, '#8fdcff', 'M12 2c4 3 5 8 4 13l3 4v3l-5-3h-4l-5 3v-3l3-4C7 10 8 5 12 2zm0 6a2 2 0 100 4 2 2 0 000-4z', 'Cápsula');
  for (const f of J.j.fogueiras) marca(f.p[0] + .5, f.p[2] + .5, CORES[f.cor], f.icone, f.nome);
  for (const p of J.j.postos || []) marca(p.p[0] + .5, p.p[2] + .5, MERCADORES[p.tipo].cor, MERCADORES[p.tipo].icone, (chavePosto(p) === J.j.postoFav ? '★ ' : '') + MERCADORES[p.tipo].n);
  c.save(); c.translate(X(J.j.p[0]), Z(J.j.p[2])); c.rotate(-J.j.yaw); c.fillStyle = '#fff'; c.strokeStyle = '#120e24'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -13); c.lineTo(9, 10); c.lineTo(0, 5); c.lineTo(-9, 10); c.closePath(); c.stroke(); c.fill(); c.restore();
  c.font = '700 20px Bahnschrift, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ff6f6a'; c.fillText('N', L / 2, 24);
}

/* ---------- diário de animais ---------- */
const BICHOS = {
  bolim: ['Bola de felpa mansa, de orelhas verdes. Foge quando apanha.', 'Campinas e bosques, de dia'],
  galhudo: ['Alto e arisco, com galhada que brilha na ponta.', 'Campinas, bosques e geada, de dia'],
  pipoco: ['Passarinho redondo que anda aos pulinhos.', 'Campinas e bosques, de dia'],
  espreita: ['Caça no escuro e dá o bote. A luz do sol a queima.', 'À noite e em cavernas'],
  lumia: ['Flutua devagar e brilha. Não ataca; deixa uma geleia usada em tônicos.', 'Só no fundo dos sumidouros'],
  lascado: ['Cristal que flutua e atira lascas de longe.', 'À noite e em cavernas'],
  cascudo: ['Casco de pedra com veios em brasa. Investe contra você; picareta machuca mais.', 'No fundo das cavernas'],
};
// Retrato montado com as mesmas peças do bicho, visto de frente e um pouco de lado.
const retratos = {};
function retrato(t, oculto) {
  const chaveR = t + (oculto ? '?' : ''); if (retratos[chaveR]) return retratos[chaveR];
  const ga = .65, el3 = .32, ver = (x, y, z) => { const X = x * Math.cos(ga) - z * Math.sin(ga), Z = x * Math.sin(ga) + z * Math.cos(ga); return [-X, -(y * Math.cos(el3) + Z * Math.sin(el3)), Z * Math.cos(el3) - y * Math.sin(el3)]; };
  if (ESCULPIDOS[t]) return retratos[chaveR] = retratoModelo(t, ver, oculto);
  const pecas = MOB[t].pecas.map(([x, y, z, sx, sy, sz, cor, red, brilho, an, fa]) => {
    if (an === 'orbita') { x = Math.cos(fa * 1.2566) * .52; z = Math.sin(fa * 1.2566) * .52; }
    const q = i => ver(x + (i & 1 ? sx : -sx) / 2, y + (i & 2 ? sy : -sy) / 2, z + (i & 4 ? sz : -sz) / 2);
    return { cor, red, brilho, fundo: ver(x, y, z)[2], v: Array.from({ length: 8 }, (_, i) => q(i)) };
  }).sort((a, b) => b.fundo - a.fundo);
  const todos = pecas.flatMap(p => p.v), x0 = Math.min(...todos.map(p => p[0])), x1 = Math.max(...todos.map(p => p[0])), y0 = Math.min(...todos.map(p => p[1])), y1 = Math.max(...todos.map(p => p[1])), k = 148 / Math.max(x1 - x0, y1 - y0);
  const cv = document.createElement('canvas'); cv.width = cv.height = 168; const c = cv.getContext('2d'); c.lineJoin = 'round';
  const FACE = [[[0, 2, 6, 4], .78], [[1, 5, 7, 3], .78], [[2, 3, 7, 6], 1.15], [[0, 4, 5, 1], .55], [[0, 1, 3, 2], 1], [[4, 6, 7, 5], .9]];
  for (const p of pecas) {
    const centro = p.v.reduce((s, q) => [s[0] + q[0] / 8, s[1] + q[1] / 8, s[2] + q[2] / 8], [0, 0, 0]);
    for (const [ids, luz] of FACE) {
      const f = ids.map(i => p.v[i]); if (f.reduce((s, q) => s + q[2] / 4, 0) >= centro[2] - 1e-6) continue;
      const cor = oculto ? '#2b2350' : 'rgb(' + p.cor.map(v => Math.min(255, Math.sqrt(v) * 255 * (p.brilho ? 1.15 : luz)) | 0).join() + ')';
      c.fillStyle = c.strokeStyle = cor; c.lineWidth = 1 + (p.red || 0) * 3; c.beginPath(); f.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](84 + (q[0] - (x0 + x1) / 2) * k, 84 + (q[1] - (y0 + y1) / 2) * k)); c.closePath(); c.fill(); c.stroke();
    }
  }
  return retratos[chaveR] = cv.toDataURL();
}
function registrar(t) {
  const j = J.j; if (j.diario[t]) return j.diario[t];
  const lugar = J.livre ? NOME_BIOMA[J.g.coluna(Math.floor(j.p[0]), Math.floor(j.p[2])).bio] : 'Subterrâneo';
  recado(`Novo no diário: ${MOB[t].n} (tecla J)`); efeito('diario'); J.mudou = true;
  return j.diario[t] = { dia: J.dia, lugar, vencidos: 0 };
}
// Entra no diário o que chega a 9 blocos e não está atrás de parede.
function observar() {
  const o = olho();
  for (const m of J.mobs) {
    if (J.j.diario[m.t] || m.oculto) continue; const d = [m.p[0] - o[0], m.p[1] + m.h * .6 - o[1], m.p[2] - o[2]], n = Math.hypot(...d); if (n > 9) continue;
    let tapado = false; for (let s = .4; s < n - .4 && !tapado; s += .3) tapado = !!Nucleo.OP[J.m.get(...o.map((v, i) => Math.floor(v + d[i] / n * s)))];
    if (!tapado) registrar(m.t);
  }
}
function telaDiario() {
  const vistos = Object.keys(MOB).filter(k => J.j.diario[k]).length;
  const cartao = k => {
    const d = J.j.diario[k], m = MOB[k], [texto, onde] = BICHOS[k];
    if (!d) return `<article class="bicho oculto" data-bicho="${k}"><img src="${retrato(k, true)}" alt=""><div><strong>???</strong><small>Ainda não encontrado</small></div><p>Onde procurar: ${onde.toLowerCase()}.</p></article>`;
    return `<article class="bicho" data-bicho="${k}"><img src="${retrato(k)}" alt=""><div><strong>${m.n}</strong><small>Visto no dia ${d.dia} · ${d.lugar}</small><small>Vida ${m.vida}${m.dano ? ` · dano ${m.dano}` : ''} · vencidos ${d.vencidos}</small></div><p>${texto} <span style="color:var(--fraco)">${onde}.</span></p><div class="usa">${m.cai.map(([i]) => `<span><img src="${icone(i)}" alt="">${itens[i].n}</span>`).join('')}</div></article>`;
  };
  const grupo = (titulo, mau) => `<h3>${titulo}</h3>${Object.keys(MOB).filter(k => !!MOB[k].mau === mau).map(cartao).join('')}`;
  $('#tela').innerHTML = `<div class="painel diario"><header class="topo-tela"><h2>Diário</h2><span>${vistos} de ${Object.keys(MOB).length} encontrados · <kbd>J</kbd> fecha</span><button class="fechar" data-acao="fechar" aria-label="Fechar">✕</button></header>${telaManual()}${telaMissoes()}${telaPlantio()}${grupo('Animais', false)}${grupo('Criaturas do véu', true)}</div>`;
}

/* ---------- menus ---------- */
/* ---------- histórico de atualizações (vem do CHANGELOG.md) ---------- */
const GITHUB = 'https://github.com/MatheusJuan/terraveu'; // abre pelo botão da tela Atualizações
const VERSOES = [];
for (const linha of ($('#mudancas')?.textContent || '').split('\n')) {
  const v = linha.match(/^## ([\d.]+) \|([^|]*)\|(.*)$/), s = linha.match(/^### (.+)$/), i = linha.match(/^- (.+)$/);
  if (v) VERSOES.push({ n: v[1], data: v[2].trim(), titulo: v[3].trim(), secoes: [] }); else if (s) VERSOES.at(-1)?.secoes.push({ nome: s[1].trim(), itens: [] }); else if (i) VERSOES.at(-1)?.secoes.at(-1)?.itens.push(i[1]);
}
function montarHistorico() {
  $('#versao small').textContent = VERSOES.length ? 'Versão Alpha ' + VERSOES[0].n : '';
  $('#historico').innerHTML = VERSOES.map((v, n) => `<details ${n ? '' : 'open'}><summary><b>Alpha ${esc(v.n)}</b>${esc(v.titulo)}<small>${esc(v.data)}</small></summary>${v.secoes.map(s => `<h3 class="${semAcento(s.nome)}">${esc(s.nome)}</h3><ul>${s.itens.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')}</details>`).join('');
  if (GITHUB) { const a = $('#github'); a.href = GITHUB; a.hidden = false; }
}
function mostrar(id) { document.querySelectorAll('#menu > section').forEach(s => s.hidden = s.id !== id); aviso(''); if (id === 'mundos') listarMundos(); if (id === 'opcoes') opcoes(); $('#' + id + ' button, #' + id + ' input')?.focus({ preventScroll: true }); telaPessoa(id); }
function listarMundos() {
  const l = ler('mundos', []); $('#lista').innerHTML = l.length ? l.map(w => `<li><button data-abrir="${esc(w.id)}"><strong>${esc(w.nome)}</strong><span>Dia ${+w.dia} · nível ${+w.nivel || 0} · ${w.criativo ? 'Construtor' : ['Calmo', 'Normal', 'Duro'][w.dif] || ''} · ${new Date(w.em).toLocaleDateString('pt-BR')}</span></button><button class="apagar" data-apagar="${esc(w.id)}">Apagar</button></li>`).join('') : '<li class="vazio">Nenhum mundo ainda. Crie o primeiro.</li>';
}
const FAIXAS = [['fov', 'Campo de visão', 60, 100, 1, v => `${v}°`], ['sens', 'Sensibilidade do mouse', .2, 3, .1, v => `${v.toFixed(1).replace('.', ',')}×`], ['brilho', 'Brilho', .7, 1.6, .05, v => `${Math.round(v * 100)}%`], ['som', 'Efeitos sonoros', 0, 1, .05, v => `${Math.round(v * 100)}%`], ['musica', 'Música', 0, 1, .05, v => `${Math.round(v * 100)}%`], ['ambiente', 'Som ambiente', 0, 1, .05, v => `${Math.round(v * 100)}%`]];
function opcoes() {
  $('#campos').innerHTML = `<fieldset><legend class="rotulo">Qualidade gráfica</legend><div class="seg">${Object.entries(QUAL).map(([k, q]) => `<label><input type="radio" name="qual" data-op="qual" value="${k}" ${k === R.nomeQ ? 'checked' : ''}><span>${q.nome}</span></label>`).join('')}</div></fieldset>`
    + `<div class="chaves">${[['guia', 'Guia inicial'], ['relevo', 'Relevo 3D'], ['volume', 'Luz volumétrica'], ['particulas', 'Partículas no ar'], ['bussola', 'Bússola']].map(([k, n]) => `<label><input type="checkbox" data-op="${k}" ${OP[k] ? 'checked' : ''}><span><b>${n}</b><small></small></span></label>`).join('')}</div>`
    + `<label class="faixa"><span>Distância de visão<b>${(OP.dist || R.q.dist) * 16} blocos</b></span><input type="range" data-op="dist" min="5" max="18" step="1" value="${OP.dist || R.q.dist}"></label>`
    + FAIXAS.map(([k, n, a, b, p, ver]) => `<label class="faixa"><span>${n}<b>${ver(+OP[k])}</b></span><input type="range" data-op="${k}" min="${a}" max="${b}" step="${p}" value="${OP[k]}"></label>`).join('');
}
$('#campos').addEventListener('input', e => { const el = e.target, k = el.dataset.op; OP[k] = k === 'qual' ? el.value : el.type === 'checkbox' ? +el.checked : +el.value; if (el.type === 'range') el.parentElement.querySelector('b').textContent = k === 'dist' ? `${OP.dist * 16} blocos` : FAIXAS.find(f => f[0] === k)[5](OP[k]); if (k === 'qual') { OP.dist = 0; R.qualidade(OP.qual); J.lista = null; for (const c of J.m.c.values()) c.sujo = true; opcoes(); } aplicarOpcoes(); gravar('opcoes', OP); });
$('#menu').addEventListener('change', e => { if (e.target.type === 'radio' || e.target.type === 'checkbox') { Som.iniciar(); efeito('botao'); } });
function aplicarOpcoes() { R.distancia(OP.dist); R.volume = OP.volume; R.cam.fov = OP.fov; R.cam.updateProjectionMatrix(); R.brilho = OP.brilho; U.uRelevo.value = OP.relevo; Som.volumes(); }
$('#menu').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; Som.iniciar(); efeito('botao'); const d = b.dataset;
  if (d.faz === 'dado') $('#semente').value = 1 + Math.floor(Math.random() * 999999); else if (d.ir) mostrar(d.ir); else if (d.abrir) carregar(d.abrir); else if (d.apagar) { if (b.classList.contains('certeza')) { gravar('mundos', ler('mundos', []).filter(w => w.id !== d.apagar)); localStorage.removeItem(PREF + 'm:' + d.apagar); listarMundos(); } else { b.classList.add('certeza'); b.textContent = 'Apagar de vez?'; } }
  else if (d.faz === 'voltar') mostrar(J.id ? 'pausa' : 'inicio'); else if (d.faz === 'seguir') { estado('jogo'); travar(); } else if (d.faz === 'foto') { estado('jogo'); FOTO.entrar(); } else if (d.faz === 'diario' || d.faz === 'mapa') { abrirTela(d.faz); } else if (d.faz === 'sair') { salvar(); J.id = null; J.j = null; menuInicial(); } else if (d.faz === 'cheia') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); }
});
$('#novo form').addEventListener('submit', e => { e.preventDefault(); Som.iniciar(); const f = new FormData(e.target); criarMundo(f.get('nome').trim() || 'Mundo novo', f.get('semente'), +f.get('dif'), +f.get('modo'), !TESTE); });
$('#acordar').addEventListener('click', () => { $('#abertura').hidden = true; estado('jogo'); travar(); });
$('#renascer').onclick = () => renascer();
function pausar() { if (J.estado !== 'jogo') return; estado('pausa'); mostrar('pausa'); salvar(); }
function menuInicial() { const veu = segurarQuadro(); document.body.classList.remove('criativo'); abrirMundo(2024); J.t = .455; estado('menu'); mostrar('inicio'); $('#carga').hidden = true; $('#veu').hidden = !veu; $('#veu').classList.remove('fora'); abrirCena(); }
// Com a abertura na frente, o cursor fica solto: quem prende é o botão dela.
function entrarJogo(nome, morto = false, comAbertura = false) { document.body.classList.toggle('criativo', J.criativo); cursor = null; J.pronto = false; cobrirCarga(); $('#carga p').textContent = nome; if (morto) { estado('morto'); $('#morte p').textContent = 'Você tinha sido vencido. Seus itens ficaram no local, e o nível caiu pela metade.'; } else { estado('jogo'); if (!comAbertura) travar(); } }
function abertura() { document.exitPointerLock?.(); $('#abertura').hidden = false; estado('historia'); $('#acordar').focus({ preventScroll: true }); }
// A cápsula em que o jogador caiu, alguns passos à frente de onde ele acorda.
function cairCapsula() {
  const j = J.j, [px, , pz] = j.nasce, x = Math.floor(px - Math.sin(j.yaw) * 8), z = Math.floor(pz - Math.cos(j.yaw) * 8);
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (!J.m.chunk(x + a >> 4, z + b >> 4)) return;
  delete j.capPend;
  const chao = (X, Z) => { let y = Nucleo.H - 2; while (y > 2 && !(SOLIDO[J.m.get(X, y, Z)] && !blocos[J.m.get(X, y, Z)].folha && !blocos[J.m.get(X, y, Z)].tronco && !/tronco/.test(blocos[J.m.get(X, y, Z)].k))) y--; return y; };
  const y = Math.max(chao(x, z), Nucleo.MAR), grava = (a, h, b, k) => por(x + a, y + h, z + b, k ? B[k] : 0, false);
  // Cratera: clareira queimada ao redor, com pedaços do casco espalhados.
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {
    const d = Math.hypot(a, b); if (d > 4.3) continue;
    for (let h = 1; h <= 7; h++) grava(a, h, b, 0);
    const s = acaso(J.seed + 61, x + a, z + b); grava(a, 0, b, d < 2 ? 'casco' : s < .45 ? 'basalto' : s < .75 ? 'cascalho' : 'barro'); grava(a, -1, b, 'rocha');
    if (d > 2.6 && s > .9) grava(a, 1, b, 'casco');
  }
  // Frente aberta para quem acorda.
  const f = Math.abs(Math.sin(j.yaw)) > Math.abs(Math.cos(j.yaw)) ? [Math.sign(Math.sin(j.yaw)), 0] : [0, Math.sign(Math.cos(j.yaw))];
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    if (!a && !b) { grava(0, 4, 0, 'casco'); grava(0, 5, 0, 'casco_luz'); continue; }
    const porta = a === f[0] && b === f[1], janela = a === -f[0] && b === -f[1];
    for (let h = 1; h <= 3; h++) if (!porta || h === 3) grava(a, h, b, janela && h === 2 ? 'vidro' : !porta && h === 3 && a && b ? 'casco_luz' : 'casco');
    if (!(a && b)) grava(a, 4, b, 'casco');
  }
  const bx = x - f[0], by = y + 1, bz = z - f[1];
  por(x, y + 1, z, 0, false); grava(-f[0], 1, -f[1], Objetos.nome('bau', CAMA.findIndex(c => c[0] === f[0] && c[1] === f[1])));
  const slots = Array(24).fill(null); [['lanterna', 2], ['carne_assada', 4], ['tabua', 8]].forEach(([k, n], i) => { slots[i] = novo(k, n); });
  J.cont.set(bx + ',' + by + ',' + bz, { t: 'bau', slots });
  // O console fica do lado de fora, ao lado da porta, à vista de quem acorda.
  grava(2 * f[0] - f[1], 1, 2 * f[1] + f[0], 'fabricador');
  j.capsula = [x, y + 1, z];
  for (const c of J.m.c.values()) if (Math.hypot(c.cx - (x >> 4), c.cz - (z >> 4)) < 2) c.sujo = true;
  salvar();
}
// Nos primeiros dias a cápsula ainda solta fumaça, para ser achada de longe.
function fumaca() {
  const c = J.j?.capsula; if (!c || J.dia > 3 || Math.random() > .2 || Math.hypot(c[0] - J.j.p[0], c[2] - J.j.p[2]) > 70) return;
  const t = .25 + Math.random() * .2; part(c[0] + sorte(.2, .9), c[1] + 4.6, c[2] + sorte(.2, .9), [t, t, t * 1.1], { v: [sorte(-.2, .5), sorte(1, 1.8), sorte(-.2, .2)], g: 0, vida: 2.6, tam: sorte(.18, .38) });
}
function travar() { const c = $('#jogo'); try { const p = c.requestPointerLock?.(); p?.catch?.(() => { J.semTrava = true; }); } catch { J.semTrava = true; } }

/* ---------- roda de módulos (segurar Tab) ---------- */
const RODA = [null, 'pic', 'mac', 'pa', 'esp', 'enx', 'las'], PASSO = Math.PI * 2 / RODA.length, preso = m => m === 'las' && estagio() < 2, nomeModo = m => m ? Nucleo.MODULOS[m] : 'Automático';
function abrirRoda() {
  if (J.roda || !J.j.inv.slice(0, BARRA).some(s => s?.k === 'multi')) return;
  J.roda = { x: 0, y: 0, i: RODA.indexOf(J.j.fixo || null) }; J.rato = [false, false, false];
  const r = $('#roda'); r.hidden = false;
  r.innerHTML = RODA.map((m, i) => { const a = i * PASSO; return `<div${preso(m) ? ' data-preso' : ''} style="--x:${Math.round(Math.sin(a) * 148)}px;--y:${Math.round(-Math.cos(a) * 148)}px"><strong>${nomeModo(m)}</strong><small>${preso(m) ? 'Pede o reparo 2' : m ? 'Mk ' + Nucleo.MK[J.j.mod[m]] : 'pelo alvo'}</small></div>`; }).join('') + '<p></p>';
  marcarRoda();
}
function marcarRoda() { const r = $('#roda'); [...r.querySelectorAll('div')].forEach((e, i) => e.classList.toggle('on', i === J.roda.i)); r.querySelector('p').textContent = nomeModo(RODA[J.roda.i]); }
function moverRoda(dx, dy) {
  const q = J.roda; q.x += dx; q.y += dy; const d = Math.hypot(q.x, q.y); if (d > 90) { q.x *= 90 / d; q.y *= 90 / d; }
  if (d < 28) return; const i = (Math.round(Math.atan2(q.x, -q.y) / PASSO) + RODA.length) % RODA.length; if (i !== q.i) { q.i = i; efeito('roda'); marcarRoda(); }
}
function fecharRoda(escolhe) {
  if (!J.roda) return; const m = RODA[J.roda.i]; J.roda = null; $('#roda').hidden = true; if (!escolhe) return;
  if (preso(m)) return recado('O laser é liberado no segundo reparo do fabricador');
  efeito(m ? { pic: 'mPic', mac: 'mMac', pa: 'mPa', esp: 'mEsp', enx: 'mEnx', las: 'mLas' }[m] : 'mAuto'); J.j.usouRoda = true; J.j.fixo = m; J.j.sel = J.j.inv.findIndex(s => s?.k === 'multi'); if (m) J.modo = m; J.modoAte = 0; J.mudou = true; recado(`Multiferramenta: ${nomeModo(m)}`);
}

/* ---------- controles ---------- */
addEventListener('keydown', e => {
  if (e.target.matches?.('input,select') && !(e.code === 'Escape' && J.estado === 'tela')) return; const k = e.code;
  if (J.estado === 'tela') { const atalho = k === 'KeyJ' ? 'diario' : k === 'KeyM' ? 'mapa' : null; if (k === 'KeyE' || k === 'Escape' || (atalho && J.tela.t === atalho)) { e.preventDefault(); fecharTela(); travar(); } else if (atalho) { fecharTela(); abrirTela(atalho); } return; }
  if (J.estado === 'pausa' && k === 'Escape') { estado('jogo'); travar(); return; } if (J.estado !== 'jogo') return;
  if (J.dorme && k !== 'Escape') return; // dormindo, só dá para pausar
  if ((k === 'KeyV' || k === 'F5') && !e.repeat) { e.preventDefault(); return trocarVista(); }
  if (k === 'Tab') { e.preventDefault(); if (!e.repeat) abrirRoda(); return; }
  if (k === 'KeyR' && J.lz.travado && !J.criativo && !e.repeat) return ventilar();
  if (k === 'Escape') return pausar(); if (k === 'Space' && !J.criativo && !e.repeat) { const agora = performance.now(); if (agora - (J.ultEspaco || 0) < 300) { ligarJato(); J.ultEspaco = 0; } else J.ultEspaco = agora; }
  if (k === 'Space' && J.criativo && !e.repeat) { const agora = performance.now(); if (agora - (J.ultEspaco || 0) < 300) { J.voa = !J.voa; J.j.v[1] = 0; J.ultEspaco = 0; recado(J.voa ? 'Voando: Espaço sobe, Shift desce, R acelera' : 'Voo desligado'); } else J.ultEspaco = agora; } if (['Space', 'Tab', 'F3'].includes(k) || k.startsWith('Digit')) e.preventDefault(); J.tecla[k] = true;
  if (/^Digit[1-9]$/.test(k)) J.j.sel = +k[5] - 1; else if (k === 'KeyE') { abrirTela(J.criativo ? 'criativo' : 'mao'); } else if (k === 'KeyQ') largar(e.shiftKey); else if (k === 'KeyF') trocarEsquerda(); else if (k === 'KeyJ') abrirTela('diario'); else if (k === 'KeyM') abrirTela('mapa'); else if (k === 'KeyN') ajustarMini('mini', OP.mini ? 0 : 1); else if (k === 'Equal' || k === 'NumpadAdd') ajustarMini('miniZoom', OP.miniZoom + 1); else if (k === 'Minus' || k === 'NumpadSubtract') ajustarMini('miniZoom', OP.miniZoom - 1); else if (k === 'F3' || k === 'KeyI') J.info = !J.info;
});
addEventListener('keyup', e => { J.tecla[e.code] = false; if (e.code === 'Tab') fecharRoda(true); });
$('#jogo').addEventListener('mousedown', e => {
  if (J.estado !== 'jogo' || J.roda || J.dorme) return; if (!document.pointerLockElement) { travar(); if (!J.semTrava) return; } if (e.button === 1) { e.preventDefault(); if (J.criativo) copiarBloco(); return; }
  J.rato[e.button] = true; if (e.button === 0 && noLaser()) atirarLaser(); else if (e.button === 0) { if (J.alvoMob) atacar(); else if (!recolherBarco()) { if (J.alvo || J.pesca) J.golpe = 1; else atacar(); } } if (e.button === 2) { J.usou = 0; usar(); }
});
addEventListener('mouseup', e => { J.rato[e.button] = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { if (J.estado === 'jogo') J.j.sel = (J.j.sel + (e.deltaY > 0 ? 1 : BARRA - 1)) % BARRA; }, { passive: true });
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) J.semTrava = false; else if (J.estado === 'jogo' && !J.semTrava) pausar(); });
addEventListener('blur', () => { fecharRoda(false); J.tecla = {}; J.rato = [false, false, false]; }); addEventListener('pagehide', () => { if (!J.id) return; if (J.tela) fecharTela(); salvar(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && J.id) salvar(); });
addEventListener('resize', () => R.tamanho());

/* ---------- frentes: conteúdo feito em separado, em src/frentes/ ---------- */
// Cada uma chama novaFrente({ nome, ... }) com o que usar: tick(dt), desenhar(t), usar(alvo, item), tela(t, k), aoMudar(x, y, z, era, id), guardar() e abrir(dados).
const FRENTES = [], novaFrente = f => FRENTES.push(f), emFrentes = (gancho, ...a) => FRENTES.some(f => f[gancho]?.(...a)), abrirFrentes = () => { for (const f of FRENTES) f.abrir?.(J.frentes[f.nome]); };
//@@FRENTES@@
//@@VIDA@@
//@@FAZENDA@@
//@@MERCADO@@
//@@CENARIOS@@
//@@CARGA@@
//@@OBJETOS@@
//@@FOTO@@

/* ====================== LAÇO PRINCIPAL ====================== */
let relAgua = 0, relLava = 0, relForno = 0, relPovo = 0, relSalva = 0, relHud = 0, relVer = 0;
function simular(dt) {
  const j = J.j; if (!J.pronto) return; if (J.chegada) chegar(); J.t += dt / DIA * (J.criativo ? J.clima.ritmo ?? 1 : 1); if (J.t >= 1) { J.t -= 1; J.dia++; }
  const n = Math.max(1, Math.ceil(dt * 60)); for (let i = 0; i < n && J.estado !== 'morto'; i++) jogador(dt / n); mobs(dt); quedas(dt); soltos(dt); particulas(dt);
  J.usou = Math.max(0, (J.usou || 0) - dt); J.recarga = Math.max(0, (J.recarga || 0) - dt); J.golpe = Math.max(0, (J.golpe || 0) - dt * 3.3); andarGolpe(dt); mostrarRecarga(); J.solta = Math.max(0, (J.solta || 0) - dt * 3.5); R.dano = Math.max(j.vida <= 5 && J.estado !== 'morto' ? .35 + .15 * Math.sin(U.uTempo.value * 5) : 0, R.dano - dt * 2.2);
  if (J.estado === 'jogo') {
    const o = olho(), f = frente(); J.alvo = mirar(o, f, 5); J.alvoMob = null; let perto = Math.min(3.6, J.alvo?.t ?? 9); for (const m of J.mobs) { const h = raioCaixa(o, f, [m.p[0] - m.l, m.p[1], m.p[2] - m.l, m.p[0] + m.l, m.p[1] + m.h, m.p[2] + m.l]); if (h && h.t < perto) { perto = h.t; J.alvoMob = m; } }
    minerar(dt); atirarLaser(); comer(dt); carregarTiro(dt); if (J.rato[2] && !J.comendo) usar();
  }
  if ((relVer += dt) > .3) { relVer = 0; if (J.estado !== 'morto') { observar(); mapear(); } }
  energia(dt); fogos(dt); viver(dt);
  if ((relAgua += dt) > .22) { relAgua = 0; if (J.fluxo.size) agua(); }
  if ((relLava += dt) > .6) { relLava = 0; if (J.fluxoLava.size) lava(); }
  if ((relForno += dt) > .25) { for (const [k, c] of J.cont) if (c.t === 'ger') { const [x, y, z] = k.split(',').map(Number); if (!J.m.chunk(x >> 4, z >> 4)) continue; const tipo = blocos[J.m.get(x, y, z)]?.gerador; if (tipo && Nucleo.tickGerador(geradorEm(k), tipo, J.t < .5 && ceuAberto(x, y, z), relForno) && Math.random() < .5) part(x + sorte(.2, .8), y + .95, z + sorte(.2, .8), [.5, 1.6, 2.2], { v: [sorte(-.3, .3), 1.1, sorte(-.3, .3)], g: 0, vida: .7, tam: .06, brilho: 1.3 }); } else if (c.t === 'forno') { const on = Nucleo.tickFornalha(c, relForno), [x, y, z] = k.split(',').map(Number); if (J.m.chunk(x >> 4, z >> 4)) { const id = J.m.get(x, y, z); const nome = blocos[id].k, base = nome.replace('_on', ''); if (ehProcessador(nome) && nome.endsWith('_on') !== on) por(x, y, z, B[on ? base + '_on' : base]); if (on && Math.random() < .5) part(x + sorte(.3, .7), y + 1.05, z + sorte(.3, .7), [.3, .28, .32], { v: [0, 1, 0], g: 0, vida: 1.2, tam: .14 }); } } if (J.tela) atualizarTela();
    for (const [k, t] of J.cresce) { const r = t - relForno; if (r > 0) { J.cresce.set(k, r); continue; } const [x, y, z] = k.split(',').map(Number); if (!J.m.chunk(x >> 4, z >> 4)) continue; const id = J.m.get(x, y, z); J.cresce.delete(k); if (id === B.arbusto_vazio) por(x, y, z, B.arbusto); else if (blocos[id].cultura) avancar(x, y, z); else if (id === B.muda_fruta) brotarArvore(x, y, z); else if (blocos[id].muda) brotarDoVeu(x, y, z, B[blocos[id].muda]); else if (id === B.folha_mar) por(x, y, z, B.folha_fruta); } relForno = 0; }
  if ((relPovo += dt) > 1.4) { relPovo = 0; povoar(); } if ((relSalva += dt) > 25) { relSalva = 0; salvar(); }
}
const suav = { ceu: 1 };
function camera(dt) {
  const c = R.cam, j = J.j; c.rotation.order = 'YXZ';
  if (!j) cameraCena(c, dt);
  else if (!J.dorme || !cameraSono(c)) { const o = olho(), b = j.ritmo || 0; suav.y = suav.y === undefined || Math.abs(suav.y - o[1]) > 1.5 ? o[1] : suav.y + (o[1] - suav.y) * Math.min(1, dt * 24); c.position.set(o[0], suav.y + Math.abs(Math.sin(j.anda * 1.5)) * .045 * b, o[2]); c.rotation.set(j.pit, j.yaw, Math.sin(j.anda * 1.5) * .0035 * b + R.dano * .02); const vista = vistaAtual(); if (vista) cameraTerceira(c, vista); U.uMaoP.value.copy(c.position); if (vista) { U.uMaoP.value.set(o[0], o[1] - .4, o[2]); U.uAgua.value = NIVEL[J.m.get(Math.floor(c.position.x), Math.floor(c.position.y), Math.floor(c.position.z))] ? 1 : 0; } document.body.classList.toggle('vistaFrente', vista === 2); if (!vista) U.uAgua.value = J.subm ? 1 : 0; const l = J.m.luz(...o.map(Math.floor), 0) / 15; suav.ceu += (l * l - suav.ceu) * Math.min(1, dt * 2.2); J.livre = l > .25; J.caverna = !J.livre && J.g.coluna(Math.floor(o[0]), Math.floor(o[2])).h - o[1] > 2; R.lon.visible = !J.caverna && !J.subm; const f = OP.fov * (j.corre && b > .6 ? 1.07 : 1) * (J.subm ? .94 : 1) * (1 - forcaTiro() * .08); if (Math.abs(f - c.fov) > .05) { c.fov += (f - c.fov) * Math.min(1, dt * 8); c.updateProjectionMatrix(); } }
  const lanterna = j && J.estado !== 'morto' && naEsquerda() ? 1 : 0; const ligado = !!J.j?.jato && (J.estado === 'jogo' || J.estado === 'tela'), fogo = ligado ? .9 + Math.sin(U.uTempo.value * 37) * .1 : 0;
  U.uMao.value += (Math.max(lanterna, fogo) - U.uMao.value) * Math.min(1, dt * (ligado ? 20 : 8)); Som.jato(ligado && !(FOTO.ativo && FOTO.parado) ? 1 : 0); $('#jatofx').classList.toggle('on', ligado);
  U.uCeuCam.value = suav.ceu; R.expAlvo = (1.05 + R.noite * .85) * suav.ceu + 1.9 * (1 - suav.ceu); R.expAlvo *= 1 - .3 * (j && J.clima ? J.clima.i : 0) * suav.ceu; c.updateMatrixWorld();
}
let ult = performance.now();
function passoQuadro(dt) {
  const congelado = FOTO.segura(); if (congelado) dt = 0; // modo fotografia
  if (J.j && J.dorme) particulas(dt); else if (J.j && !congelado && (J.estado === 'jogo' || J.estado === 'tela' || J.estado === 'morto')) simular(dt); else if (!J.j) particulas(dt);
  animarBau(dt); camera(dt); FOTO.camera(); somChuva(); letreiros(); fumaca(); R.ceu(FOTO.ativo && FOTO.hora !== null ? FOTO.hora : J.t, R.q.dist); arBiomas(); arTempo(); arAmbiente(); if (J.j) chunks(R.cam.position.x, R.cam.position.z); desenharPecas(dt); tocarTema(dt); Som.musica(dt);
  if (J.estado === 'jogo' && J.pronto) mostrarFalta();
  const a = !FOTO.ativo && J.estado === 'jogo' && J.pronto && !J.alvoMob && J.alvo; R.mMarca.visible = !!a; if (a) { const c = a.cx, s = [c[3] - c[0], c[4] - c[1], c[5] - c[2]]; R.mMarca.position.set((c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2); R.mMarca.scale.set(...s.map(v => v + .006)); R.mMarca.material.uniforms.uTam.value.set(...s); R.mMarca.material.uniforms.uProg.value = J.minera?.p || 0; }
  const fo = $('#forca'); fo.hidden = !J.tiro; if (J.tiro) { fo.style.setProperty('--v', forcaTiro()); fo.classList.toggle('cheio', forcaTiro() >= 1); }
  if (!J.j) aquecer(); fecharModelos(); // modelos da arte: preparo no menu e fim do quadro
  bussola(); perigo(); minimapa(); R.desenhar(dt); if ((relHud += dt) > .08) { relHud = 0; hud(); }
}
function quadro(agora) { requestAnimationFrame(quadro); const ms = agora - ult; ult = agora; R.fps = 1000 / R.ms; R.ajustar(ms); passoQuadro(Math.min(.1, ms / 1000)); }

try {
  const texturas = pintarTexturas(); // os Workers já vão pintando enquanto o WebGL liga
  R = new Render($('#jogo'));
  // Primeira vez: escolhe a qualidade pelo tipo de placa de vídeo.
  if (!QUAL[OP.qual]) { const g = R.r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'), n = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; OP.qual = /NVIDIA|GeForce|Radeon RX|Arc|Apple M/i.test(n) ? 'alta' : 'media'; }
  R.qualidade(OP.qual); aplicarOpcoes(); $('#barra').innerHTML = Array.from({ length: BARRA }, (_, i) => `<div class="esp" data-n="${i + 1}"></div>`).join('');
  abrirTrabalhadores(); montarHistorico();
  if (TESTE) window.T = { arvoreDoVeu, tombarDoVeu, presentesDe, Som, efeito, Trilha, Ambiente, criarSomAmbiente, get efeitos() { return efeitosProntos; }, CENA, abrirCena, menuInicial, abrigo, hostisPerto, perigo, dormir, faltaPara, mostrarFalta, J, R, U, OP, aplicarOpcoes, Nucleo, por, abertura, tema, quebrar, usar, atacar, criarMob, soltar, abrirTela, fecharTela, salvar, carregar, criarMundo, ferir, ganhar, quadro: (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) passoQuadro(dt); }, simular: (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) simular(dt); } };
  await carregarMenu(texturas);
} catch (e) { console.error(e); $('#carregando')?.remove(); $('#falha').hidden = false; $('#falha p').textContent = 'O jogo precisa de WebGL 2 e não conseguiu iniciar: ' + e.message; }

/* ---------- ar dos biomas raros: céu tingido, névoa, gases, vapor, fumaça e fagulhas ---------- */
var arPronto;
function arBiomas() { (arPronto ||= criarAr())(); }
function criarAr() {
  const N_ = 420, pos = new Float32Array(N_ * 3), cor = new Float32Array(N_ * 4), tam = new Float32Array(N_ * 2), gotas = [];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('cor', new THREE.BufferAttribute(cor, 4)); geo.setAttribute('tam', new THREE.BufferAttribute(tam, 2));
  const nuvem = new THREE.Points(geo, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, uniforms: { uRuido: U.uRuido, uTela: { value: 800 } },
    vertexShader: 'in vec4 cor; in vec2 tam; uniform float uTela; out vec4 vC; out float vS; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; float d=max(1.,-v.z); gl_PointSize=min(520.,tam.x*uTela*projectionMatrix[1][1]*.5/d); vC=cor; vC.a*=smoothstep(2.,9.,d); vS=tam.y; }',
    fragmentShader: 'precision highp float; uniform sampler2D uRuido; in vec4 vC; in float vS; out vec4 saida; void main(){ vec2 p=gl_PointCoord-.5; float n=texture(uRuido,p*.55+vec2(vS,vS*1.7)).r; float a=smoothstep(.5,.08,length(p)+(n-.5)*.35)*vC.a; if(a<.004) discard; saida=vec4(vC.rgb,a); }' }));
  nuvem.frustumCulled = false; nuvem.renderOrder = 5;
  const k = [0, 0]; let conta = 0, alvo = [0, 0];
  const RODA = [[0, 0, 1], ...[30, 65].flatMap(r => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.round(Math.cos(i * .785) * r), Math.round(Math.sin(i * .785) * r), r < 40 ? .9 : .7]))];
  const medir = p => { alvo = [0, 0]; for (const [a, b, w] of RODA) { const c = J.g.coluna(Math.floor(p.x) + a, Math.floor(p.z) + b); if (c.bio === 6 || c.bio === 7) alvo[c.bio - 6] = Math.max(alvo[c.bio - 6], w); } };
  const nascer = (p, i) => {
    const bio = k[1] > k[0] ? 7 : 6;
    for (let t = 0; t < 8; t++) {
      const a = Math.random() * 6.283, r = 6 + Math.random() ** .8 * 62, x = Math.floor(p.x + Math.cos(a) * r), z = Math.floor(p.z + Math.sin(a) * r), c = J.g.coluna(x, z);
      if (c.bio !== bio) continue;
      const sorte = Math.random();
      if (bio === 6) {
        const bolha = c.poca && sorte < .8;
        return sorte > .86 ? { x, y: c.h + 1.5 + Math.random() * 6, z, vx: .25, vy: .05, vz: .12, t: 0, vida: 6 + Math.random() * 5, t0: .22, t1: .12, c: [1.6, 2.6, .35], a: .9, s: Math.random() }
          : { x, y: c.h + 1, z, vx: (Math.random() - .5) * .5, vy: bolha ? 1.1 : .35 + Math.random() * .5, vz: (Math.random() - .5) * .5, t: 0, vida: 5 + Math.random() * 5, t0: 1.2, t1: 6 + Math.random() * 6, c: bolha ? [.5, .95, .12] : [.16, .5, .16], a: bolha ? .3 : .2, s: Math.random() };
      }
      if (sorte < .32 && c.centro) { const [cx, cz] = c.centro; return { x: cx + (Math.random() - .5) * 8, y: 76 + Math.random() * 3, z: cz + (Math.random() - .5) * 8, vx: 1.5 + Math.random(), vy: 2.2 + Math.random() * 1.6, vz: .5, t: 0, vida: 9 + Math.random() * 6, t0: 6, t1: 26, c: sorte < .08 ? [.55, .1, .03] : [.075, .045, .045], a: .5, s: Math.random() }; }
      if (!c.brasa && sorte < .7) continue;
      return sorte > .55 ? { x: x + .5, y: c.h + 1, z: z + .5, vx: (Math.random() - .5) * 1.4, vy: 1.2 + Math.random() * 2.2, vz: (Math.random() - .5) * 1.4, t: 0, vida: 2 + Math.random() * 3, t0: .24, t1: .05, c: [4, 1.3, .12], a: 1, s: Math.random() }
        : { x, y: c.h + 1, z, vx: .3, vy: .8 + Math.random(), vz: .1, t: 0, vida: 4 + Math.random() * 4, t0: 1, t1: 5 + Math.random() * 4, c: c.brasa ? [.5, .14, .05] : [.14, .09, .09], a: .22, s: Math.random() };
    }
    return null;
  };
  const tinge = (alvo_, cor_, f) => U[alvo_].value.lerp(cor_, f);
  const CEU = [{ zen: v3(.015, .16, .055), hor: v3(.22, .62, .12), amb: v3(.12, .3, .1), sol: v3(1.4, 2.6, .7), luz: v3(1.1, 1.9, .65) }, { zen: v3(.10, .008, .006), hor: v3(.72, .10, .025), amb: v3(.3, .09, .06), sol: v3(3.2, .75, .25), luz: v3(1.9, .62, .35) }];
  let antes = performance.now();
  const passo_ = () => {
    const agora = performance.now(), dt = Math.min(.1, (agora - antes) / 1000); antes = agora;
    const p = R.cam.position, ceuAberto = U.uCeuCam.value;
    if (conta++ % 20 === 0) medir(p);
    for (let i = 0; i < 2; i++) k[i] += (alvo[i] - k[i]) * Math.min(1, dt * 1.4);
    const dia = Math.max(.25, R.dia);
    for (let i = 0; i < 2; i++) {
      const f = k[i] * ceuAberto; if (f < .01) continue; const c = CEU[i];
      for (const [nome, v, peso] of [['uZen', c.zen, .94], ['uHor', c.hor, .94], ['uAmb', c.amb, .7], ['uSolCor', c.sol, .8], ['uLuzCor', c.luz, .55]]) tinge(nome, v.clone().multiplyScalar(dia), f * peso);
      U.uNev.value += (Math.max(U.uNev.value, i ? .0085 : .0105) - U.uNev.value) * f; U.uBruma.value += (.75 - U.uBruma.value) * f;
    }
    const forca = Math.max(k[0], k[1]), tela = R.r.domElement.height; nuvem.material.uniforms.uTela.value = tela;
    for (let i = 0; i < N_; i++) {
      let g = gotas[i];
      if (g) { g.t += dt; if (g.t > g.vida) g = gotas[i] = null; }
      if (!g && forca > .05 && Math.random() < dt * 1.5) { g = gotas[i] = nascer(p, i); if (g) g.t = 0; }
      if (!g) { cor[i * 4 + 3] = 0; tam[i * 2] = 0; continue; }
      const q = g.t / g.vida;
      g.x += (g.vx + Math.sin(g.t * 1.3 + g.s * 9) * .25) * dt; g.y += g.vy * dt; g.z += (g.vz + Math.cos(g.t * 1.1 + g.s * 7) * .25) * dt;
      pos[i * 3] = g.x; pos[i * 3 + 1] = g.y; pos[i * 3 + 2] = g.z;
      cor[i * 4] = g.c[0]; cor[i * 4 + 1] = g.c[1]; cor[i * 4 + 2] = g.c[2]; cor[i * 4 + 3] = g.a * Math.min(1, q * 5) * (1 - q) * Math.min(1, forca * 1.4);
      tam[i * 2] = g.t0 + (g.t1 - g.t0) * q; tam[i * 2 + 1] = g.s;
    }
    for (const n of ['position', 'cor', 'tam']) geo.attributes[n].needsUpdate = true;
  };
  return () => { if (!J.g) return; if (!nuvem.parent) R.ext.add(nuvem); passo_(); };
}

/* ---------- vida no ar: pólen, vaga-lumes, pétalas, areia, flocos e poeira de caverna ---------- */
var ambPronto;
function arAmbiente() { (ambPronto ||= criarAmbiente())(); }
function criarAmbiente() {
  const N_ = 340, pos = new Float32Array(N_ * 3), cor = new Float32Array(N_ * 4), tam = new Float32Array(N_ * 2), gotas = [];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('cor', new THREE.BufferAttribute(cor, 4)); geo.setAttribute('tam', new THREE.BufferAttribute(tam, 2));
  const pontos = new THREE.Points(geo, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, uniforms: { uTela: { value: 800 } },
    vertexShader: 'in vec4 cor; in vec2 tam; uniform float uTela; out vec4 vC; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; float d=max(.5,-v.z); gl_PointSize=min(40.,tam.x*uTela*projectionMatrix[1][1]*.5/d); vC=cor; vC.a*=smoothstep(.5,2.,d); }',
    fragmentShader: 'precision highp float; in vec4 vC; out vec4 saida; void main(){ float a=smoothstep(.5,.15,length(gl_PointCoord-.5))*vC.a; if(a<.01) discard; saida=vec4(vC.rgb,a); }' }));
  pontos.frustumCulled = false; pontos.renderOrder = 4;
  const al = (a, b) => a + Math.random() * (b - a);
  const nascer = p => {
    const x = p.x + al(-22, 22), z = p.z + al(-22, 22);
    if (U.uCeuCam.value < .4) return { x, y: p.y + al(-5, 5), z: z, vx: al(-.1, .1), vy: al(-.05, .08), vz: al(-.1, .1), vida: al(4, 9), t0: .05, c: [.55, .5, .45], a: .55 };
    const c = J.g.coluna(Math.floor(x), Math.floor(z)), chao = Math.max(c.h, Nucleo.MAR) + 1, dia = R.dia, noite = R.noite;
    if (c.bio === 0) {
      if (noite > .5) return { x, y: chao + al(.3, 4), z, vx: al(-.5, .5), vy: al(-.2, .25), vz: al(-.5, .5), vida: al(4, 8), t0: .13, c: [1.6, 3.2, .7], a: 1, pisca: al(1.5, 3.5) };
      return { x, y: chao + al(.3, 6), z, vx: al(.1, .45), vy: al(-.06, .14), vz: al(-.15, .2), vida: al(5, 9), t0: .075, c: [1.5 * dia, 1.35 * dia, .6 * dia], a: .85 };
    }
    if (c.bio === 1) return { x, y: chao + al(3, 10), z, vx: al(.2, .7), vy: al(-.9, -.4), vz: al(-.3, .3), vida: al(5, 9), t0: .15, c: [.95, .28 + al(0, .2), .52].map(v => v * Math.max(.25, dia)), a: .95, roda: al(1, 3) };
    if (c.bio === 2 && c.h > Nucleo.MAR) return Math.random() < .35 ? { x, y: chao + al(0, .8), z, vx: al(3, 5.5), vy: al(-.05, .35), vz: al(.4, 1.4), vida: al(2, 4), t0: al(.7, 1.8), c: [.9, .66, .36].map(v => v * Math.max(.25, dia)), a: .14 }
      : { x, y: chao + al(0, 1.6), z, vx: al(3, 6), vy: al(-.2, .3), vz: al(.4, 1.5), vida: al(1.5, 3), t0: .055, c: [1.3, .95, .55].map(v => v * Math.max(.25, dia)), a: .9 };
    if (c.bio === 3 || c.bio === 4) return { x, y: chao + al(2, 11), z, vx: al(.1, .6), vy: al(-1.1, -.6), vz: al(-.3, .3), vida: al(5, 9), t0: al(.06, .12), c: [1.3, 1.45, 1.7].map(v => v * Math.max(.3, dia)), a: .9, roda: al(.5, 2) };
    if (c.bio === 5 && c.h <= Nucleo.MAR) return { x, y: Nucleo.MAR + al(.9, 2), z, vx: al(.3, 1), vy: al(0, .15), vz: al(-.3, .3), vida: al(3, 6), t0: al(1, 2.6), c: [.85, .95, 1.05].map(v => v * Math.max(.25, dia)), a: .07 };
    return null;
  };
  let antes = performance.now();
  return () => {
    const agora = performance.now(), dt = Math.min(.1, (agora - antes) / 1000); antes = agora;
    if (!J.g) return; if (!pontos.parent) R.ext.add(pontos);
    const p = R.cam.position, liga = OP.particulas && !U.uAgua.value; pontos.visible = liga; if (!liga) { gotas.length = 0; return; }
    pontos.material.uniforms.uTela.value = R.r.domElement.height;
    let novas = 6;
    for (let i = 0; i < N_; i++) {
      let g = gotas[i];
      if (g && (g.t += dt) > g.vida) g = gotas[i] = null;
      if (!g && novas && Math.random() < dt * 4) { novas--; g = gotas[i] = nascer(p); if (g) { g.t = 0; g.s = Math.random() * 9; } }
      if (!g) { cor[i * 4 + 3] = 0; tam[i * 2] = 0; continue; }
      const q = g.t / g.vida, r = g.roda || .2;
      g.x += (g.vx + Math.sin(g.t * r * 2 + g.s) * .3) * dt; g.y += g.vy * dt; g.z += (g.vz + Math.cos(g.t * r * 1.7 + g.s) * .3) * dt;
      pos[i * 3] = g.x; pos[i * 3 + 1] = g.y; pos[i * 3 + 2] = g.z; cor.set(g.c, i * 4);
      cor[i * 4 + 3] = g.a * Math.min(1, q * 5) * Math.min(1, (1 - q) * 4) * (g.pisca ? Math.max(0, Math.sin(g.t * g.pisca + g.s)) : 1);
      tam[i * 2] = g.t0;
    }
    for (const n of ['position', 'cor', 'tam']) geo.attributes[n].needsUpdate = true;
  };
}

/* ---------- tempestades: o céu fecha, o ar enche, a tela gela ---------- */
var tempoPronto;
function arTempo() { (tempoPronto ||= criarTempo())(); }
function criarTempo() {
  const COR = { areia: v3(.80, .47, .19), neve: v3(.62, .69, .80), chuva: v3(.15, .18, .25) };
  const NEVOA = { areia: [.0075, .017, .036], neve: [.0065, .016, .033], chuva: [.0056, .0095, .016] };
  const peso = { areia: 0, neve: 0, chuva: 0 }, alvo = { areia: 0, neve: 0, chuva: 0 };
  // Lufadas: nuvens macias de areia ou neve varrendo o chão.
  const N_ = 150, pos = new Float32Array(N_ * 3), cor = new Float32Array(N_ * 4), tam = new Float32Array(N_), puffs = [];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('cor', new THREE.BufferAttribute(cor, 4)); geo.setAttribute('tam', new THREE.BufferAttribute(tam, 1));
  const pontos = new THREE.Points(geo, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, uniforms: { uRuido: U.uRuido, uTela: { value: 800 } },
    vertexShader: 'in vec4 cor; in float tam; uniform float uTela; out vec4 vC; out float vS; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; float d=max(1.,-v.z); gl_PointSize=min(520.,tam*uTela*projectionMatrix[1][1]*.5/d); vC=cor; vC.a*=smoothstep(2.,9.,d); vS=fract(float(gl_VertexID)*.137); }',
    fragmentShader: 'precision highp float; uniform sampler2D uRuido; in vec4 vC; in float vS; out vec4 saida; void main(){ vec2 p=gl_PointCoord-.5; float n=texture(uRuido,p*.6+vec2(vS,vS*1.7)).r; float a=smoothstep(.5,.06,length(p)+(n-.5)*.5)*vC.a; if(a<.01) discard; saida=vec4(vC.rgb,a); }' }));
  pontos.frustumCulled = false; pontos.renderOrder = 6;
  // Geada nas bordas da tela: cristais desenhados uma vez.
  const tela = document.createElement('canvas'); tela.width = 960; tela.height = 540;
  tela.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;opacity:0';
  { const c = tela.getContext('2d'), L = 960, A = 540;
    const g = c.createRadialGradient(L / 2, A / 2, A * .42, L / 2, A / 2, L * .62); g.addColorStop(0, 'rgba(220,238,255,0)'); g.addColorStop(1, 'rgba(224,240,255,.85)'); c.fillStyle = g; c.fillRect(0, 0, L, A);
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    const ramo = (x, y, a, n, l) => { if (n < 1 || l < 3) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; c.strokeStyle = `rgba(240,250,255,${.14 + n * .09})`; c.lineWidth = n * .45; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); ramo(X, Y, a + (r() - .5) * .4, n - 1, l * .78); ramo(X, Y, a + 1.05, n - 2, l * .6); ramo(X, Y, a - 1.05, n - 2, l * .6); };
    for (let i = 0; i < 150; i++) { const lado = i % 4, t = r(); const [x, y, a] = lado === 0 ? [t * L, 0, 1.57] : lado === 1 ? [L, t * A, 3.14] : lado === 2 ? [t * L, A, -1.57] : [0, t * A, 0]; ramo(x, y, a + (r() - .5) * 1.4, 5, 12 + r() * 30); }
  }
  $('#jogo').after(tela);
  let antes = performance.now(), conta = 0, nivel = 1, raio = 6, clarao = 0, vento = null, gelo = 0;
  return () => {
    const agora = performance.now(), dt = Math.min(.1, (agora - antes) / 1000); antes = agora;
    U.uFecha.value = 0; U.uCob.value = 0;
    if (!J.g || !J.clima) return; if (!pontos.parent) R.ext.add(pontos);
    const p = R.cam.position, ceu = U.uCeuCam.value, c = J.clima;
    if (conta++ % 20 === 0) { alvo.areia = alvo.neve = alvo.chuva = 0; for (const [a, b] of [[0, 0], [28, 0], [-28, 0], [0, 28], [0, -28]]) { const t = tempoEm(p.x + a, p.z + b); if (t) alvo[t] += .2; } }
    for (const k in peso) peso[k] += (alvo[k] - peso[k]) * Math.min(1, dt * .9);
    nivel += ((c.n || 1) - nivel) * Math.min(1, dt * .6);
    const n0 = Math.min(1, Math.floor(nivel - 1)), fr = trava(nivel - 1 - n0, 0, 1), entre = v => v[n0] + (v[n0 + 1] - v[n0]) * fr;
    const i = c.i * ceu, tipo = Object.keys(peso).reduce((a, k) => peso[k] > peso[a] ? k : a, 'chuva'), total = peso.areia + peso.neve + peso.chuva;
    const dia = Math.max(.09, R.dia), corT = U.uCorT.value.set(0, 0, 0);
    if (total > .01) { for (const k in peso) corT.addScaledVector(COR[k], peso[k] / total); corT.multiplyScalar(dia); }
    const forca = i * total, fecha = forca * entre([.1, .55, .97]);
    U.uFecha.value = fecha; U.uCob.value = forca * entre([.3, .75, 1]);
    if (forca > .01) {
      const dens = Object.keys(peso).reduce((s, k) => s + entre(NEVOA[k]) * peso[k] / total, 0);
      U.uNev.value += (Math.max(U.uNev.value, dens) - U.uNev.value) * forca; U.uBruma.value += (Math.max(U.uBruma.value, entre([.3, .6, .85])) - U.uBruma.value) * forca;
      U.uLuzCor.value.multiplyScalar(1 - fecha * .82); U.uSolCor.value.multiplyScalar(1 - fecha); U.uAmb.value.lerp(corT.clone().multiplyScalar(.6), fecha * .7);
    }
    // Raios e trovão no temporal fechado.
    if (tipo === 'chuva' && nivel > 2.5 && c.i > .6 && J.estado !== 'pausa') { if ((raio -= dt) <= 0) { raio = 5 + Math.random() * 12; clarao = .35; const f = ceu; setTimeout(() => efeito('trovao', f), 250 + Math.random() * 900); } }
    if (clarao > 0) { clarao -= dt; const l = Math.max(0, clarao) * (Math.sin(clarao * 60) > 0 ? 5 : 1.5) * ceu; U.uAmb.value.addScalar(l * .35); U.uCorT.value.addScalar(l * .3); }
    // Lufadas.
    pontos.material.uniforms.uTela.value = R.r.domElement.height;
    const sopro = OP.particulas && tipo !== 'chuva' ? i * total * Math.max(0, nivel - 1) / 2 : 0, v = tipo === 'areia' ? 17 : 12;
    pontos.visible = sopro > .02;
    for (let k = 0; k < N_; k++) {
      let g = puffs[k]; if (g && ((g.t += dt) > g.vida)) g = puffs[k] = null;
      if (!g && sopro > .02 && Math.random() < dt * 2 * sopro) { const x = p.x + Math.random() * 70 - 45, z = p.z + Math.random() * 70 - 35, col = J.g.coluna(Math.floor(x), Math.floor(z)); g = puffs[k] = { x, y: Math.max(col.h, Nucleo.MAR) + 1 + Math.random() * 5, z, t: 0, vida: 2.5 + Math.random() * 2.5, s: 4 + Math.random() * 6 }; }
      if (!g) { cor[k * 4 + 3] = 0; tam[k] = 0; continue; }
      g.x += v * dt; g.z += v * .25 * dt; const q = g.t / g.vida;
      pos[k * 3] = g.x; pos[k * 3 + 1] = g.y; pos[k * 3 + 2] = g.z; const claro = tipo === 'areia' ? [.95 * dia, .66 * dia, .33 * dia] : [.9 * dia, .94 * dia, dia];
      cor.set(claro, k * 4); cor[k * 4 + 3] = (tipo === 'areia' ? .34 : .28) * sopro * Math.min(1, q * 4, (1 - q) * 3); tam[k] = g.s * (.7 + q * .6);
    }
    for (const a of ['position', 'cor', 'tam']) geo.attributes[a].needsUpdate = true;
    // Geada na tela: nevasca a céu aberto, e um fio dela nas noites da Geada.
    const quer = peso.neve * Math.max(i * entre([.12, .5, .95]), ceu * R.noite * .22);
    gelo += (quer - gelo) * Math.min(1, dt * .5); tela.style.opacity = J.j && (J.estado === 'jogo' || J.estado === 'tela') ? gelo.toFixed(3) : 0;
    // Vento.
    const s = Som.c; if (s && Som.ruido) {
      if (!vento) { const f = s.createBufferSource(), filtro = s.createBiquadFilter(), g = s.createGain(); f.buffer = Som.ruido; f.loop = true; filtro.type = 'bandpass'; filtro.Q.value = 1.4; g.gain.value = 0; f.connect(filtro); filtro.connect(g); g.connect(Som.fx || s.destination); f.start(); vento = { g, filtro }; }
      const liga = J.j && (J.estado === 'jogo' || J.estado === 'tela'), forte = liga ? c.i * total * entre([.06, .18, .4]) * (tipo === 'chuva' ? .5 : 1) * (.25 + .75 * ceu) : 0;
      vento.g.gain.setTargetAtTime(forte, s.currentTime, .5); vento.filtro.frequency.setTargetAtTime(380 + 240 * Math.sin(agora / 1700) + 140 * Math.sin(agora / 530), s.currentTime, .3);
    }
  };
}
