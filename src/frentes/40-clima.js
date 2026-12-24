/* ====================== CHUVA, NEVE E AREIA ====================== */
// O que cai do céu, desenhado de uma vez só, e o som da chuva. Céu, névoa, raios, geada, lufadas e vento são de arTempo, em jogo.js; as regras são de vida.js.
// vida.js e jogo.js chamam desenharChuva e somChuva, que moram aqui. Nada é salvo: tudo sai de J.clima, do bioma e da câmera.

// Quanto cabe em cada qualidade com o tempo em força 2. A força muda a quantidade, a queda e o vento, na proporção que o jogo já usava.
const CL_QTD = { baixa: { chuva: 2000, neve: 1700, areia: 1300, pingo: 80 }, media: { chuva: 4000, neve: 3600, areia: 2800, pingo: 170 }, alta: { chuva: 6000, neve: 5200, areia: 4200, pingo: 260 }, ultra: { chuva: 8500, neve: 7500, areia: 6000, pingo: 380 } };
const CL_FORCA = { chuva: { n: [.7, 1.1, 1.8], queda: [17, 20, 25], sopro: [.3, 4, 10] }, neve: { n: [.4, 1, 2.1], queda: [1.6, 2.6, 3.6], sopro: [.6, 5, 13] }, areia: { n: [.4, 1.1, 2.4], queda: [.3, .5, .8], sopro: [6, 12, 21] } }, CL_TIPOS = Object.keys(CL_FORCA);
const CL = { g: null, col: null, cam: null, pos: 0, baixo: 0, minimo: 1e9, t: 0, nivel: 1, chuva: 0, neve: 0, areia: 0, solo: 0, molha: 0, somT: 0, som: null, desl: [v3(), v3(), v3()] };

/* ---------- mapa do céu ---------- */
// 64 × 64 colunas em volta da câmera, no endereço (x & 63, z & 63): andar só troca as que entram.
// Em cada uma, a altura do bloco mais alto que segura a chuva (negativa se for água) e o que cai ali, pelo tempoEm do jogo.
const CL_LADO = 64, CL_topo = new Float32Array(CL_LADO * CL_LADO * 4), CL_dono = new Int32Array(CL_LADO * CL_LADO * 2).fill(1 << 30);
const CL_ALTO = blocos.map((_, i) => NIVEL[i] ? .87 : LAVA[i] ? 1 : Math.max(0, ...colisao[i].map(c => Math.min(1, c[4]))));
const CL_mapa = new THREE.DataTexture(CL_topo, CL_LADO, CL_LADO, THREE.RGBAFormat, THREE.FloatType);
function CL_topoEm(x, z) {
  const c = J.m.chunk(x >> 4, z >> 4); if (!c) return Nucleo.H; // ainda não carregou: nada cai ali
  const i = x & 15 | (z & 15) << 4; for (let y = Math.min(c.topo, Nucleo.H - 1); y >= 0; y--) { const v = c.b[i | y << 8]; if (SOLIDO[v] || NIVEL[v] || LAVA[v]) return NIVEL[v] ? -(y + CL_ALTO[v]) : y + CL_ALTO[v]; }
  return 0;
}
function CL_varrer(n) {
  const cx = Math.floor(R.cam.position.x) - CL_LADO / 2, cz = Math.floor(R.cam.position.z) - CL_LADO / 2; let mudou = false;
  while (n--) {
    const p = CL.pos, x = cx + p % CL_LADO, z = cz + (p / CL_LADO | 0), k = x & CL_LADO - 1 | (z & CL_LADO - 1) * CL_LADO, y = CL_topoEm(x, z), i = k * 4;
    if (CL_dono[k * 2] !== x || CL_dono[k * 2 + 1] !== z) { CL_dono[k * 2] = x; CL_dono[k * 2 + 1] = z; const t = tempoEm(x, z); CL_TIPOS.forEach((n, q) => { CL_topo[i + 1 + q] = +(n === t); }); mudou = true; }
    if (CL_topo[i] !== y) { CL_topo[i] = y; mudou = true; }
    CL.minimo = Math.min(CL.minimo, Math.abs(y)); if ((CL.pos = (p + 1) % (CL_LADO * CL_LADO)) === 0) { CL.baixo = CL.minimo; CL.minimo = 1e9; }
  }
  if (mudou) CL_mapa.needsUpdate = true;
}
const CL_no = (x, z, c = 0) => CL_topo[((Math.floor(x) & CL_LADO - 1) + (Math.floor(z) & CL_LADO - 1) * CL_LADO) * 4 + c];
// Quanto de cada tempo há em volta: é o que faz a passagem de um bioma ao outro ser gradual.
const CL_RODA = [[0, 0]]; for (const r of [5, 11, 18]) for (let k = 0; k < 8; k++) CL_RODA.push([Math.cos(k * .785 + r) * r, Math.sin(k * .785 + r) * r]);

// O construtor trocou o que cai do céu: todas as colunas são refeitas.
function CL_refazer() { CL_dono.fill(1 << 30); }

/* ---------- desenho ---------- */
const CL_U = { uTopo: { value: CL_mapa }, uDesl: { value: CL.desl }, uVel: { value: [v3(), v3(), v3()] }, uAte: { value: new THREE.Vector4() }, uQtd: { value: new THREE.Vector4() } };
// Uma chamada para tudo. Cada instância é um retângulo de quatro pontos: o número dela decide o que é, onde nasce e a velocidade.
// O lugar vem do tempo e do vento, preso ao mundo e repetido em três caixas em volta da câmera (11, 22 e 44 blocos): perto, meio e longe.
const CL_VS = /* glsl */`${COMUM}
precision highp int; uniform sampler2D uTopo; uniform vec3 uDesl[3],uVel[3]; uniform vec4 uAte,uQtd;
out vec3 vP; out vec2 vQ; flat out vec4 vC; flat out vec4 vT;
vec3 sorte(int a,int b,int c){ uvec3 v=uvec3(a,b,c)*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return vec3(v>>8u)/16777216.; }
vec4 coluna(vec2 p){ return texelFetch(uTopo,ivec2(floor(p))&63,0); }
void main(){
  vec2 canto=position.xy*.5; gl_Position=vec4(9.,9.,9.,1.); vC=vec4(0.); vT=vec4(0.); vP=vec3(0.); vQ=position.xy;
  int id=gl_InstanceID, k=id<int(uAte.x)?0:id<int(uAte.y)?1:id<int(uAte.z)?2:3; int i=k==0?id:id-int(uAte[k-1]);
  vec3 a=sorte(i,k,7),b=sorte(i,k,19); float n=uQtd[k], alfa=clamp((n-float(i))/(n*.2+1.),0.,1.); // as últimas entram e saem aos poucos
  vec3 luz=uAmb*1.2+uLuzCor*.24, ar=mix(uHor,uCorT,uFecha); // ar: a cor do horizonte com o tempo fechando
  if(k==3){ // respingo: anel deitado ou gotículas que saltam
    float u=uTempo*(2.1+b.x)+b.y*9., t=fract(u); vec3 s=sorte(i,k+int(floor(u))%4096,31); vec2 q=uCam.xz+mod(s.xy*26.-uCam.xz,26.)-13.; vec4 C=coluna(q); bool agua=C.x<0.; float y=abs(C.x), d=length(vec3(q.x,y,q.y)-uCam);
    alfa*=C.y*(1.-t)*smoothstep(13.,6.,d); if(alfa<.01) return; bool anel=agua||b.z<.45; float r=anel?mix(.03,agua?.17:.1,sqrt(t)):.13; vec2 c=canto*2.*r;
    vec3 lado=normalize(cross(vec3(0.,1.,0.),uCam-vec3(q.x,y,q.y)+vec3(1e-3))); vP=anel?vec3(q.x+c.x,y+.025,q.y+c.y):vec3(q.x,y+r*.9,q.y)+lado*c.x+vec3(0.,c.y,0.);
    vT=vec4(3.,anel?0.:1.,t,b.x); vC=vec4(mix(luz,ar,.45)*1.5,alfa*(anel?.34:.5)); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); return;
  }
  float caixa=b.x<.14?11.:b.x<.48?22.:44.; vec3 cx=vec3(caixa,min(caixa,22.),caixa); float f=(k==0?13.+floor(b.y*7.):10.+floor(b.y*13.))/16.; vec3 meio=uCam+vec3(0.,k==2?0.:cx.y*.16,0.), rel=mod(a*cx+uDesl[k]*f-meio,cx)-cx*.5, p=meio+rel, v=uVel[k]*f;
  bool leve=k==1; float s,L; if(k==0){ s=.0075; L=length(v)*mix(.02,.032,b.z); } else if(leve){ s=mix(.04,.095,b.z*b.z); L=max(length(v)-2.6,0.)*.017; } else { s=mix(.01,.024,b.z); L=length(v)*mix(.02,.045,b.y); }
  // A deriva entra depois da conta da caixa, então nunca salta.
  if(leve) p+=vec3(sin(uTempo*(.5+b.z)+a.x*40.),.35*sin(uTempo*(.8+a.z)+a.y*50.),cos(uTempo*(.4+a.y)+a.z*40.))*.32; else if(k==2){ // a areia corre rente ao chão, acompanhando as dunas
    vec2 e=vec2(1.6,-1.6); float chao=(abs(coluna(p.xz).x)*2.+abs(coluna(p.xz+e.xx).x)+abs(coluna(p.xz+e.yy).x)+abs(coluna(p.xz+e.xy).x)+abs(coluna(p.xz+e.yx).x))/6.;
    p.y=chao+.06+a.y*a.y*a.y*5.5+sin(uTempo*(2.+b.z*3.)+a.x*50.+p.x*.4)*.12; rel.y=0.; }
  vec4 C=coluna(p.xz), D=coluna(p.xz+(a.yz-.5)*14.); float topo=abs(C.x), d=length(p-uCam); // o tipo é lido um pouco ao lado: na divisa os dois tempos se misturam
  alfa*=D[k+1]*smoothstep(.5,.36,max(abs(rel.x),abs(rel.z))/caixa)*smoothstep(.5,.4,abs(rel.y)/cx.y)*smoothstep(.5,leve?2.4:1.7,d)*exp(-pow(d*uNev,3.));
  if(alfa<.01||p.y+L<topo) return;
  vec3 dir=normalize(v), olho=(uCam-p)/d, lado=normalize(cross(dir,olho)+vec3(1e-5)), junto=leve?normalize(mix(cross(olho,lado),dir,clamp(L*9.,0.,1.))):dir;
  // Nunca mais fina que um ponto da tela: o que faltar de largura vira transparência, e nada pisca ao longe.
  float px=uRes.y*.5*projectionMatrix[1][1]*s/d, falta=min(px/1.25,1.); s/=falta; alfa*=pow(falta,leve?1.5:.8);
  vP=p+lado*canto.x*s+junto*canto.y*(L+s); vT=vec4(float(k),L/s,b.y*6.28+uTempo*(b.x-.5)*1.6,a.z);
  float mao=uMao*clamp(1.-length(uMaoP-p)/9.,0.,1.); luz+=vec3(.9,.55,.27)*mao*mao;
  vC=k==0?vec4(mix(luz*vec3(.92,1.,1.08),ar,.4)*1.5+vec3(.012,.016,.022),alfa*mix(.7,.58,smoothstep(3.,18.,d))):leve?vec4(luz*vec3(1.2,1.24,1.32)+uCorT*uFecha*.85,alfa*.92):vec4((mix(luz*vec3(1.75,1.3,.78),uCorT*1.45,uFecha)+vec3(.03,.021,.011))*(a.z<.4?.42:1.15),alfa*mix(.75,.5,a.y));
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`;
const CL_FS = /* glsl */`
in vec3 vP; in vec2 vQ; flat in vec4 vC; flat in vec4 vT; out vec4 cor; uniform sampler2D uTopo;
#ifndef DIRETO
uniform sampler2D uProf;
#endif
void main(){
#ifndef DIRETO
  if(gl_FragCoord.z>texelFetch(uProf,ivec2(gl_FragCoord.xy),0).r) discard; // atrás do terreno: com água ou vidro, a cena está num alvo que não guarda essa profundidade
#endif
  if(vT.x<2.5&&vP.y<abs(texelFetch(uTopo,ivec2(floor(vP.xz))&63,0).x)) discard; // debaixo de teto ou chão, ponto a ponto
  float a;
  if(vT.x<.5) a=(1.-vQ.x*vQ.x)*smoothstep(-1.,-.55,vQ.y)*smoothstep(1.,-.1,vQ.y);
  else if(vT.x<2.5){ // floco ou grão: uma cápsula de borda irregular, esticada pelo vento
    vec2 q=vec2(vQ.x,vQ.y*(vT.y+1.)); q.y-=clamp(q.y,-vT.y,vT.y); float g=atan(q.y,q.x)+vT.z,r=length(q);
    if(vT.x<1.5) r*=1.+(.13*sin(g*2.+vT.w*20.)+.1*sin(g*5.-vT.w*31.))*smoothstep(3.,.5,vT.y); a=smoothstep(1.,.1,r)*mix(1.,smoothstep(1.,.2,abs(vQ.y)),clamp(vT.y*.4,0.,1.)); }
  else if(vT.y<.5){ float r=length(vQ); a=smoothstep(.28,0.,abs(r-.72)); }
  else { a=0.; for(int j=0;j<4;j++){ float h=fract(vT.w*(7.3+float(j)*3.1)+float(j)*.37), x=(h-.5)*2.*vT.z, y=vT.z*(1.7+h)*(1.-vT.z)*1.6-1.; a=max(a,smoothstep(.17,.03,length(vQ-vec2(x,y)))); } }
  a*=vC.a; if(a<.004) discard; cor=vec4(vC.rgb*a,a);
}`;
Object.assign(Render.prototype, {
  materiaisExtras() {
    if (!this.mClima) { // a mesma geometria do quad, para carga.js compilar já a variante certa do shader
      const g = new THREE.InstancedBufferGeometry().copy(this.quad.geometry); g.instanceCount = 0;
      this.cli = new THREE.Scene(); this.mClima = new THREE.Mesh(g); this.mClima.frustumCulled = false; this.cli.add(this.mClima);
    }
    const soma = { transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }, feito = o => this.mat(CL_VS, CL_FS, o, CL_U);
    this.aquece = true; return { clima: this.mClima.material = feito({ m: soma }), climaD: feito({ m: { ...soma, depthTest: true }, defines: { DIRETO: 1 } }) };
  },
  sobreCena(cena) {
    if (this.aquece) { this.aquece = false; for (const m of [this.m.climaD, this.m.clima]) { this.mClima.material = m; this.r.compile(this.cli, this.cam); } } // depois de trocar a qualidade, a próxima chuva não espera pelo shader
    if (!this.mClima.geometry.instanceCount) return;
    // Sem água nem vidro por perto, a cena ainda está presa à profundidade: vale o teste da placa. Senão, o shader lê a profundidade.
    this.mClima.material = cena === this.a ? this.m.climaD : this.m.clima; this.r.setRenderTarget(cena); this.r.render(this.cli, this.cam);
  },
});

/* ---------- a cada quadro ---------- */
function desenharChuva(t) {
  const g = R.mClima.geometry, dt = trava(t - CL.t, 0, .1); CL.t = t;
  if (!J.j || !J.clima) { CL.g = null; CL.areia = g.instanceCount = U.uMolha.value = U.uPingo.value = 0; return; }
  const cam = R.cam.position, novo = CL.g !== J.g, salto = novo || CL.cam.distanceTo(cam) > 12, tudo = CL_LADO * CL_LADO; if (novo) { CL.g = J.g; CL.cam = v3(); } CL.cam.copy(cam);
  if (CL.col !== J.g.coluna || novo) { CL.col = J.g.coluna; CL_dono.fill(1 << 30); }
  if (salto) CL.pos = 0; CL_varrer(salto ? tudo : Math.min(tudo, Math.ceil(tudo * dt / .35)));

  // Pesos: quanto do entorno é de cada tempo, vezes a intensidade. A força muda no mesmo passo de arTempo.
  const w = [0, 0, 0]; for (const [x, z] of CL_RODA) for (let k = 0; k < 3; k++) w[k] += CL_no(cam.x + x, cam.z + z, k + 1) / CL_RODA.length;
  const c = J.clima, I = c.i, vai = (k, alvo, s) => { const v = novo ? alvo : CL[k] + (alvo - CL[k]) * (1 - Math.exp(-dt * s)); CL[k] = Math.abs(v - alvo) < .002 ? alvo : v; };
  vai('nivel', c.n || 1, .6); vai('chuva', I * w[0], 1.1); vai('neve', I * w[1], 1.1); vai('areia', Math.max(I * w[2], J.chefeAreia || 0), 1.1); vai('solo', w[0], 1.1);
  CL.molha = novo ? I : trava(CL.molha + (I > .3 ? dt / 16 * I : -dt / 45));
  const n0 = Math.min(1, Math.floor(CL.nivel - 1)), fr = trava(CL.nivel - 1 - n0), entre = v => v[n0] + (v[n0 + 1] - v[n0]) * fr;

  // O caminho andado pelo vento é somado aqui: se fosse tempo × velocidade, mudar a força faria a chuva inteira saltar.
  CL_TIPOS.forEach((k, i) => { const F = CL_FORCA[k], s = entre(F.sopro), D = CL.desl[i].addScaledVector(CL_U.uVel.value[i].set(s, -entre(F.queda), s * .25), dt); for (const e of ['x', 'y', 'z']) D[e] = (D[e] % 704 + 704) % 704; }); // 704 é múltiplo das três caixas em qualquer velocidade (n/16)

  // Nada é desenhado debaixo d'água, no fundo da terra ou com "Partículas no ar" desligado.
  const q = CL_QTD[R.nomeQ], ve = OP.particulas && U.uAgua.value < .5 && CL.baixo < cam.y + 20, qt = CL_TIPOS.map(k => q[k] * CL[k] * entre(CL_FORCA[k].n)); qt.push(q.pingo * CL.chuva * entre(CL_FORCA.chuva.n));
  let s = 0; CL_U.uQtd.value.fromArray(qt); CL_U.uAte.value.fromArray(qt.map(v => s += ve ? Math.ceil(v) : 0)); g.instanceCount = s;
  U.uMolha.value = CL.molha * CL.solo; U.uPingo.value = R.nomeQ === 'baixa' ? 0 : CL.chuva * entre([.45, .75, 1]);
}

/* ---------- som da chuva ---------- */
// O som aprovado na prévia (chuva, em criarEfeitos), sustentado: um chiado em 1700 Hz e uns 22 pingos por segundo. Um filtro fecha debaixo de teto, e tudo some no fundo da terra. O vento e o trovão são de arTempo.
function CL_ligarSom(c) {
  const s = c.createBufferSource(), faixa = c.createBiquadFilter(), leito = c.createGain(), teto = c.createBiquadFilter(), sai = c.createGain();
  s.buffer = Som.ruido; s.loop = true; faixa.type = 'bandpass'; faixa.frequency.value = 1700; faixa.Q.value = .4; leito.gain.value = .12; teto.type = 'lowpass'; teto.frequency.value = 9000; teto.Q.value = .3; sai.gain.value = 0;
  s.connect(faixa); faixa.connect(leito); leito.connect(teto); teto.connect(sai); sai.connect(Som.fx); s.start();
  return { teto, sai };
}
// Pingos dos próximos 0,1 s, passando pelo mesmo abafamento do leito.
function CL_pingos(c, destino) {
  for (let i = 0; i < 2; i++) {
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + sorte(0, .1), dura = sorte(.015, .04), f = 3600 * sorte(.6, 1.5);
    s.buffer = Som.ruido; s.loop = true; b.type = 'bandpass'; b.Q.value = 4; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(3600, t + dura);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07 * sorte(.5, 1), t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + dura);
    s.connect(b); b.connect(g); g.connect(destino); s.start(t, Math.random()); s.stop(t + dura + .02);
  }
}
function somChuva() {
  const c = Som.c; if (!c || !Som.ruido) return; const vivo = J.j && J.clima && CL.g && (J.estado === 'jogo' || J.estado === 'tela'), t = c.currentTime;
  if (!CL.som) { if (!vivo) return; CL.som = CL_ligarSom(c); } // na entrada do mundo, atrás da tela de carregamento
  if (vivo && t - CL.somT < .1) return; CL.somT = t; if (!vivo) return void CL.som.sai.gain.setTargetAtTime(0, t, .25);
  const [x, y, z] = J.j.p, topo = (a, b) => Math.abs(CL_no(x + a, z + b)), cruz = (d, f) => [[0, 0], [d, 0], [-d, 0], [0, d], [0, -d]].map(p => f(...p)), livre = cruz(2, (a, b) => +(topo(a, b) <= y + 1.7)), aberto = livre[0] * .5 + (livre[1] + livre[2] + livre[3] + livre[4]) * .125, fundo = Math.max(0, Math.min(...cruz(6, topo)) - y - 4);
  CL.som.teto.frequency.setTargetAtTime(620 * 14.5 ** aberto, t, .25); CL.som.sai.gain.setTargetAtTime(CL.chuva * (.8 + .2 * CL.nivel) * Math.exp(-fundo / 5) * (.5 + .5 * aberto), t, .3);
  if (CL.chuva > .02 && fundo < 20) CL_pingos(c, CL.som.teto);
}
if (TESTE) queueMicrotask(() => Object.assign(window.T, { CL, CL_U, CL_topoEm, CL_ligarSom, tempoEm, exposto })); // para os testes
