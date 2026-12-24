// Gabarito do passe do modo fotografia: o shader de src/foto.js, no Edge, sobre uma imagem e uma profundidade inventadas. Quem compara é provas/tela_passe.gd.
//   node godot/ferramentas/foto-passe.mjs      (pega a própria vez)
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { abrir } from '../../laboratorio/fauna/edge.mjs'; import { pegar } from '../../laboratorio/magias/trava.mjs'; import { RAIZ, gravar } from './comum.mjs';
const F = fs.readFileSync(path.join(RAIZ, 'src/foto.js'), 'utf8'), DIST = /const DIST = '([^']+)'/.exec(F)[1], PASSE = /mat = novo\(`([\s\S]*?)`, \{/.exec(F)[1];
const L = 640, A = 360, P = [.07, 700], CASOS = [{ uFoco: 2, uAbr: 1 }, { uFoco: 60, uAbr: 1 }, { uFoco: 12, uAbr: .5, uPico: 1 }, { uFoco: 12, uAbr: 1, uNit: .7, uSat: .4, uGrao: .3 }, { uBri: .1, uCon: 1.3, uSat: 1.6, uTemp: .5, uMat: -.4, uNit: 1, uVin: .8, uSep: .3, uBarra: 2.39 }, { uFoco: 3, uPico: 1, uGrao: .6, uT: 123 }];
// As duas entradas, com a altura contada de cima: xadrez com pontos claros; um poste perto, o chão subindo até o fundo, e o céu.
const cor = (x, y) => x % 40 === 20 && y % 30 === 15 ? [255, 255, 255] : [(x >> 3) + (y >> 3) & 1 ? 217 : 51, Math.round(x / L * 255), Math.round(y / A * 255)];
const z = (x, y) => x > 240 && x < 300 && y > 60 ? 2 : y > 216 ? 3 + (A - y) / 144 * 30 : y < 80 ? 700 : 60;
const uA = Buffer.alloc(L * A * 4), uZ = new Float32Array(L * A); for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) { const i = y * L + x; uA.set([...cor(x, y), 255], i * 4); uZ[i] = z(x, y); }
const solta = await pegar('godot-tela'), a = await abrir(pathToFileURL(path.join(RAIZ, 'terraveu.html')).href + '?teste', { L: 640, A: 360 });
try {
  await a.espera(`window.T&&T.U.uRuido.value&&document.body.classList.contains('ok')`);
  const saida = await a.js(`(()=>{ const L=${L}, A=${A}, [n,f]=${JSON.stringify(P)}, r=T.R.r, de=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
    const ca=de('${uA.toString('base64')}'), cz=new Float32Array(de('${Buffer.from(uZ.buffer).toString('base64')}').buffer), a=new Uint8Array(L*A*4), z=new Float32Array(L*A);
    for(let y=0;y<A;y++) for(let x=0;x<L;x++){ const de_=y*L+x, i=(A-1-y)*L+x; for(let k=0;k<4;k++) a[i*4+k]=ca[de_*4+k]; const d=(f+n-2*f*n/cz[de_])/(f-n); z[i]=(d+1)/2; }
    const g=r.getContext();
    // Texturas e desenho direto no WebGL, para nada do three mexer na cor.
    const tex=(fi,fo,ti,d,filtro)=>{ const t=g.createTexture(); g.bindTexture(g.TEXTURE_2D,t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); g.pixelStorei(g.UNPACK_ALIGNMENT,1); g.texImage2D(g.TEXTURE_2D,0,fi,L,A,0,fo,ti,d); for(const [p,v] of [[g.TEXTURE_MIN_FILTER,filtro],[g.TEXTURE_MAG_FILTER,filtro],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D,p,v); return t; };
    const sh=(t,s)=>{ const o=g.createShader(t); g.shaderSource(o,'#version 300 es\\n'+s); g.compileShader(o); if(!g.getShaderParameter(o,g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; }, p=g.createProgram();
    g.attachShader(p,sh(g.VERTEX_SHADER,'out vec2 vUv; void main(){ vec2 q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vUv=q*.5+.5; gl_Position=vec4(q,0.,1.); }')); g.attachShader(p,sh(g.FRAGMENT_SHADER,${JSON.stringify('precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 cor; ' + DIST + PASSE)})); g.linkProgram(p); if(!g.getProgramParameter(p,g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    const tA=tex(g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,a,g.LINEAR), tZ=tex(g.R32F,g.RED,g.FLOAT,z,g.NEAREST), tS=tex(g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,g.NEAREST), fb=g.createFramebuffer(), va=g.createVertexArray();
    g.bindFramebuffer(g.FRAMEBUFFER,fb); g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tS,0); g.viewport(0,0,L,A); g.bindVertexArray(va); g.disable(g.DEPTH_TEST); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.disable(g.SCISSOR_TEST); g.useProgram(p);
    const u=(k,v)=>{ const l=g.getUniformLocation(p,k); if(l) Array.isArray(v)?g.uniform2f(l,...v):g.uniform1f(l,v); }; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D,tA); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,tZ); g.uniform1i(g.getUniformLocation(p,'uA'),0); g.uniform1i(g.getUniformLocation(p,'uZ'),1);
    const l=[]; for(const c of ${JSON.stringify(CASOS)}){ u('uTam',[L,A]); u('uPerto',n); u('uLonge',f); for(const [k,v] of Object.entries({uFoco:10,uPico:0,uBri:0,uCon:1,uSat:1,uTemp:0,uMat:0,uNit:0,uVin:0,uGrao:0,uSep:0,uBarra:0,uT:0,...c})) u(k,v); u('uRaio',(c.uAbr||0)*A*.022); g.drawArrays(g.TRIANGLES,0,3); const o=new Uint8Array(L*A*4), q=new Uint8Array(L*A*4); g.readPixels(0,0,L,A,g.RGBA,g.UNSIGNED_BYTE,o); for(let y=0;y<A;y++) q.set(o.subarray((A-1-y)*L*4,(A-y)*L*4),y*L*4); let s=''; for(let i=0;i<q.length;i+=32768) s+=String.fromCharCode(...q.subarray(i,i+32768)); l.push(btoa(s)); } return l; })()`);
  gravar('provas/tela/passe.json', JSON.stringify({ L, A, planos: P, casos: CASOS, cor: uA.toString('base64'), z: Buffer.from(uZ.buffer).toString('base64'), saida })); console.log(saida.length, 'casos,', a.erros.length ? 'erros: ' + a.erros.slice(0, 3).join(' | ') : 'sem erro');
} finally { await a.fechar(); solta(); }
process.exit(0);
