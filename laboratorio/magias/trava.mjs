// Um navegador de teste por vez neste computador, entre todas as frentes: a placa integrada divide a memória, e dois jogos abertos não cabem.
// A vez é um arquivo na pasta temporária, criado de forma exclusiva. Quem morre sem soltar não prende ninguém: vale o processo vivo e o sinal de vida de até 60 s.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const ARQ = path.join(os.tmpdir(), 'terraveu-navegador.trava'), ABRE = 2.5, espera = ms => new Promise(f => setTimeout(f, ms)); export const livre = () => os.freemem() / 2 ** 30;
const dono = () => { try { return { ...JSON.parse(fs.readFileSync(ARQ, 'utf8')), idade: Date.now() - fs.statSync(ARQ).mtimeMs }; } catch { return null; } }, vivo = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
// Espera a vez e 2,5 GB livres (ou `abre`, para um programa mais leve que o navegador), até vinte minutos. Devolve a função que solta.
export async function pegar(frente, abre = ABRE) {
  for (const t = Date.now(); ; await espera(900)) {
    if (Date.now() - t > 12e5) throw new Error('vinte minutos sem conseguir a vez do navegador'); const d = dono(); if (d && (d.idade > 6e4 || !vivo(d.pid))) { try { fs.unlinkSync(ARQ); } catch {} continue; }
    if (d || livre() < abre) continue; try { fs.writeFileSync(ARQ, JSON.stringify({ frente, pid: process.pid, desde: new Date().toISOString() }), { flag: 'wx' }); } catch { continue; }
    await espera(300); if (dono()?.pid !== process.pid) continue; // duas sessões podem limpar a mesma trava vencida ao mesmo tempo: fica quem ainda for o dono
    const bate = setInterval(() => { try { fs.utimesSync(ARQ, new Date(), new Date()); } catch {} }, 5000), solta = () => { clearInterval(bate); if (dono()?.pid === process.pid) try { fs.unlinkSync(ARQ); } catch {} }; bate.unref?.(); process.once('exit', solta); return solta;
  }
}
