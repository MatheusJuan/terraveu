/* ====================== MODO FOTOGRAFIA ====================== */
// F2 ou o botão da pausa: câmera livre, mundo congelado ou ao vivo, trajeto, foco, ajustes de imagem, foto e gravação.
// jogo.js chama FOTO.segura() e FOTO.camera() no laço, e consulta FOTO.ativo para não ferir o jogador nem marcar o bloco da mira.
const FOTO = { ativo: false, parado: true, semPessoa: false, hora: null, res: 2, barra: 0, cam: null, alvo: null, pontos: [], voo: null, tecla: {}, grav: null, mundo: null, vistaAntes: 0, travaAntes: false, voltando: false, longe: false, ceu: 1 };
{
  // Ajustes de imagem: nome, rótulo, mínimo, máximo, passo, padrão.
  const AJUSTES = [['exposicao', 'Exposição', -2, 2, .05, 0], ['brilho', 'Brilho', -.3, .3, .01, 0], ['contraste', 'Contraste', .5, 1.6, .01, 1], ['saturacao', 'Saturação', 0, 2, .01, 1], ['temperatura', 'Temperatura', -1, 1, .02, 0], ['matiz', 'Matiz', -1, 1, .02, 0], ['nitidez', 'Nitidez', 0, 1.5, .05, 0], ['bloom', 'Bloom', 0, 3, .05, 1], ['vinheta', 'Vinheta', 0, 1, .02, 0], ['grao', 'Grão', 0, 1, .02, 0], ['sepia', 'Sépia', 0, 1, .02, 0]];
  const FILTRO = { normal: {}, veu: { saturacao: 1.45, contraste: 1.05, matiz: .5, temperatura: -.15 }, frio: { saturacao: .8, contraste: 1.08, temperatura: -.6 }, antigo: { sepia: .6, contraste: .95, brilho: .03, vinheta: .45, grao: .3 }, cinema: { contraste: 1.12, saturacao: .92, temperatura: .15, vinheta: .35 } };
  const PROGRAMA = /Electron/.test(navigator.userAgent), ONDE = PROGRAMA ? ' em Imagens\\Terraveu' : '';
  // Todo som que iria para as caixas vai também para a gravação.
  // As provas rodam o jogo no Node, sem áudio nenhum.
  const saidas = new Map();
  if (typeof AudioNode !== 'undefined') {
    const ligar = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (d, ...r) {
      if (d instanceof AudioDestinationNode && d.context.createMediaStreamDestination) { let s = saidas.get(d.context); if (!s) saidas.set(d.context, s = d.context.createMediaStreamDestination()); ligar.call(this, s); }
      return ligar.call(this, d, ...r);
    };
  }
  const css = document.createElement('style');
  css.textContent = `body.foto > *:not(#jogo):not(.fui):not(script){display:none!important} body.foto.limpo > .fui{display:none!important} body.foto.limpo, body.foto.limpo #jogo{cursor:none!important}
  #fsalva{display:none;left:50%;top:50%;transform:translate(-50%,-50%);padding:16px 22px;gap:14px;align-items:center;font-size:15px;font-weight:700;pointer-events:none;z-index:120;white-space:nowrap}
  body.foto > #fsalva.ver, body.foto.limpo > #fsalva.ver{display:flex!important}
  #fsalva i{width:22px;height:22px;border-radius:50%;border:3px solid #8ff0dc44;border-top-color:#8ff0dc;animation:fgira .8s linear infinite}
  #fsalva.fim i{animation:none;border-color:#8ff0dc;background:#8ff0dc}
  @keyframes fgira{to{transform:rotate(360deg)}}
  .fui{position:fixed;z-index:99;background:#140f28dd;color:#eee9ff;border:1px solid #8ff0dc44;border-radius:12px;font:13px/1.4 system-ui,sans-serif}
  .fui button{font:600 13px system-ui;color:#eee9ff;background:#2d2657;border:0;border-radius:8px;padding:7px 10px;cursor:pointer}.fui button.ligado{background:#8ff0dc;color:#140f28}
  #fpainel{display:none;top:10px;right:10px;width:236px;padding:12px;max-height:calc(100% - 20px);overflow:auto}
  #fbarra{display:none;left:50%;bottom:12px;transform:translateX(-50%);padding:9px;gap:8px;align-items:center;white-space:nowrap}
  #faviso{display:none;left:10px;top:10px;max-width:250px;padding:10px 12px}
  #flonge{display:none;margin-top:8px;color:#ffd27a}
  body.foto #fpainel,body.foto #faviso{display:block} body.foto #fbarra{display:flex}
  .fui h4{margin:10px 0 5px;font-size:11px;letter-spacing:.1em;color:#8ff0dc}.fui h4:first-child{margin-top:0}
  .fui label{display:grid;grid-template-columns:78px 1fr;gap:6px;align-items:center;margin:4px 0}.fui input{width:100%;accent-color:#8ff0dc}
  .fui .l{display:flex;gap:5px;flex-wrap:wrap}.fui .l button{flex:1;padding:6px 3px;font-size:12px}
  .fui details{margin-top:8px}.fui summary{cursor:pointer;font-size:11px;letter-spacing:.1em;color:#8ff0dc;margin-bottom:5px}
  #fgrade{inset:0;pointer-events:none;z-index:98;display:none;border:0;border-radius:0;background:linear-gradient(90deg,transparent calc(33.33% - 1px),#fff7 33.33%,transparent calc(33.33% + 1px),transparent calc(66.66% - 1px),#fff7 66.66%,transparent calc(66.66% + 1px)),linear-gradient(transparent calc(33.33% - 1px),#fff7 33.33%,transparent calc(33.33% + 1px),transparent calc(66.66% - 1px),#fff7 66.66%,transparent calc(66.66% + 1px))}
  #fmira{z-index:98;width:34px;height:34px;margin:-17px;border:2px solid #8ff0dc;border-radius:6px;background:transparent;pointer-events:none;opacity:0;transition:opacity .4s}`;
  document.head.append(css);
  const cria = (id, html) => { const d = document.createElement('div'); d.id = id; d.className = 'fui'; d.innerHTML = html; document.body.append(d); return d; };
  const linha = (g, itens) => `<div class="l" data-g="${g}">${itens.map(([v, n], i) => `<button data-v="${v}"${i ? '' : ' class="ligado"'}>${n}</button>`).join('')}</div>`;
  cria('faviso', '<b>Câmera livre</b><br>Arraste o mouse para olhar<br>W A S D voam para onde você olha<br>E sobe · Q desce<br>Shift rápido · X lento<br>Z / C inclinam · roda dá zoom<br><b>Clique</b> no cenário para focar<br>Espaço tira foto<br>H esconde a tela e prende o mouse<br>P percorre o trajeto · G grava<br>F2 ou Esc saem<div id="flonge">Longe do personagem: o mundo fica parado.</div>');
  cria('fpainel', `<h4>MUNDO</h4>${linha('mundo', [['parado', 'Congelado'], ['vivo', 'Ao vivo']])}
    <details open><summary>CÂMERA</summary><label>Zoom<input type="range" id="ffov" min="15" max="110" value="75"></label><label>Inclinar<input type="range" id="frol" min="-180" max="180" value="0"></label><label>Velocidade<input type="range" id="fvel" min="1" max="40" value="9"></label><label>Suavidade<input type="range" id="fsua" min="0" max="1" step=".05" value=".6"></label></details>
    <details open><summary>FOCO</summary><label>Desfoque<input type="range" id="fabr" min="0" max="1" step=".01" value="0"></label><label><span id="fdist">Foco 8 m</span><input type="range" id="ffoc" min="0" max="2.4" step=".005" value=".9"></label><div class="l"><button data-f="nopers">Focar no personagem</button></div></details>
    <details open><summary>IMAGEM</summary>${AJUSTES.map(([n, r, a, b, p, d]) => `<label>${r}<input type="range" id="fa-${n}" min="${a}" max="${b}" step="${p}" value="${d}"></label>`).join('')}<div class="l"><button data-f="zerar">Zerar ajustes</button></div></details>
    <details open><summary>ENQUADRAMENTO</summary>${linha('barras', [['0', 'Cheio'], ['2.39', 'Cinema 2,39'], ['1', 'Quadrado'], ['0.5625', 'Vertical 9:16']])}<div class="l" style="margin-top:6px"><button data-f="grade">Grade dos terços</button></div></details>
    <h4>HORA</h4>${linha('hora', [['', 'Agora'], ['.03', 'Manhã'], ['.25', 'Meio-dia'], ['.48', 'Pôr do sol'], ['.75', 'Noite']])}
    <h4>VISUAL</h4>${linha('filtro', [['normal', 'Normal'], ['veu', 'Véu'], ['frio', 'Frio'], ['antigo', 'Antigo'], ['cinema', 'Cinema']])}
    <div class="l" style="margin-top:6px"><button data-f="pessoa" class="ligado">Personagem</button></div>
    <h4>TAMANHO DO PRINT</h4>${linha('res', [['2', '2×'], ['1', 'Tela'], ['4k', '4K']])}`);
  cria('fbarra', '<button data-f="foto" class="ligado">Tirar foto</button><button data-f="gravar">● Gravar</button><button data-f="ponto">+ Ponto</button><span id="fn">0 pontos</span><input type="range" id="fdur" min="3" max="30" value="8" style="width:80px"><span id="fs">8 s</span><button data-f="voar">▶ Percorrer</button><button data-f="apagar">Apagar</button><button data-f="sair">Sair</button>');
  const grade = cria('fgrade', ''), mira = cria('fmira', ''), salva = cria('fsalva', '<i></i><span></span>');
  const el = id => document.getElementById(id);
  const valor = n => +el('fa-' + n).value, metros = () => 10 ** FOTO.cam.foc;
  const rotulo = () => { const d = 10 ** +el('ffoc').value; el('fdist').textContent = 'Foco ' + (d < 10 ? d.toFixed(1).replace('.', ',') : Math.round(d)) + ' m'; };
  const focar = d => { FOTO.alvo.foc = trava(Math.log10(d), 0, 2.4); el('ffoc').value = FOTO.alvo.foc; rotulo(); };
  // Passe próprio: desfoque pela profundidade e ajustes de imagem, por cima do quadro pronto do jogo.
  let alvo = null, mat = null, sonda = null, ponto = null, picoAte = 0;
  const DIST = 'uniform sampler2D uZ; uniform float uPerto,uLonge; float dist(vec2 u){ float d=texture(uZ,u).x*2.-1.; return 2.*uPerto*uLonge/(uLonge+uPerto-d*(uLonge-uPerto)); }';
  function preparar() {
    if (R.fotoPronto) return; R.fotoPronto = true;
    const passe = R.passe, desenhar = R.desenhar; let desviar = false;
    R.passe = function (m, para, u) { return passe.call(this, m, para === null && desviar ? alvo : para, u); };
    const novo = (frag, u) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'precision highp float; in vec2 vUv; out vec4 cor; ' + DIST + frag });
    const prof = () => ({ uZ: { value: null }, uPerto: { value: R.cam.near }, uLonge: { value: R.cam.far } });
    mat = novo(`uniform sampler2D uA; uniform vec2 uTam; uniform float uFoco,uRaio,uPico,uBri,uCon,uSat,uTemp,uMat,uNit,uVin,uGrao,uSep,uBarra,uT;
      float circulo(float d){ return min(1., abs(1.-uFoco/d))*uRaio; }
      float acaso(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec2 px=1./uTam; float zc=dist(vUv), rc=circulo(zc); vec3 c=texture(uA,vUv).rgb;
        if(uNit>0.){ vec3 v=(texture(uA,vUv+vec2(px.x,0.)).rgb+texture(uA,vUv-vec2(px.x,0.)).rgb+texture(uA,vUv+vec2(0.,px.y)).rgb+texture(uA,vUv-vec2(0.,px.y)).rgb)*.25; c=max(vec3(0.),c+(c-v)*uNit); }
        if(uRaio>.5){
          float peso=1., giro=acaso(vUv*uTam)*6.283;
          for(int i=1;i<80;i++){
            float r=sqrt(float(i)/80.)*uRaio, a=float(i)*2.39996+giro; vec2 q=vUv+vec2(cos(a),sin(a))*r*px;
            float z=dist(q), rs=circulo(z); if(z>zc) rs=min(rs,rc*2.);
            float w=smoothstep(r-1.5,r+1.5,rs); c+=mix(c/peso,texture(uA,q).rgb,w); peso+=1.;
          }
          c/=peso;
        }
        if(uPico>0. && abs(1.-uFoco/zc)<.04) c=mix(c,vec3(.56,1.,.86),.45);
        c=(c-.5)*uCon+.5+uBri;
        float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,uSat);
        c*=vec3(1.+uTemp*.16,1.,1.-uTemp*.16); c*=vec3(1.+uMat*.08,1.-uMat*.1,1.+uMat*.12);
        c=mix(c,vec3(l)*vec3(1.16,1.,.78),uSep);
        c*=1.-uVin*smoothstep(.25,.8,length(vUv-.5));
        c+=(acaso(vUv*uTam+uT)-.5)*uGrao*.18;
        if(uBarra>0.){ float a=uTam.x/uTam.y; vec2 m=a>uBarra ? vec2(uBarra/a,1.) : vec2(1.,a/uBarra); if(any(greaterThan(abs(vUv-.5),m*.5))) c=vec3(0.); }
        cor=vec4(clamp(c,0.,1.),1.);
      }`, { ...prof(), uA: { value: null }, uTam: { value: new THREE.Vector2() }, ...Object.fromEntries('uFoco uRaio uPico uBri uCon uSat uTemp uMat uNit uVin uGrao uSep uBarra uT'.split(' ').map(n => [n, { value: 0 }])) });
    sonda = novo('uniform vec2 uOnde; void main(){ float v=clamp(log(dist(uOnde))/log(700.),0.,1.)*255.; cor=vec4(floor(v)/255., fract(v), 0., 1.); }', { ...prof(), uOnde: { value: new THREE.Vector2() } });
    ponto = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
    R.desenhar = function (dt) {
      if (!FOTO.ativo) return desenhar.call(this, dt);
      const L = this.r.domElement.width, A = this.r.domElement.height;
      if (!alvo || alvo.width !== L || alvo.height !== A) { alvo?.dispose(); alvo = new THREE.WebGLRenderTarget(L, A, { depthBuffer: false }); }
      const bloom = this.brilho; this.brilho = bloom * valor('bloom'); desviar = true; desenhar.call(this, dt); desviar = false; this.brilho = bloom;
      const u = mat.uniforms, c = FOTO.cam; u.uA.value = alvo.texture; u.uZ.value = this.a.depthTexture; u.uTam.value.set(L, A);
      u.uFoco.value = metros(); u.uRaio.value = c.abr * A * .022; u.uPico.value = performance.now() < picoAte && !FOTO.imprimindo && !FOTO.grav ? 1 : 0;
      u.uBri.value = valor('brilho'); u.uCon.value = valor('contraste'); u.uSat.value = valor('saturacao'); u.uTemp.value = valor('temperatura'); u.uMat.value = valor('matiz');
      u.uNit.value = valor('nitidez'); u.uVin.value = valor('vinheta'); u.uGrao.value = valor('grao'); u.uSep.value = valor('sepia'); u.uBarra.value = FOTO.barra; u.uT.value = FOTO.parado ? 0 : performance.now() % 997;
      passe.call(this, mat, null);
    };
  }
  // Lê a distância do ponto clicado e põe o foco nele.
  function focarEm(x, y) {
    preparar(); sonda.uniforms.uZ.value = R.a.depthTexture; sonda.uniforms.uOnde.value.set(x / innerWidth, 1 - y / innerHeight); R.passe(sonda, ponto);
    const p = new Uint8Array(4); R.r.readRenderTargetPixels(ponto, 0, 0, 1, 1, p); focar(Math.exp((p[0] + p[1] / 255) / 255 * Math.log(700)));
    mira.style.left = x + 'px'; mira.style.top = y + 'px'; mira.style.opacity = 1; setTimeout(() => mira.style.opacity = 0, 700);
  }
  const contar = () => el('fn').textContent = FOTO.pontos.length + (FOTO.pontos.length === 1 ? ' ponto' : ' pontos');
  function entrar() {
    if (FOTO.ativo || !J.j || J.estado !== 'jogo' || !J.pronto || J.dorme) return;
    fecharRoda(false);
    if (FOTO.mundo !== J.id) { FOTO.mundo = J.id; FOTO.pontos.length = 0; contar(); } // o trajeto de um mundo não vale em outro
    // Em primeira pessoa a câmera está nos olhos, dentro do boneco: o modo abre atrás dele, parando antes de paredes.
    const c = R.cam; if (!J.vista) cameraTerceira(c, 1);
    FOTO.cam = { x: c.position.x, y: c.position.y, z: c.position.z, yaw: c.rotation.y, pit: c.rotation.x, rol: 0, fov: OP.fov };
    FOTO.cam.foc = +el('ffoc').value; FOTO.cam.abr = +el('fabr').value; FOTO.cam.ev = +el('fa-exposicao').value; FOTO.alvo = { ...FOTO.cam };
    preparar(); FOTO.ativo = true; FOTO.voltando = false; FOTO.ceu = U.uCeuCam.value; FOTO.tecla = {}; J.tecla = {}; J.rato = [false, false, false]; J.tiro = null; J.minera = null;
    FOTO.vistaAntes = J.vista || 0; J.vista = 1; FOTO.travaAntes = J.semTrava; J.semTrava = true;
    el('ffov').value = OP.fov; el('frol').value = 0; if (document.pointerLockElement) document.exitPointerLock(); document.body.classList.add('foto');
    grade.style.display = document.querySelector('[data-f="grade"]').classList.contains('ligado') ? 'block' : 'none';
  }
  // prender: volta a capturar o mouse para o jogo. Falso quando quem tirou o modo foi o próprio jogo (pausa, menu).
  function sair(prender = true) {
    if (!FOTO.ativo) return; if (FOTO.grav) gravar(); FOTO.ativo = false; FOTO.voo = null; FOTO.voltando = true; J.vista = FOTO.vistaAntes; R.cam.fov = OP.fov; R.cam.updateProjectionMatrix();
    document.body.classList.remove('foto', 'limpo'); grade.style.display = 'none'; J.semTrava = FOTO.travaAntes;
    if (prender && !document.pointerLockElement) travar();
  }
  const baixar = (blob, ext) => { const a = document.createElement('a'), d = new Date(), n = v => String(v).padStart(2, '0'); a.href = URL.createObjectURL(blob); a.download = `terraveu-${d.getFullYear()}-${n(d.getMonth() + 1)}-${n(d.getDate())}_${n(d.getHours())}${n(d.getMinutes())}${n(d.getSeconds())}.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  let some;
  function avisar(texto, fim) { clearTimeout(some); salva.querySelector('span').textContent = texto; salva.classList.add('ver'); salva.classList.toggle('fim', !!fim); if (fim) some = setTimeout(() => salva.classList.remove('ver'), 2200); }
  async function foto() {
    if (!FOTO.ativo || FOTO.salvando) return; FOTO.salvando = true;
    const pronto = texto => { FOTO.salvando = false; avisar(texto, true); };
    avisar('Salvando foto…');
    // Deixa o aviso aparecer na tela antes do trabalho pesado, que trava o jogo por um instante.
    await new Promise(f => { requestAnimationFrame(() => requestAnimationFrame(f)); setTimeout(f, 250); });
    if (!FOTO.ativo) return pronto('Foto cancelada');
    // Gravando, a tela não muda de tamanho: a foto sai no tamanho dela, sem estragar o vídeo.
    const res = FOTO.grav ? 1 : FOTO.res, tela = R.r.domElement, max = R.r.capabilities.maxTextureSize;
    const L = res === 1 ? 0 : Math.min(max, res === '4k' ? 3840 : Math.round(innerWidth * res)), A = Math.round(L * innerHeight / innerWidth), escala = R.escala, exp = R.exp;
    const c = document.createElement('canvas');
    try {
      FOTO.imprimindo = true; if (L) { R.escala = 1; R.tamanho(L, A); }
      R.desenhar(0); c.width = tela.width; c.height = tela.height; c.getContext('2d').drawImage(tela, 0, 0);
    } catch (e) { console.error(e); return pronto('Não deu para salvar a foto'); }
    finally { FOTO.imprimindo = false; if (L) { R.escala = escala; R.exp = exp; R.tamanho(); R.desenhar(0); } }
    c.toBlob(b => { if (!b) return pronto('Não deu para salvar. Tente um tamanho menor'); baixar(b, 'png'); pronto(`Foto salva${ONDE} · ${c.width} × ${c.height}`); }, 'image/png');
  }
  function gravar() {
    const bt = document.querySelector('[data-f="gravar"]');
    if (FOTO.grav) { FOTO.grav.stop(); FOTO.grav = null; bt.textContent = '● Gravar'; bt.classList.remove('ligado'); return; }
    try {
      // Áudio parado não entrega amostras, e o gravador ficaria esperando por elas: só entra se estiver tocando.
      const fluxo = R.r.domElement.captureStream(60), som = Som.c?.state === 'running' && saidas.get(Som.c); if (som) som.stream.getAudioTracks().forEach(t => fluxo.addTrack(t));
      const partes = [], m = new MediaRecorder(fluxo, { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus') ? 'video/webm;codecs=vp9,opus' : 'video/webm', videoBitsPerSecond: 16e6 });
      m.ondataavailable = e => partes.push(e.data); m.onstop = () => { baixar(new Blob(partes, { type: 'video/webm' }), 'webm'); if (FOTO.ativo) avisar('Vídeo salvo' + ONDE, true); else recado('Vídeo salvo' + ONDE); }; m.start(1000); FOTO.grav = m; bt.textContent = '■ Parar'; bt.classList.add('ligado');
    } catch (e) { console.error(e); avisar('Este computador não conseguiu gravar', true); }
  }
  const FAZ = { sair: () => sair(), foto, gravar,
    nopers() { const c = FOTO.cam, p = J.j.p; focar(Math.max(1, Math.hypot(p[0] - c.x, p[1] + 1.1 - c.y, p[2] - c.z))); },
    grade(b) { grade.style.display = b.classList.toggle('ligado') ? 'block' : 'none'; },
    zerar() { AJUSTES.forEach(([n, , , , , d]) => el('fa-' + n).value = d); FOTO.alvo.ev = 0; },
    pessoa(b) { FOTO.semPessoa = !b.classList.toggle('ligado'); },
    ponto() { FOTO.pontos.push({ ...FOTO.alvo }); contar(); }, apagar() { FOTO.pontos.length = 0; FOTO.voo = null; contar(); },
    voar() { if (FOTO.pontos.length > 1) FOTO.voo = { t: 0, dur: +el('fdur').value }; } };
  addEventListener('click', e => {
    const b = e.target.closest?.('.fui button'); if (!b || !FOTO.ativo) return; const g = b.parentNode.dataset.g;
    if (g) { b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('ligado', x === b)); const v = b.dataset.v;
      if (g === 'mundo') FOTO.parado = v === 'parado'; else if (g === 'hora') FOTO.hora = v === '' ? null : +v; else if (g === 'res') FOTO.res = v === '4k' ? v : +v; else if (g === 'barras') FOTO.barra = +v; else { FAZ.zerar(); for (const [n, x] of Object.entries(FILTRO[v])) el('fa-' + n).value = x; } }
    else FAZ[b.dataset.f]?.(b);
    b.blur();
  });
  addEventListener('input', e => { if (!FOTO.ativo) return; const id = e.target.id; if (id === 'ffov') FOTO.alvo.fov = +e.target.value; else if (id === 'frol') FOTO.alvo.rol = e.target.value * Math.PI / 180; else if (id === 'fabr') FOTO.alvo.abr = +e.target.value; else if (id === 'ffoc') { FOTO.alvo.foc = +e.target.value; rotulo(); picoAte = performance.now() + 900; } else if (id === 'fa-exposicao') FOTO.alvo.ev = +e.target.value; else if (id === 'fdur') el('fs').textContent = e.target.value + ' s'; });
  // Enquanto o modo está ligado, o jogo não recebe teclado nem mouse.
  addEventListener('keydown', e => {
    const k = e.code;
    if (k === 'F2') { if (!FOTO.ativo && (J.estado !== 'jogo' || !J.j)) return; e.preventDefault(); e.stopImmediatePropagation(); return e.repeat ? undefined : FOTO.ativo ? sair() : entrar(); }
    if (!FOTO.ativo || k === 'F11' || k === 'F12') return; e.preventDefault(); e.stopImmediatePropagation(); FOTO.tecla[k] = true;
    if (k === 'Escape') sair(); else if (k === 'KeyH') esconder(!document.body.classList.contains('limpo')); else if (k === 'Space' && !e.repeat) foto(); else if (k === 'KeyP' && !e.repeat) FAZ.voar(); else if (k === 'KeyG' && !e.repeat) gravar();
  }, true);
  addEventListener('keyup', e => { if (FOTO.ativo) { FOTO.tecla[e.code] = false; e.stopImmediatePropagation(); } }, true);
  addEventListener('blur', () => { FOTO.tecla = {}; });
  let preso = null, clique = null;
  const travado = () => document.pointerLockElement === R.r.domElement;
  function esconder(sim) {
    document.body.classList.toggle('limpo', sim); preso = clique = null;
    if (sim) R.r.domElement.requestPointerLock()?.catch?.(() => {}); else if (travado()) document.exitPointerLock();
  }
  const olhar = (dx, dy) => { const a = FOTO.alvo, s = .005 * a.fov / 75; a.yaw -= dx * s; a.pit = trava(a.pit - dy * s, -1.55, 1.55); };
  // Soltar o mouse (Esc) traz os controles de volta; o jogo não fica sabendo, para não pausar.
  addEventListener('pointerlockchange', e => { if (!FOTO.ativo) return; e.stopImmediatePropagation(); if (!document.pointerLockElement) document.body.classList.remove('limpo'); }, true);
  addEventListener('mousedown', e => { if (!FOTO.ativo || e.target.closest?.('.fui')) return; e.stopImmediatePropagation(); e.preventDefault(); if (travado()) { if (e.button === 0) focarEm(innerWidth / 2, innerHeight / 2); return; } preso = [e.clientX, e.clientY]; clique = e.button === 0 ? [e.clientX, e.clientY] : null; FOTO.voo = null; }, true);
  addEventListener('mousemove', e => { if (!FOTO.ativo) return; e.stopImmediatePropagation(); if (travado()) return olhar(e.movementX * .6, e.movementY * .6); if (!preso) return; olhar(e.clientX - preso[0], e.clientY - preso[1]); preso = [e.clientX, e.clientY]; }, true);
  addEventListener('mouseup', e => { preso = null; if (FOTO.ativo && clique && Math.hypot(e.clientX - clique[0], e.clientY - clique[1]) < 5) focarEm(e.clientX, e.clientY); clique = null; }, true);
  addEventListener('wheel', e => { if (!FOTO.ativo) return; e.stopImmediatePropagation(); if (e.target.closest?.('.fui')) return; FOTO.alvo.fov = trava(FOTO.alvo.fov + Math.sign(e.deltaY) * 4, 15, 110); el('ffov').value = FOTO.alvo.fov; FOTO.voo = null; }, { capture: true, passive: true });

  // O chão em volta do jogador está carregado? A câmera livre leva os chunks com ela, e sem chão a física não pode andar.
  const perto = () => { const x = Math.floor(J.j.p[0]) >> 4, z = Math.floor(J.j.p[2]) >> 4; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!J.m.chunk(x + a, z + b)) return false; return true; };
  // Chamado no começo de cada quadro: verdadeiro quando o mundo não deve andar.
  FOTO.segura = () => {
    if (FOTO.ativo && (!J.j || J.estado !== 'jogo')) sair(false);
    if (!FOTO.ativo && !FOTO.voltando) return false;
    if (!J.j) return FOTO.voltando = false;
    const ok = perto();
    if (FOTO.ativo) { if (FOTO.longe !== !ok) { FOTO.longe = !ok; el('flonge').style.display = ok ? '' : 'block'; } return FOTO.parado || !ok; }
    if (ok) FOTO.voltando = false; return !ok;
  };
  let antes = performance.now();
  FOTO.camera = () => {
    const agora = performance.now(), passou = Math.min(.5, (agora - antes) / 1000), dt = Math.min(.05, passou); antes = agora;
    if (!FOTO.ativo) return;
    const a = FOTO.alvo, c = FOTO.cam, t = FOTO.tecla, v = el('fvel').value * dt * (t.ShiftLeft || t.ShiftRight ? 3.5 : t.KeyX ? .25 : 1);
    const frente = (t.KeyW ? 1 : 0) - (t.KeyS ? 1 : 0), lado = (t.KeyD ? 1 : 0) - (t.KeyA ? 1 : 0), sobe = (t.KeyE ? 1 : 0) - (t.KeyQ ? 1 : 0), gira = (t.KeyZ ? 1 : 0) - (t.KeyC ? 1 : 0);
    if (frente || lado || sobe || gira) FOTO.voo = null;
    a.x += (-Math.sin(a.yaw) * Math.cos(a.pit) * frente + Math.cos(a.yaw) * lado) * v; a.z += (-Math.cos(a.yaw) * Math.cos(a.pit) * frente - Math.sin(a.yaw) * lado) * v; a.y += (Math.sin(a.pit) * frente + sobe) * v;
    if (gira) { a.rol += gira * dt * .9; el('frol').value = a.rol * 180 / Math.PI; }
    if (FOTO.voo) {
      const n = FOTO.pontos.length, p = Math.min(1, (FOTO.voo.t += passou) / FOTO.voo.dur), s = p * p * (3 - 2 * p) * (n - 1), i = Math.min(n - 2, s | 0), u = s - i;
      // Curva que passa pelos pontos sem quina.
      const P = j => FOTO.pontos[trava(j, 0, n - 1)];
      for (const k in a) { const p0 = P(i - 1)[k], p1 = P(i)[k], p2 = P(i + 1)[k], p3 = P(i + 2)[k]; a[k] = c[k] = .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u); }
      a.abr = c.abr = trava(a.abr, 0, 1); a.foc = c.foc = trava(a.foc, 0, 2.4);
      el('ffoc').value = c.foc; el('fabr').value = c.abr; el('fa-exposicao').value = c.ev; rotulo();
      if (p === 1) FOTO.voo = null;
    }
    const m = 1 - Math.exp(-dt * (22 - 19 * el('fsua').value)); for (const k in c) c[k] += (a[k] - c[k]) * m;
    const cam = R.cam; cam.position.set(c.x, c.y, c.z); cam.rotation.set(c.pit, c.yaw, c.rol); if (Math.abs(cam.fov - c.fov) > .01) { cam.fov = c.fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
    // Água, luz do céu, horizonte e exposição passam a valer para onde a câmera está, não o personagem.
    const x = Math.floor(c.x), y = Math.floor(c.y), z = Math.floor(c.z), bloco = J.m.get(x, y, z), agua = NIVEL[bloco] ? 1 : 0;
    if (!SOLIDO[bloco]) { const l = J.m.luz(x, y, z, 0) / 15; FOTO.ceu += (l * l - FOTO.ceu) * Math.min(1, dt * 2.2); }
    const ceu = FOTO.ceu; U.uAgua.value = agua; U.uCeuCam.value = ceu; R.lon.visible = !agua && (ceu > .06 || c.y > J.g.coluna(x, z).h - 2); R.dano = 0; document.body.classList.remove('vistaFrente');
    R.expAlvo = ((1.05 + R.noite * .85) * ceu + 1.9 * (1 - ceu)) * (1 - .3 * (J.clima ? J.clima.i : 0) * ceu) * 2 ** c.ev; R.exp = R.expAlvo;
  };
  // Câmera colada no personagem (parede atrás, ou voando através dele): o corpo some em vez de tapar a imagem.
  FOTO.esconde = () => { if (FOTO.semPessoa) return true; const p = J.j.p, c = R.cam.position; return Math.hypot(c.x - p[0], c.z - p[2]) < .9 && c.y > p[1] - .2 && c.y < p[1] + 2.3; };
  FOTO.entrar = entrar; FOTO.sair = sair; FOTO.foto = foto; FOTO.gravar = gravar;
}
if (TESTE) queueMicrotask(() => Object.assign(window.T, { FOTO }));
