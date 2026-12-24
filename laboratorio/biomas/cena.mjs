// Edge sem janela para esta frente: portas 9641 a 9649, com a vez única da máquina pega por dentro. Não ponha com-trava.mjs por fora.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { pegar } from '../magias/trava.mjs'; import { FT } from '../fauna/mundo.mjs';
export const AQUI = path.dirname(fileURLToPath(import.meta.url)), SAIDA = path.join(AQUI, 'saida');
const { abrir: abre, dorme } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(fs.readFileSync(path.join(AQUI, '../chefes/navegador.mjs'), 'utf8').replaceAll('9611', '9641').replaceAll('9619', '9649').replaceAll('terraveu-chefes-', 'terraveu-biomas-')));
export { dorme };
export async function abrir(html, o = {}) { const solta = await pegar('biomas'); try { const n = await abre(html, o), fecha = n.fechar; n.fechar = async () => { try { await fecha(); } finally { solta(); } }; return n; } catch (e) { solta(); throw e; } }
// Mundo de teste, com o relógio na mão de quem chama e o ajudante FT da fauna.
export async function mundo({ arquivo = 'biomas.html', semente = 'terra', dif = 0, qual = 'media', largura = 1280, altura = 720 } = {}) {
  // Cópia leve só para teste: na Baixa até o mundo abrir e sem o cenário do menu, que sozinho leva a placa a cerca de 1 GB. A prova da prévia (previa.mjs) continua usando o arquivo entregue.
  const cheio = fs.readFileSync(path.join(SAIDA, arquivo), 'utf8'), leve = cheio.replace('dist: 0, qual: null', "dist: 0, qual: 'baixa'").replace('async function abrirCena() {', 'async function abrirCena() { if (TESTE) { CENA.falta = 3; return; }'); if (!leve.includes("qual: 'baixa'") || !leve.includes('CENA.falta = 3; return; }')) throw new Error('as opções padrão ou o cenário do menu mudaram de lugar'); arquivo = 'leve-' + arquivo; fs.writeFileSync(path.join(SAIDA, arquivo), leve);
  const b = await abrir(path.join(SAIDA, arquivo), { largura, altura, busca: '?teste' }); try {
    await b.espera(`document.body?.classList.contains('ok') && window.T && window.BI_T`, 150); await b.js(`T.OP.qual = '${qual}'; T.R.qualidade('${qual}'); T.R.ajustar = () => {}; 0`); await b.js(FT);
    await b.js(`(async () => { T.criarMundo('Biomas', '${semente}', ${dif}, 0); T.J.semTrava = true; window.requestAnimationFrame = () => 0; await FT.pronto(); T.J.t = .2; T.J.clima.i = 0; T.J.clima.alvo = 0; T.J.clima.chove = false; T.J.clima.t = 1e9; })()`); return b;
  } catch (e) { console.log(b.erros); await b.fechar(); throw e; }
}
