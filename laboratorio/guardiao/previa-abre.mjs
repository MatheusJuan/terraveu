// Abre a prévia como o jogador abre, sem o modo de teste, e entra pelo painel: node laboratorio/guardiao/previa-abre.mjs <html> <foto.jpg>
process.env.BASE ??= '9681'; const { abrir, dorme } = await import('../magias/navegador.mjs'), n = await abrir(process.argv[2], { largura: 1280, altura: 720 });
try {
  await n.espera(`document.querySelector('#revisao') && document.body.classList.contains('ok')`, 90); const modo = await n.js('typeof window.T'); await n.js(`document.querySelector('#revisao [data-r=entrada]').click(); 0`); await n.espera(`document.body.dataset.estado && document.body.dataset.estado!=='menu' && document.querySelector('#carga').hidden`, 90); await dorme(4000); await n.foto(process.argv[3]);
  console.log(JSON.stringify({ modoDeTeste: modo, estado: await n.js('document.body.dataset.estado'), recado: await n.js(`document.querySelector('#recado').textContent`), chaves: await n.js(`Object.keys(localStorage).map(k=>k.split(':')[0]).filter((k,i,l)=>l.indexOf(k)===i)`), erros: n.erros.slice(0, 2) }));
} finally { await n.fechar(); } process.exit(0);
