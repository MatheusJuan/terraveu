// Três luzes para o piso da arena, lado a lado, só com bloco que existe: node laboratorio/guardiao/piso.mjs <pasta>. Troca os blocos no mundo de teste; o jogo fica como está.
import fs from 'node:fs'; import path from 'node:path'; import { cena } from './cena.mjs'; const [, , pasta] = process.argv, D = path.join(pasta, 'piso'); fs.mkdirSync(D, { recursive: true });
const n = await cena({ largura: 960, altura: 540, dist: 5 });
// Cada opção parte do piso original. lume: troca as nove pedras acesas do piso. cristais: violeta ao pé do muro. pilares: um bloco no alto de cada pilar. roxa: a luz das magias, desenhada, no meio da arena.
const OPCOES = { 'a-lume': '', 'b-violeta': 'lume(B.basalto); cristais(16); Q.roxa=1;', 'c-violeta-e-lanternas': 'lume(B.basalto); cristais(16); pilares(B.lanterna); beira(B.lanterna,8); Q.roxa=1;' }, FOTOS = process.env.FOTOS?.split(',') || Object.keys(OPCOES);
try {
  await n.mundo(); await n.js('Q.hud(0); 0');
  await n.js(`(async()=>{ Q.inteiro=true; await Q.noObs(8,3); T.J.criativo=T.J.voa=true; const o=Q.obs(), {J}=T, B=Q.N.B, chao=(u,v)=>{ const p=Q.em(u,v); return [Math.floor(p[0]),Math.floor(p[2])]; };
    Q.trocas=[]; const muda=(x,y,z,id)=>{ Q.trocas.push([x,y,z,J.m.get(x,y,z)]); T.por(x,y,z,id,false); }; Q.volta=()=>{ for(const [x,y,z,id] of Q.trocas.reverse()) T.por(x,y,z,id,false); Q.trocas=[]; Q.roxa=0; };
    Q.roda=(id,n,r,giro)=>{ for(let k=0;k<n;k++){ const a=(k+giro)*Math.PI*2/n, [x,z]=chao(Math.cos(a)*r,Math.sin(a)*r); if(!J.m.get(x,o.y+1,z)) muda(x,o.y+1,z,id); } }; Q.cristais=n=>Q.roda(B.cristalao_v,n,14.1,.5); Q.beira=(id,n)=>Q.roda(id,n,14.2,.25);
    Q.lume=id=>{ for(let a=-15;a<=15;a++) for(let b=-15;b<=15;b++) if(J.m.get(o.x+a,o.y,o.z+b)===B.lume) muda(o.x+a,o.y,o.z+b,id); }; Q.pilares=id=>{ for(const [u,v] of T.GU_FR.PILARES){ const [x,z]=chao(u,v); let y=o.y+1; while(Q.N.SOLIDO[J.m.get(x,y,z)]) y++; muda(x,y,z,id); } };
    // A mesma conta de nascimento do jogo à noite: luz quente até 3 e luz fria até 7 contam como escuro.
    Q.nasce=()=>{ let casas=0, escuras=0; for(let a=-15;a<=15;a++) for(let b=-15;b<=15;b++){ if(Math.hypot(a,b)>15) continue; const x=o.x+a, z=o.z+b, y=o.y+1; if(J.m.get(x,y,z)) continue; casas++; if(J.m.luz(x,y,z,1)<=3&&J.m.luz(x,y,z,2)<=7) escuras++; } return [casas,escuras]; };
    const d=Object.getPrototypeOf(T.R).desenhar; T.R.desenhar=function(dt){ if(Q.roxa) T.MG_T.luzes.push({id:'arena',p:Q.em(0,0,4.5),raio:20,cor:T.MG_VEU.luz,forca:.75}); if(Q.cam){ const c=T.R.cam; c.position.set(...Q.cam.de); c.up.set(0,1,0); c.lookAt(...Q.cam.para); c.fov=Q.cam.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); } return d.call(this,dt); }; Q.livre=1; return 1; })()`);
  for (const [nome, faz] of Object.entries(OPCOES)) {
    const conta = await n.js(`(async()=>{ const B=Q.N.B, {lume,cristais,pilares,beira}=Q; Q.volta(); ${faz} T.J.t=.72; for(let i=0;i<30;i++) T.quadro(1); await Q.pronto(); return Q.nasce(); })()`); console.log(nome, `casas ${conta[0]}, escuras ${conta[1]} (${Math.round(conta[1] / conta[0] * 100)}%)`);
    if (FOTOS.includes(nome)) for (const [vista, de, para, t, magia] of [['noite', [12.5, 3, 6], [-6, -1, 1.6], .72, 0], ['noite-com-magia', [12.5, 3, 6], [-6, -1, 1.6], .72, 1], ['dia', [12.5, 3, 6], [-6, -1, 1.6], .2, 0]]) { await n.js(`T.MG.ativas.length=0; T.J.mobs.length=0; T.J.j.p=Q.em(12,9,14); T.J.j.v=[0,0,0]; Q.camera(Q.em(${de}),Q.em(${para}),62); ${magia ? `{ const p=Q.em(1,-1); T.MG_lanca('selo',p,{s:7}); }` : ''} for(let i=0;i<${magia ? 85 : 45};i++){ T.J.t=${t}; T.J.j.v=[0,0,0]; T.quadro(1); } T.R.exp=T.R.expAlvo; T.quadro(1); 0`); await n.foto(path.join(D, `${nome}-${vista}.jpg`), 90); }
  }
  console.log(n.erros.length ? n.erros.slice(0, 2).join('\n') : 'sem erro');
} finally { await n.fechar(); } process.exit(0);
