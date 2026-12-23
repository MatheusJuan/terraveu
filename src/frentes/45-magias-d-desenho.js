/* ====================== MAGIAS DO VÉU: SHADER E DESENHO ====================== */
// Três malhas instanciadas (anel, fio, grão) e um shader só. Alfa pré-multiplicado: a mesma chamada soma luz e escurece, e o violeta não some na areia nem na neve de dia.
// Cada instância leva sete vec4, na ordem em que MG_anel, MG_fio e MG_grao escrevem.
const MG_U = { uMgSinais: { value: null }, uMgAlt: { value: null }, uMgEmi: { value: 1 }, uMgSol: { value: 0 } };
const MG_VS = /* glsl */`${COMUM}
precision highp int; in vec4 mA,mB,mC,mD,mE,mF,mG; uniform sampler2D uMgAlt;
out vec4 vC; out vec4 vD; out vec4 vQ; flat out vec4 vF;
const float PI=3.14159265;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
vec3 gira(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
// Ponto do anel no ângulo a, deslocado w dentro da faixa.
vec3 noAnel(float a,float w){ return vec3(cos(a),0.,sin(a))*(mA.w+w*cos(mF.z))+vec3(0.,w*sin(mF.z),0.); }
// Ponto do fio em k: curva pelo ponto de controle, mais a rachadura, que se mexe devagar e é presa nas pontas.
vec2 no(float n){ float s=mG.w*7.1; return vec2(h1(n+s)-.5+.35*sin(mF.w+n*2.3),h1(n*3.7+s)-.5+.35*cos(mF.w*1.2+n*1.7)); }
vec3 noFio(float k,vec3 u,vec3 v){ vec3 p=mix(mix(mA.xyz,mE.xyz,k),mix(mE.xyz,mB.xyz,k),k); float f=k*clamp(floor(length(mB.xyz-mA.xyz)*2.1+.5),3.,14.), n=floor(f); vec2 q=mix(no(n),no(n+1.),f-n); // poucos trechos retos, conforme o comprimento
  return p+(u*q.x+v*q.y*.6)*mE.w*2.*min(1.,6.*k*(1.-k)); }
void main(){
  float parte=floor(uv.x*.1+.01); vC=vec4(mC.rgb,mC.w); vD=mD; vQ=vec4(0.); vF=vec4(parte,0.,0.,0.); gl_Position=vec4(9.,9.,9.,1.); vec3 P; float alfa=mD.w;
  if(parte>3.5){ // grão
    P=mA.xyz+gira(mB,position*vec3(mA.w,mA.w*mE.x,mA.w)); vec3 n=gira(mB,normalize(normal*vec3(1.,1./mE.x,1.))); vQ=vec4(uv.x-40.,uv.y,.5+.5*dot(n,normalize(vec3(.35,.8,.45))),pow(1.-abs(dot(n,normalize(uCam-P))),2.));
  } else {
    float e=position.y, lado=position.z; vec3 T; float esp;
    if(parte<2.5){
      float seg=mF.w, i=position.x; if(i>seg-.5) return; float s=(i+e)/seg*2.-1., meio=(i+.5)/seg*2.-1., q=mE.w, cai=0., ponta=1.; vec3 solto=vec3(0.);
      if(q>0.){ // parte-se em 6 a 8 arcos, que abrem espaço, caem e somem. Cada um afina até a ponta, como lâmina: corte reto pareceria um retângulo solto
        float n=6.+floor(h1(mG.w)*3.), id=floor((meio*.5+.5)*n), h=h1(id+mG.w*3.), c=(id+.5)/n*2.-1.; float i0=ceil(id*seg/n-.5), i1=ceil((id+1.)*seg/n-.5); ponta=1.-smoothstep(.35,1.,abs(i+e-(i0+i1)*.5)/max((i1-i0)*.5,.5))*min(1.,q*7.); s=mix(c,s,1.-.4*q); cai=q*q*(.5+1.6*h); solto=vec3(cos(c*PI+mE.x),0.,sin(c*PI+mE.x))*(h-.3)*1.1*q; alfa*=1.-smoothstep(.35+.3*h,1.,q); }
      float g=clamp(s*PI,-mE.y,mE.y), a=mE.x+g, da=.02; if(mE.y<PI-.01) ponta*=smoothstep(0.,1.,(mE.y-abs(g))*mA.w/max(mF.x*.7,.02)); // o arco que nunca fecha a volta também afina
      float w=(parte<.5?-.5:parte<1.5?.5:lado*.5)*ponta; alfa*=smoothstep(0.,.3,ponta); vec3 L=noAnel(a,w*mF.x)+solto; T=gira(mB,noAnel(a+da,w*mF.x)-noAnel(a-da,w*mF.x)); P=mA.xyz+gira(mB,L);
      // Anel no chão: cada trecho liga duas alturas, e a tangente leva o degrau em conta para a linha não fazer ponta.
      if(mG.z>=0.){ int y=int(mG.z+.5); float ha=texelFetch(uMgAlt,ivec2(int(i+.5),y),0).r,hb=texelFetch(uMgAlt,ivec2(int(i+1.5),y),0).r; P.y+=mix(ha,hb,e); T.y+=(hb-ha)*da*seg/PI; } P.y-=cai; esp=mF.y*mix(.35,1.,ponta);
      if(parte>1.5){ float n=max(floor(mG.x),1.); vQ=vec4((a-mE.z)/(2.*PI)*n,lado,0.,0.); vF=vec4(parte,mG.x,mG.y,2.*PI*mA.w/(n*max(mF.x,.01))); }
    } else {
      float k=mix(mF.x,mF.y,(position.x+e)/24.), d=1./24.; vec3 X=mB.xyz-mA.xyz, u=normalize(abs(X.y)>.9*length(X)?cross(X,vec3(1.,0.,0.)):cross(X,vec3(0.,1.,0.))), v=normalize(cross(X,u));
      P=noFio(k,u,v); T=noFio(min(k+d,1.),u,v)-noFio(max(k-d,0.),u,v); esp=mix(mA.w,mB.w,k); if(mF.z>1.5) esp*=smoothstep(0.,.3,k); if(mF.z>2.5) esp=mA.w*pow(max(sin(k*PI),0.),.8)*(1.+.12*sin(k*23.+mF.w*2.)); vQ=vec4(k,lado,0.,0.); vF=vec4(parte,mF.z,mF.w,0.);
    }
    if(parte<1.5||parte>2.5){ // linha: virada para a câmera e nunca mais fina que um ponto da tela, o que falta de largura vira transparência
      float d=length(uCam-P), px=uRes.y*.5*projectionMatrix[1][1]/d, L=parte<1.5?esp*2.6:vF.y<.5?esp*2.6:esp, falta=min(L*px/1.6,1.); vec3 S=dot(mG.xyz,mG.xyz)>.01&&parte>2.5?mG.xyz:cross(normalize(T+vec3(1e-6)),(uCam-P)/d); float n=length(S);
      P+=S/max(n,.05)*position.z*L/max(falta,.02); alfa*=falta; vQ.y=position.z; }
  }
  float d=length(uCam-P); alfa*=exp(-pow(d*uNev,3.))*smoothstep(.25,1.3,d); // na névoa e colada no olho ela some
  vD.w=alfa; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const MG_FS = /* glsl */`
in vec4 vC; in vec4 vD; in vec4 vQ; flat in vec4 vF; out vec4 cor; uniform sampler2D uMgSinais; uniform float uMgEmi,uMgSol; // uMgSol: 1 a céu aberto de dia. Sobre neve e areia claras a magia cobre mais o fundo, senão desbota
#ifndef DIRETO
uniform sampler2D uProf;
#endif
const vec3 VAZIO=vec3(.013,.003,.026); // o escuro do Véu
void main(){
#ifndef DIRETO
  if(gl_FragCoord.z>texelFetch(uProf,ivec2(gl_FragCoord.xy),0).r) discard; // com água ou vidro, a cena está num alvo sem essa profundidade
#endif
  float parte=vF.x,a=0.,x=abs(vQ.y),larg=fwidth(vQ.y); vec3 c=vec3(0.); // c: luz que soma; a: quanto cobre o fundo
  if(parte<1.5||(parte<3.5&&parte>2.5&&vF.y<.5)){ float m=smoothstep(.44,.3,x),n=smoothstep(.24,.04,x),h=(1.-x)*(1.-x)*.3; vec3 b=parte<1.5?vC.rgb:mix(vC.rgb,vD.rgb,n); c=b*(m*.85+h)+(parte<1.5?mix(b,vD.rgb,.7)*.8:b*.2+dot(b,vec3(.2)))*n; a=max(m*mix(.85,1.,uMgSol),parte>1.5?vC.w*uMgSol*smoothstep(1.,.6,x):0.); } // cor cheia na beira, clara no meio
  else if(parte<2.5){ // faixa: vazio escuro, e um sinal por casa
    a=min(vC.w*(1.+.6*uMgSol),.94)*smoothstep(1.,.86,x); c=vC.rgb*(pow(x,5.)*.42+.035);
    if(vF.y>.5){
      float n=floor(vF.y), ve=fract(vF.y)*(1.-uMgSol), casa=floor(vQ.x), k=mod(casa,n), aceso=clamp(vF.z-k,0.,1.); vec2 q=vec2((vQ.x-casa-.5)*vF.w*2.,vQ.y)*1.42; // 1.42: folga entre o sinal e as linhas
      if(max(abs(q.x),abs(q.y))<1.24){ float id=mod(k*5.+3.,12.); vec2 o=vec2(mod(id,4.),floor(id*.25)), uvs=(o+(q/1.3)*.5+.5)/vec2(4.,3.); float w=larg*1.42, d=(.5-textureLod(uMgSinais,uvs,clamp(log2(w*24.6),0.,4.)).r)*.8;
        float m=smoothstep(w*.75,-w*.75,d-.012), n=smoothstep(w*.75,-w*.75,d+.05), h=smoothstep(.34,0.,d)*.26; c+=mix(vC.rgb*.42+vD.rgb*.42*ve,vD.rgb*1.2,aceso)*(m+h*aceso)+(vD.rgb*.5+.2)*n*aceso; a=max(a,m*mix(.4+.25*ve,.85,aceso)); }
      // Entre um sinal e outro, um losango; junto da linha de dentro, um pespontado que anda com o anel.
      vec2 e=vec2((abs(fract(vQ.x)-.5)-.5)*vF.w*2.,vQ.y); float w2=larg*1.4, p=smoothstep(w2,-w2,abs(e.x)*1.1+abs(e.y)-.2), t=smoothstep(w2,-w2,abs(vQ.y+.74)-.035)*smoothstep(.3,.36,abs(fract(vQ.x*4.)-.5)); c+=vC.rgb*(p*1.3+t*.8); a=max(a,max(p,t)*.7);
    }
  }
  else if(parte<3.5){
    float k=vQ.x; if(vF.y<1.5){ float m=smoothstep(1.,.5,x), n=smoothstep(.34,.06,x); c=(vC.rgb*m*m*(.75+.25*sin(k*60.-vF.z*5.+x*4.))+vD.rgb*n)*.95; a=max(vC.w*m,m*.7); if(vC.w>0.) c=vC.rgb*m*m*.6; }
    else { float beira=vF.y>2.5?smoothstep(.62,.86,x)*smoothstep(1.,.9,x):smoothstep(.5,.8,x)*smoothstep(1.,.82,x), dentro=smoothstep(1.,.9,x), r=textureLod(uRuido,vec2(k*.9-vF.z*.12,x*.22+k*.3),2.).r; c=mix(vC.rgb,vD.rgb,beira*.35)*beira*(vF.y>2.5?1.5:.8)+vC.rgb*dentro*.16*smoothstep(.5,.75,r); a=vC.w*dentro; } }
  else { float b=min(vQ.x,min(vQ.y,1.-vQ.x-vQ.y)), fio=smoothstep(.13,.04,b), clara=.45+.75*vQ.z; c=vC.w>.5?vC.rgb*clara+vD.rgb*(fio*1.1+vQ.w*.35):mix(vC.rgb*clara,vD.rgb,fio*.5)*1.25; a=vC.w>.5?1.:.8; }
  a*=vD.w; if(a<.003&&dot(c,vec3(1.))*vD.w<.003) discard; cor=vec4(c*vD.w*uMgEmi*(1.+.5*uMgSol)+VAZIO*a,a);
}`;
// Encadeia com o que a chuva já pendurou no Render. A magia vem antes dela: a gota passa na frente do anel.
{
  const materiais = Render.prototype.materiaisExtras, sobre = Render.prototype.sobreCena, tipos = ['anel', 'fio', 'grao'];
  const malhas = { anel: () => MG_malha([2, 0, 1], MG_SEG), fio: () => MG_malha([3], MG_PASSOS), grao: MG_malhaGrao }; // a faixa primeiro, as linhas por cima
  Object.assign(Render.prototype, {
    materiaisExtras() {
      if (!this.magia) { // position, normal e uv, como o quad: é a variante de shader que carga.js compila na abertura
        this.magia = new THREE.Scene(); this.mMg = {}; const A = MG_atlas(), tex = (d, l, a, tipo, filtro) => { const t = new THREE.DataTexture(d, l, a, THREE.RedFormat, tipo); t.minFilter = filtro ? THREE.LinearMipmapLinearFilter : THREE.NearestFilter; t.magFilter = filtro ? THREE.LinearFilter : THREE.NearestFilter; t.generateMipmaps = filtro; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
        MG_U.uMgSinais.value = tex(A.d, A.L, A.A, THREE.UnsignedByteType, true); MG_U.uMgAlt.value = tex(MG_T.alt, MG_COL, MG_LINHAS, THREE.FloatType, false);
        for (const [i, k] of tipos.entries()) {
          const v = malhas[k](), g = new THREE.InstancedBufferGeometry(), b = new THREE.InstancedInterleavedBuffer(MG_T[k], MG_N); b.setUsage(THREE.DynamicDrawUsage);
          g.setAttribute('position', new THREE.BufferAttribute(v.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(v.n, 3)); g.setAttribute('uv', new THREE.BufferAttribute(v.uv, 2)); g.setIndex(new THREE.BufferAttribute(v.idx, 1));
          'ABCDEFG'.split('').forEach((n, j) => g.setAttribute('m' + n, new THREE.InterleavedBufferAttribute(b, 4, j * 4))); g.instanceCount = 0; const m = this.mMg[k] = new THREE.Mesh(g); m.frustumCulled = false; m.renderOrder = i; m.visible = false; this.magia.add(m);
        }
      }
      const soma = { transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }; this.mgAquece = true;
      return { ...materiais.call(this), magia: this.mat(MG_VS, MG_FS, { m: soma }, MG_U), magiaD: this.mat(MG_VS, MG_FS, { m: { ...soma, depthTest: true }, defines: { DIRETO: 1 } }, MG_U) };
    },
    sobreCena(cena) {
      const poe = m => { for (const k of tipos) this.mMg[k].material = m; };
      if (this.mgAquece) { this.mgAquece = false; for (const k of tipos) this.mMg[k].visible = true; for (const m of [this.m.magiaD, this.m.magia]) { poe(m); this.r.compile(this.magia, this.cam); } }
      if (tipos.some(k => MG_T.n[k])) {
        for (const k of tipos) { const m = this.mMg[k], n = MG_T.n[k], b = m.geometry.attributes.mA.data; m.visible = n > 0; m.geometry.instanceCount = n; if (n) { b.clearUpdateRanges(); b.addUpdateRange(0, n * MG_N); b.needsUpdate = true; } }
        if (MG_T.nAlt) MG_U.uMgAlt.value.needsUpdate = true; MG_U.uMgSol.value = this.dia * U.uCeuCam.value; MG_U.uMgEmi.value = 1.5 / (.45 + this.exp); // a exposição sobe à noite e na caverna: a magia desce junto e não estoura
        // Com a cena ainda presa à profundidade, vale o teste da placa; com água ou vidro, o shader lê a profundidade.
        poe(cena === this.a ? this.m.magiaD : this.m.magia); this.r.setRenderTarget(cena); this.r.render(this.magia, this.cam);
      }
      MG_limpa(); U.uMgN.value = 0; // quem quiser magia no próximo quadro pede de novo
      sobre.call(this, cena);
    },
  });
}
const MG_BRILHO = 2.6; let MG_acesas = [];
// Passa as luzes pedidas para as cinco vagas de render.js: quatro de feitiço e uma de fundo.
function MG_acende(dt) {
  const c = R.cam.position, fundo = MG_T.luzes.find(l => l.fundo); MG_acesas = MG_vagas(MG_acesas, MG_T.luzes, [c.x, c.y, c.z], dt); const L = fundo ? [...MG_acesas, { ...fundo, k: 1 }] : MG_acesas; U.uMgN.value = L.length;
  L.forEach((l, i) => { const f = l.forca * l.k * MG_BRILHO; U.uMgP.value[i].set(...l.p, 1 / (l.raio * l.raio)); U.uMgC.value[i].set(l.cor[0] * f, l.cor[1] * f, l.cor[2] * f, 0); });
}
