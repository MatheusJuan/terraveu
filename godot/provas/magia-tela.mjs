// Roda uma prova com imagem fora da tela de quem usa o computador. Chame pela vez:
//   node godot/ferramentas/vez.mjs tela "node godot/provas/magia-tela.mjs <pasta de saída> [nomes]"     PROVA=magia_tela por padrão
import { naMesa } from '../ferramentas/abrir-godot.mjs'; import { EXE, GODOT } from '../ferramentas/comum.mjs';
const p = naMesa(EXE, ['--path', GODOT, '-s', `res://provas/${process.env.PROVA || 'magia_tela'}.gd`, '--', ...process.argv.slice(2)]); let pid; const t = setTimeout(() => { if (pid) try { process.kill(pid); } catch {} p.kill(); }, +(process.env.SEGUNDOS || 80) * 1e3);
for (const c of [p.stdout, p.stderr]) c.on('data', d => { pid ??= +/mesa: processo (\d+)/.exec(String(d))?.[1] || undefined; process.stdout.write(d); }); p.on('close', c => { clearTimeout(t); process.exit(c ?? 1); });
