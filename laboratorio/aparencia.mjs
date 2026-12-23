// Contrato da aparência: validação tolerante, troca sem vazar malha e independência entre pessoas, armadura e cores. Uso: node aparencia.mjs <jogo.html>
import assert from 'node:assert/strict'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { abrir } from './navegador.mjs';
const b = await abrir(pathToFileURL(path.resolve(process.argv[2])).href + '?teste', { largura: 480, altura: 270 });
try {
  await b.espera(`document.body?.classList.contains('ok') && !!window.T`);
  const r = await b.js(`(() => { const { aparenciaValida: V, APARENCIA: A, CORTES, SKINS, R } = T, r = {}, igual = (a, b) => JSON.stringify(a) === JSON.stringify(b), malhas = () => R.pec.children.length;
    r.lixo = [null, undefined, '', 'texto', 7, [], {}, { pele: 'red', corte: 'constructor', luz: null }, { corte: '__proto__' }].every(x => igual(V(x), A)); r.novo = V(null) !== V(null) && V(A) !== A; r.guarda = igual(V({ ...A, pele: '#ABCDEF', corte: 'longo', extra: 1 }), { ...A, pele: '#ABCDEF', corte: 'longo' }); r.padraoIntacto = igual(A, SKINS[0] && Object.fromEntries(Object.keys(A).map(k => [k, SKINS[0][k]])));
    // Duas pessoas no menu, sem mundo nem jogador: cada uma com sua cor.
    const p = s => ({ p: [s, 0, 0], v: [0, 0, 0], yaw: 0, pit: 0, chao: true }), a = p(0), c = p(2); T.quadro(3); const n0 = malhas(); T.desenharPessoa(a, V(SKINS[1]), 1, .016, [15, 0, 0]); T.desenharPessoa(c, V(SKINS[2]), 1, .016, [15, 0, 0]); const n1 = malhas(); r.criaUmaVez = n1 > n0;
    for (let i = 0; i < 200; i++) T.desenharPessoa(a, V({ ...SKINS[1], cabelo: '#' + (i * 80000 + 1048576).toString(16).padStart(6, '0') }), 1 + i / 60, .016, [15, 0, 0]); r.corNaoCriaMalha = malhas() === n1;
    for (let i = 0; i < 40; i++) for (const k in CORTES) T.desenharPessoa(a, V({ ...SKINS[1], corte: k }), 5, .016, [15, 0, 0]); r.corteNaoVaza = malhas() === n1;
    T.soltarPessoa(a); T.soltarPessoa(c); r.devolveTudo = malhas() === n0; T.soltarPessoa(a); // soltar de novo não falha
    // Armadura por cima não muda as cores de baixo.
    const d = p(1); T.desenharPessoa(d, V(SKINS[3]), 1, .016, [15, 0, 0]); const n2 = malhas(), corpo = R.pec.children.slice(n0, n2), h = () => corpo.map(o => [...o.geometry.attributes.iC.array].reduce((s, v) => (s * 31 + Math.round(v * 1e4)) | 0, 7)).join(); const antes = h(); d.veste = ['elmo_ferro', 'peito_prisma', 'bota_couro'].map(k => ({ k, mk: 3 })); T.desenharPessoa(d, V(SKINS[3]), 1, .016, [15, 0, 0]); r.armaduraNaoPinta = h() === antes; T.soltarPessoa(d);
    T.usarAparencia({ corte: 'moicano' }); T.usarAparencia('quebrado'); T.usarAparencia(null); return r; })()`);
  console.log(JSON.stringify(r)); for (const [k, v] of Object.entries(r)) assert.equal(v, true, k); assert.deepEqual(b.erros.filter(e => !/X3595/.test(e)), []); console.log('aparência: ok');
} finally { await b.fechar(); }
