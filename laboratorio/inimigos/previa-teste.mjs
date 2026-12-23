// Abre a prévia, clica nos botões da arena e guarda uma foto de cada momento. Pega a vez do navegador sozinho, nas portas 9661 a 9669.
//   node laboratorio/inimigos/previa-teste.mjs <pasta da prévia> <pasta das fotos> [vigia,vulto,...]
process.env.BASE ||= '9661'; process.env.FRENTE ||= 'inimigos'; const { abrir, dorme } = await import('../magias/navegador.mjs'); import path from 'node:path';
const [, , pasta, fotos, so] = process.argv, n = await abrir(path.join(pasta, 'inimigos.html'), { largura: 960, altura: 540, busca: '?teste' }), js = n.js, foto = k => n.foto(path.join(fotos, k + '.jpg'), 92);
const clica = (r, v = '') => js(`(()=>{ const b=document.querySelector('#revisao [data-r="${r}"][data-v="${v}"]'); if(!b) return 'SEM BOTÃO ${r} ${v}'; b.click(); return document.querySelector('#revisao p').textContent; })()`), olha = k => js(`(()=>{ const m=T.J.mobs.find(m=>m.t==='${k}'&&m.previa); return m&&JSON.stringify([m.fz,+(m.fzT||0).toFixed(2),+m.vida.toFixed(1)]); })()`);
let falhou = 0; const confere = (nome, ok, info = '') => { console.log(ok ? 'ok    ' : 'FALHOU', nome, info); if (!ok) falhou++; };
try {
  await n.espera(`document.body.classList.contains('ok') && document.querySelector('#revisao')`); await js(`T.OP.qual='${process.env.QUAL || 'baixa'}'; T.OP.dist=4; T.R.qualidade(T.OP.qual); T.R.ajustar=()=>{}; T.J.semTrava=true; T.aplicarOpcoes(); 0`); /* ?teste e alcance curto: o menu inteiro gasta mais de 1 GB, e a memória do computador é dividida */ await clica('arena'); await n.espera(`T.J.j && T.J.pronto && !T.J.chegada`, 90); await dorme(2500); await clica('kit'); await foto('arena');
  const quem = (so || await js(`T.IN_NO_JOGO.join()`)).split(',');
  for (const k of quem) {
    console.log(k, '·', await clica('chama', k)); await dorme(600); confere(k + ' aparece na arena', !!await olha(k), await olha(k)); const vistos = new Set();
    for (let i = 0, t = Date.now(); Date.now() - t < 7000; i++) { const e = JSON.parse(await olha(k) || 'null'); if (e && !vistos.has(e[0])) { vistos.add(e[0]); await dorme(250); await foto(`${k}-${vistos.size}-${e[0]}`); } await dorme(60); } console.log('  momentos vistos:', [...vistos].join(', '), '· vida do jogador', await js(`+T.J.j.vida.toFixed(1)`)); await clica('cura');
  }
  await clica('atuais'); await dorme(1200); await foto('ao-lado-dos-atuais'); await clica('limpa'); await dorme(400); confere('limpar esvazia a arena', await js(`!T.J.mobs.some(m=>m.previa)`)); confere('salvamento próprio', await js(`Object.keys(localStorage).every(k=>k.startsWith('terraveu-previa-inimigos-p3:'))`)); confere('sem erro na página', !n.erros.length, n.erros.join(' | ').slice(0, 600));
} finally { await n.fechar(); } process.exit(falhou ? 1 : 0);
