// Salvamento em arquivos, no lugar do localStorage. Só Node: não depende do Electron, para o teste rodar sozinho.
const fs = require('node:fs'), path = require('node:path');

// As chaves do jogo viram nome de arquivo, então só passam as que ele usa.
const CHAVE = /^terraveu(-teste)?:(?:(opcoes)|(mundos)|m:([a-z0-9]{1,24}))$/;
const FORMATO = 'terraveu-mundos';

function abrir(base) {
  const arquivo = chave => {
    const c = CHAVE.exec(chave); if (!c) throw new Error('chave recusada: ' + String(chave).slice(0, 60));
    // Opções ficam fora de saves/: qualidade gráfica é de cada máquina e não deve ir para a nuvem.
    return c[2] ? path.join(base, `opcoes${c[1] || ''}.json`) : path.join(base, 'saves' + (c[1] || ''), (c[4] ? 'm-' + c[4] : 'mundos') + '.json');
  };
  const valido = a => { try { const t = fs.readFileSync(a, 'utf8'); JSON.parse(t); return t; } catch { return null; } };

  function gravar(chave, texto) {
    const a = arquivo(chave), tmp = a + '.tmp'; fs.mkdirSync(path.dirname(a), { recursive: true });
    const f = fs.openSync(tmp, 'w'); try { fs.writeFileSync(f, texto); fs.fsyncSync(f); } finally { fs.closeSync(f); }
    if (fs.existsSync(a)) fs.renameSync(a, a + '.bak');
    fs.renameSync(tmp, a);
  }
  // O jogo não espera o disco: o texto entra na fila e é gravado logo depois, fora do quadro.
  // A espera deixa passar a sequência de um salvamento (mundo, lista) antes de ocupar este processo com o disco.
  // Se falhar, continua na fila, tenta de novo a cada segundo, e a gravação seguinte lança o erro para o jogo mostrar o aviso.
  const fila = new Map(); let falha = null, relogio = null;
  function escoar() { clearTimeout(relogio); relogio = falha = null; for (const [c, t] of fila) { try { gravar(c, t); fila.delete(c); } catch (e) { falha = e; } } if (falha) relogio = setTimeout(escoar, 1000); }
  function guardar(chave, texto) { arquivo(chave); fila.set(chave, texto); clearTimeout(relogio); relogio = setTimeout(escoar, 50); if (falha) throw falha; }

  // Arquivo ilegível nunca é jogado fora: vai para o lado e a cópia anterior assume.
  function ler(chave) {
    if (fila.has(chave)) return fila.get(chave);
    const a = arquivo(chave), bom = valido(a); if (bom !== null) return bom;
    const havia = fs.existsSync(a), copia = valido(a + '.bak');
    if (havia) fs.renameSync(a, `${a}.ilegivel-${Date.now()}`);
    if (copia !== null) { fs.copyFileSync(a + '.bak', a); return copia; }
    // Sem lista, o jogo gravaria uma nova por cima e esconderia os mundos que ainda existem.
    if (path.basename(a) === 'mundos.json') { escoar(); const l = refazerLista(path.dirname(a)); if (l.length) { const t = JSON.stringify(l); gravar(chave, t); return t; } }
    return null;
  }
  function refazerLista(pasta) {
    let nomes = []; try { nomes = fs.readdirSync(pasta); } catch { return []; }
    return nomes.flatMap(n => {
      const id = /^m-([a-z0-9]+)\.json$/.exec(n)?.[1], t = id && valido(path.join(pasta, n)); if (!t) return [];
      const s = JSON.parse(t); return [{ id, nome: 'Mundo recuperado', seed: s.seed, dif: s.dif, criativo: s.criativo, dia: s.dia, nivel: s.j?.nivel || 0, em: fs.statSync(path.join(pasta, n)).mtimeMs }];
    }).sort((a, b) => b.em - a.em);
  }
  function apagar(chave) { const a = arquivo(chave); fila.delete(chave); for (const n of [a, a + '.bak']) fs.rmSync(n, { force: true }); }

  const pref = teste => teste ? 'terraveu-teste:' : 'terraveu:';
  function exportar(jogo, teste) {
    const mundos = JSON.parse(ler(pref(teste) + 'mundos') || '[]').flatMap(info => { const t = ler(pref(teste) + 'm:' + info.id); return t ? [{ info, dados: JSON.parse(t) }] : []; });
    return { formato: FORMATO, versao: 1, jogo, mundos };
  }
  // Sempre cria mundos novos: nada que já existe é substituído. Confere tudo antes de gravar o primeiro.
  function importar(texto, jogo, teste) {
    let p; try { p = JSON.parse(texto); } catch { throw new Error('O arquivo não é um JSON válido.'); }
    if (p?.formato !== FORMATO || p.versao !== 1 || !Array.isArray(p.mundos) || !p.mundos.length) throw new Error('O arquivo não tem mundos do Terravéu.');
    if (p.jogo && maior(p.jogo, jogo)) throw new Error(`Estes mundos são da versão ${p.jogo}, mais nova que esta (${jogo}). Atualize o jogo antes de importar.`);
    for (const { info, dados: d } of p.mundos) if (typeof info?.nome !== 'string' || !Number.isFinite(d?.seed) || !Array.isArray(d.j?.p) || d.j.p.length !== 3 || !d.j.p.every(Number.isFinite) || typeof d.ed !== 'object' || !d.ed || !Array.isArray(d.cont)) throw new Error('Há um mundo incompleto no arquivo. Nada foi importado.');
    // Uma lista antiga ainda na fila seria gravada depois, por cima da nova.
    escoar(); if (falha) throw falha;
    const lista = JSON.parse(ler(pref(teste) + 'mundos') || '[]'), usados = new Set(lista.map(m => m.id)); let n = Date.now();
    const novos = p.mundos.map(({ info, dados }) => {
      let id; do id = (n++).toString(36); while (usados.has(id) || fs.existsSync(arquivo(pref(teste) + 'm:' + id))); usados.add(id);
      gravar(pref(teste) + 'm:' + id, JSON.stringify(dados));
      return { ...info, id, nome: info.nome.slice(0, 30), seed: dados.seed };
    });
    gravar(pref(teste) + 'mundos', JSON.stringify([...novos, ...lista]));
    return novos.length;
  }
  return { ler, gravar: guardar, escoar, apagar, exportar, importar };
}
const maior = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };

module.exports = { abrir, FORMATO };
