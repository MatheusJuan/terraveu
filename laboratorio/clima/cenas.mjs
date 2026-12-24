// Cenas fixas do clima: mesma semente, lugar, câmera e hora para fotos, medida e testes. Edge sem janela, salvamento de teste.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { abrir } from '../../objetos/navegador.mjs';
export const AQUI = path.dirname(fileURLToPath(import.meta.url)), SAIDA = path.join(AQUI, 'saida');
// x, z, giro, inclinação e altura a mais, na semente 2024. Relevo novo (1.52 em diante) e o de mundos antigos.
export const NOVO = { chuva: [25, 1, -.8, -.05, 1], bosque: [-69, 19, .6, -.05, 1], praia: [-58, 331, 1.75, -.2, 1], neve: [-145, -84, -.9, -.04, 1], picos: [-473, 173, 1.2, -.08, 1], areia: [193, 1, .6, -.03, 1], pantano: [217, 152, .6, -.04, 1], vulcao: [-347, -1298, .6, -.02, 1] };
export const VELHO = { chuva: [0, 0, -.8, -.05, 1], praia: [187, 451, -1.75, -.16, 1], neve: [-79, -53, -.6, -.04, 1], areia: [104, 32, 2.2, -.02] };
// arTempo, arBiomas e arAmbiente usam o relógio do computador: aqui ele é virtual e só anda com C.anda. RELOGIO é o de verdade, para medir.
export const PREPARA = salvo => `(async()=>{ const {J,R,U,Nucleo:N}=T, B=N.B; window.RELOGIO=performance.now.bind(performance); let agora=RELOGIO(); performance.now=()=>agora;
  ${salvo ? `localStorage.setItem('terraveu-teste:mundos',${JSON.stringify(JSON.stringify([{ id: 'velho', nome: 'Velho', seed: 2024, dif: 1, criativo: 1, dia: 1, nivel: 0, em: 1 }]))}); localStorage.setItem('terraveu-teste:m:velho',${JSON.stringify(salvo)}); T.carregar('velho');` : `T.criarMundo('Clima','2024',1,1);`}
  J.semTrava=true; J.j.voa=true; J.voa=true; Object.assign(T.OP,{guia:0,som:0,musica:0}); await espera(); J.j.inv[0]=N.novo('multi'); J.j.sel=0;
  const topo=(x,z)=>{ for(let y=N.H-1;y>0;y--){ const v=J.m.get(x,y,z); if(N.SOLIDO[v]||N.NIVEL[v]) return y; } return 0; }, pausa=ms=>new Promise(f=>setTimeout(f,ms));
  const C=window.CENA_={ topo, hora:.2, olho:null, fixo(){ for(const k of ['mobs','part','solto','proj','quedas','peixes']) J[k].length=0; J.rebanho=[]; J.dif=0; J.aveC=null; J.t=C.hora; const o=C.olho; if(o) Object.assign(J.j,{p:[o[0],o[1],o[2]],v:[0,0,0],yaw:o[3],pit:o[4],pico:o[1],anda:0,ritmo:0}); J.clima.t=1e6; },
    anda(n,dt=1/60){ for(let i=0;i<n;i++){ C.fixo(); agora+=dt*1000; T.quadro(1,dt); } },
    // Passa o tempo sem desenhar: para o clima chegar aonde vai.
    passa(n,dt=.05){ const d=Object.hasOwn(R,'desenhar')&&R.desenhar; R.desenhar=dt=>{ U.uTempo.value+=dt; }; C.anda(n,dt); if(d) R.desenhar=d; else delete R.desenhar; C.anda(3); },
    async cheio(){ const ok=()=>J.pronto&&J.hor&&!J.horPede&&J.lista?.every(([x,z,d])=>{ if(d>J.lista.D+.5) return true; const c=J.m.chunk(x,z); return c&&c.g&&!c.sujo&&!c.pend; }), d=Object.hasOwn(R,'desenhar')&&R.desenhar; R.desenhar=()=>{}; let i=0; for(;i<6000&&!(i>20&&ok());i++){ C.fixo(); T.quadro(1,0); await pausa(1); } if(d) R.desenhar=d; else delete R.desenhar; if(!ok()) throw new Error('terreno incompleto'); },
    async ir(x,z,yaw,pit,alto=0){ C.olho=[x+.5,80,z+.5,yaw,pit]; J.pronto=false; await C.cheio(); C.olho[1]=topo(x,z)+1.02+alto; await C.cheio(); },
    // força 0 a 3, já no ponto: arTempo leva alguns segundos para chegar lá, então quem chama anda o relógio.
    tempo(n){ J.clima.chove=n>0; J.clima.i=n>0?1:0; if(n) J.clima.n=n; },
    // Caixa em volta do jogador: raio r, teto a h blocos do piso. aberta: sem a parede da frente.
    casa(aberta=true,r=3,h=4){ const [x,y,z,yaw]=C.olho.map((v,i)=>i<3?Math.floor(v):v), f=[-Math.sin(yaw),-Math.cos(yaw)], fx=Math.abs(f[0])>Math.abs(f[1])?Math.sign(f[0]):0, fz=fx?0:Math.sign(f[1]), py=y-1; C.obra=[];
      for(let a=-r;a<=r;a++) for(let b=-r;b<=r;b++) for(let q=0;q<=h;q++){ const frente=(fx?a*fx:b*fz)===r, borda=Math.abs(a)===r||Math.abs(b)===r, lado=Math.abs(fx?b:a); const id=q===0||q===h?B.tabua:frente&&aberta?(lado===r?B.tijolo:0):borda?B.tabua:0, p=[x+a,py-1+q,z+b]; C.obra.push([...p,J.m.get(...p)]); T.por(...p,id,false); } },
    desmancha(){ for(const [x,y,z,id] of C.obra.reverse()) T.por(x,y,z,id,false); C.obra=null; } };
  return true; })()`;
// versao: caminho do HTML; sem ele, o src/ de agora.
export async function abrirClima({ html, largura = 1280, altura = 720, qual = 'media', porta, salvo, limite = 100 } = {}) {
  if (html) process.env.DEPOIS = html; else delete process.env.DEPOIS;
  if (porta && await fetch(`http://127.0.0.1:${porta}/json/version`).then(() => 1, () => 0)) throw new Error(`a porta ${porta} está em uso`);
  const n = await abrir({ largura, altura, porta }), fechar = n.fechar, prazo = setTimeout(async () => { console.log('tempo esgotado:', html || 'src'); await fechar(); process.exit(1); }, limite * 1000); n.fechar = () => { clearTimeout(prazo); return fechar(); }; // fecha o navegador antes de sair: morto de fora, ele ficaria aberto
  return preparar(n, 'depois', { qual, salvo });
}
export async function preparar(n, versao, { qual = 'media', salvo } = {}) {
  await n.ir(versao); await n.js(`T.OP.qual='${qual}'; T.R.qualidade('${qual}'); T.R.ajustar=()=>{}; T.aplicarOpcoes(); 0`); await n.js(PREPARA(salvo)); const L = salvo ? VELHO : NOVO;
  n.ir_ = lugar => n.js(`CENA_.ir(${L[lugar] || lugar})`);
  n.foto = async (arq, qualidade = 90) => { await n.js('T.R.exp=T.R.expAlvo; CENA_.anda(2); 0'); const r = await n.cmd('Page.captureScreenshot', { format: 'jpeg', quality: qualidade }); fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, Buffer.from(r.result.data, 'base64')); return arq; };
  return n;
}
