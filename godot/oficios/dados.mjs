// As tabelas da fazenda, dos ofícios e do mercado, direto do jogo: node godot/oficios/dados.mjs
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const nomes = 'CULTURAS NOME_Q SUFIXO METAS PONTOS_META MISSOES COMIDA PEIXES BRIGAS BARRA_PESCA MERCADORES PROPRIAS CONVERSAS DICAS SAUDACOES POSTO AMIGO CATEGORIAS QUANTIAS DESTINOS ICONES TRAJES'.split(' ');
process.exit(spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), '../ferramentas/dados.mjs'), ...nomes], { stdio: 'inherit' }).status);
