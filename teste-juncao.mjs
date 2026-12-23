// O que uma frente do pacote 2 combina com a outra, e só aparece com as quatro juntas. node teste-juncao.mjs
import { cena } from './laboratorio/chefes/cena.mjs';
const falhas = [], confere = (nome, ok, info) => { console.log(ok ? 'ok    ' : 'FALHOU', nome, JSON.stringify(info)); if (!ok) falhas.push(nome); };
const n = await cena({ largura: 640, altura: 360, qual: 'baixa', rapido: true });
try {
  await n.mundo();
  // Clima e Sandworm: a luta levanta areia com o céu limpo, mais na última fase, e o ar limpa depois.
  const areia = await n.js(`(async()=>{ const s=Q.sino(); await Q.ir(s.x+.5,s.z+12.5); const a=Q.arena(); await Q.ir(a[0],a[1]); T.J.clima={chove:false,i:0,n:1,t:1e6}; T.R.desenhar=dt=>{ T.U.uTempo.value+=dt; }; /* o relógio do clima anda sem pintar a tela */ T.quadro(60); const antes=T.CL.areia, r=[]; for(const v of [300,60]){ const m=Q.chama(); m.vida=v; for(let i=0;i<360;i++){ T.J.j.vida=20; m.vida=v; T.quadro(1); } r.push([T.CH_faseDe?.(m)??m.ch.fase,+T.J.chefeAreia.toFixed(2),+T.CL.areia.toFixed(2)]); } T.J.mobs.splice(T.J.mobs.indexOf(T.CH.m),1); for(let i=0;i<900;i++){ T.J.j.vida=20; T.quadro(1); } return {antes,r,depois:+T.CL.areia.toFixed(2)}; })()`);
  confere('Sandworm levanta areia sem tempestade, mais no fim da luta, e o ar limpa', areia.antes === 0 && areia.r[0][2] > .05 && areia.r[1][2] > areia.r[0][2] + .2 && areia.depois < .05, areia);
  // Robôs e chefes: o Escavador não tira nada das costelas do sino nem da toca, e o mesmo chão vale fora delas.
  const cava = `(x0,x1,y0,y1,z0,z1,dentro)=>{ const r={e:[0,0,0]}; let sim=0,solo=0; for(let x=x0;x<=x1;x++) for(let y=y0;y<=y1;y++) for(let z=z0;z<=z1;z++){ if(T.CH_arenaEm(x,y,z)!==dentro) continue; if(T.J.m.get(x,y,z)) solo++; if(T.RO_cavavel(r,x,y,z)) sim++; } return [solo,sim]; }`;
  const sino = await n.js(`(async()=>{ const s=Q.sino(), c=${cava}; await Q.ir(s.x+.5,s.z+12.5); return [c(s.x-16,s.x+16,s.h-3,s.h,s.z-16,s.z+16,true),c(s.x-16,s.x+16,s.h-3,s.h,s.z-16,s.z+16,false)]; })()`);
  confere('Escavador: nada no sino, e areia em volta liberada', sino[0][0] > 100 && sino[0][1] === 0 && sino[1][1] > 100, sino);
  const toca = await n.js(`(async()=>{ const t=await Q.salao(), c=${cava}; return [c(t.x-14,t.x+14,t.y-3,t.y+4,t.z-14,t.z+14,true),c(t.x-30,t.x+30,t.y-3,t.y+4,t.z-30,t.z+30,false)]; })()`);
  confere('Escavador: nada na toca do Urso-coruja, e a montanha em volta liberada', toca[0][0] > 100 && toca[0][1] === 0 && toca[1][1] > 50, toca);
  // Robôs e fauna: todo animal novo que come entra no Cuidador pelos dados dele, e a Sentinela enxerga os hostis novos.
  const bichos = await n.js(`(()=>{ const novos=['fujao','raposa','tatu','cabra','caranguejo','mariposa','coruja'], maus=['escorpiao','lobo','cipo','aranha']; const ha=k=>Object.keys(T.MOB).some(q=>q===k||q.startsWith(k)); return { faltam:[...novos,...maus].filter(k=>!ha(k)), mansos:novos.filter(k=>T.MOB[k]?.mau), hostis:maus.filter(k=>T.MOB[k]&&!T.MOB[k].mau), comida:Object.keys(T.COMIDA) }; })()`);
  confere('As onze criaturas existem na junção, cada uma do lado certo', !bichos.faltam.length && !bichos.mansos.length && !bichos.hostis.length, bichos);
  // Frente que chega depois a um mundo já começado: respeita o que foi construído até ali, não mexe na lista das outras, e a lista dela não muda mais.
  const chega = await n.js(`(async()=>{ const espera=async()=>{ for(let i=0;i<1500&&!T.J.pronto;i++){ T.quadro(1); await new Promise(f=>setTimeout(f,8)); } }, abre=async id=>{ T.menuInicial(); T.J.id=null; T.carregar(id); T.J.semTrava=true; await espera(); }, obra=(dx)=>{ const [x,y,z]=T.J.j.p.map(Math.floor); T.por(x+dx,y+6,z,T.Nucleo.B.tabua); return T.Nucleo.chave(x+dx>>4,z>>4); };
    T.criarMundo('Chegada','77',0,0); T.J.semTrava=true; await espera(); const id=T.J.id, nasce={...T.J.protege}, a=obra(2); T.salvar(); const nova={nome:'nova',gerar:()=>0}; Frentes.push(nova); try { await abre(id); const chegou=T.J.protege.nova.includes(a), chefes=T.J.protege.chefes.length, n1=T.J.protege.nova.length, b=obra(40); T.salvar(); await abre(id); return { nasce, chegou, chefes, fixa:T.J.protege.nova.length===n1&&!T.J.protege.nova.includes(b), feito:[...T.J.ed.keys()].includes(b) }; } finally { Frentes.splice(Frentes.indexOf(nova),1); } })()`);
  confere('Frente nova num mundo já começado protege o que existia, e só ela', chega.nasce.chefes?.length === 0 && chega.chegou && chega.chefes === 0 && chega.fixa && chega.feito, chega);
  // O Lume-gigante da 1.54 é árvore do Véu sem muda: o Lenhador o deixa de pé, e continua cortando as outras.
  const lume = await n.js(`(()=>{ const {J}=T, {B,blocos,chave}=T.Nucleo, [x,,z]=J.j.p.map(Math.floor), ergue=(X,base,caule)=>{ for(let y=0;y<=blocos[base].alto-1;y++){ J.m.mudar(X,100+y,z,y?caule:base); J.ed.get(chave(X>>4,z>>4))?.delete(X&15|(z&15)<<4|100+y<<8); } return T.RO_arvore(X,100,z); }; return [ergue(x+2,B.arv_lume,B.caule_lume)&&1, ergue(x+5,B.arv_lumeira,B.caule_mar)?.muda]; })()`);
  confere('Lenhador deixa o Lume-gigante, que não tem muda, e corta a lumeira', !lume[0] && lume[1] === 'muda_lumeira', lume);
  confere('sem erro na página', !n.erros.length, n.erros.slice(0, 3));
} finally { await n.fechar(); }
if (falhas.length) { console.log(falhas.length + ' falha(s)'); process.exitCode = 1; }
