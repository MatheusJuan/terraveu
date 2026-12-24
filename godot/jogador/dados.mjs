// Tabelas que a frente jogador lê com Dados.ler(). Saem em godot/gerado/dados/, fora do Git; este comando as refaz:  node godot/jogador/dados.mjs
import fs from 'node:fs'; import path from 'node:path'; import { RAIZ, abrirJogo, gravar } from '../ferramentas/comum.mjs';
const T = await abrirJogo(), sai = (nome, v) => gravar(`dados/${nome}.json`, JSON.stringify(v));
for (const n of ['BAT', 'RESERVA', 'CUSTO_TIRO', 'ESPACOS', 'BARRA', 'DIA', 'TEMPO_TIRO', 'DURA_QUEDA', 'ALCANCE_BAU', 'DANO_DO_LUGAR', 'FOLHAS_DE', 'CORES', 'ICONES', 'TAL', 'VEIOS', 'GANHO', 'OP', 'C', 'corMedia', 'RODA', 'PESO', ...['CAMA', 'T_FUSAO', 'VEL_MK2', 'CAP_GERADOR', 'SAIDA', 'H', 'MAR', 'PILHA', 'colisao'].map(n => 'Nucleo.' + n)]) sai(n.replace('Nucleo.', ''), T.avalia(n));
// Frentes que mexem no terreno: o que já estava construído quando elas chegam fica protegido (protecao, em jogo.js).
// Os números da multiferramenta em cada módulo e nível. CORTE, FERR e danoDe são internos do núcleo: saem prontos de ferramenta().
sai('MULTI', T.avalia('Object.fromEntries(Object.keys(Nucleo.MODULOS).map(m => [m, [1, 2, 3, 4, 5].map(n => Nucleo.ferramenta({ [m]: n }, m))]))'));
sai('FRENTES_GERAR', T.avalia('Frentes.filter(f => f.gerar).map(f => f.nome)'));
sai('VERSAO', /^## ([\d.]+) \|/m.exec(fs.readFileSync(path.join(RAIZ, 'CHANGELOG.md'), 'utf8'))[1]);
// SAQUE é interno do núcleo: sai do próprio texto do arquivo.
const fonte = fs.readFileSync(path.join(RAIZ, 'src/nucleo.js'), 'utf8'), i = fonte.indexOf('const SAQUE = {'), f = fonte.indexOf('\n};', i); if (i < 0 || f < 0) throw new Error('não achei SAQUE em src/nucleo.js');
sai('SAQUE', new Function(fonte.slice(i, f + 3) + ' return SAQUE;')());
process.exit(0);
