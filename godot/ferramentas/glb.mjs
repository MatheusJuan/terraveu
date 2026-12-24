// Escritor de GLB (glTF 2.0) só com o que o pipeline usa: malha com esqueleto, texturas PNG embutidas e animação por osso.
export class Glb {
  constructor() { this.j = { asset: { version: '2.0', generator: 'Terravéu: godot/ferramentas/glb.mjs' }, scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], skins: [], materials: [], textures: [], images: [], samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }], accessors: [], bufferViews: [], animations: [] }; this.bin = []; this.n = 0; this.tex = new Map(); }
  vista(b, target) { const u = Buffer.from(b.buffer ? new Uint8Array(b.buffer, b.byteOffset, b.byteLength) : b), sobra = (4 - u.length % 4) % 4; this.j.bufferViews.push({ buffer: 0, byteOffset: this.n, byteLength: u.length, ...(target && { target }) }); this.bin.push(u, Buffer.alloc(sobra)); this.n += u.length + sobra; return this.j.bufferViews.length - 1; }
  // tipo: SCALAR, VEC2, VEC3 ou VEC4. limites: glTF exige mínimo e máximo na posição e no tempo.
  dado(a, tipo, { limites, target } = {}) {
    const passo = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[tipo], comp = a instanceof Float32Array ? 5126 : a instanceof Uint16Array ? 5123 : 5121, o = { bufferView: this.vista(a, target), componentType: comp, count: a.length / passo, type: tipo };
    if (limites) { o.min = Array(passo).fill(Infinity); o.max = Array(passo).fill(-Infinity); for (let i = 0; i < a.length; i++) { const e = i % passo; o.min[e] = Math.min(o.min[e], a[i]); o.max[e] = Math.max(o.max[e], a[i]); } }
    this.j.accessors.push(o); return this.j.accessors.length - 1;
  }
  textura(nome, png) { if (!this.tex.has(nome)) { this.j.images.push({ name: nome, mimeType: 'image/png', bufferView: this.vista(png) }); this.j.textures.push({ sampler: 0, source: this.j.images.length - 1, name: nome }); this.tex.set(nome, this.j.textures.length - 1); } return this.tex.get(nome); }
  no(o) { this.j.nodes.push(o); return this.j.nodes.length - 1; }
  bytes() {
    const limpo = Object.fromEntries(Object.entries(this.j).filter(([, v]) => !Array.isArray(v) || v.length)); limpo.buffers = [{ byteLength: this.n }]; let t = Buffer.from(JSON.stringify(limpo)); t = Buffer.concat([t, Buffer.alloc((4 - t.length % 4) % 4, 32)]);
    const cab = (n, k) => { const b = Buffer.alloc(8); b.writeUInt32LE(n, 0); b.write(k, 4, 'latin1'); return b; }, ini = Buffer.alloc(12); ini.write('glTF', 0); ini.writeUInt32LE(2, 4); ini.writeUInt32LE(12 + 8 + t.length + 8 + this.n, 8);
    return Buffer.concat([ini, cab(t.length, 'JSON'), t, cab(this.n, 'BIN\0'), ...this.bin]);
  }
}
