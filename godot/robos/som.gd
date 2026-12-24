class_name RoSom
# Som.tom() e Som.chiado() de src/jogo.js: as mesmas duas contas do jogo, sem nenhum som novo. Cada som é calculado uma vez e guardado; o volume entra no tocador.
const TAXA := 32000
static var _pronto := {}
static var _toca: Array = []
static var _ruido := PackedFloat32Array()

static func tom(f0: float, f1: float, dur: float, vol: float, tipo := "sine", atraso := 0.0) -> void:
	if vol <= .0005 or not _pode(): return
	var k := "t%d,%d,%d,%s" % [roundi(f0), roundi(f1), roundi(dur * 1000), tipo]
	if not _pronto.has(k):
		var n := int((dur + .02) * TAXA)
		var d := PackedFloat32Array()
		d.resize(n)
		var fase := 0.0
		var sobe := minf(.02, dur / 4)
		var razao := maxf(20, f1) / f0
		for i in n:
			var t := float(i) / TAXA
			var q := minf(1, t / dur)
			fase = fmod(fase + f0 * pow(razao, q) / TAXA, 1)
			var g := .0001 * pow(10000.0, t / sobe) if t < sobe else pow(.0001, (minf(t, dur) - sobe) / (dur - sobe)) # subida e descida exponenciais, até o volume 1
			var s := sin(fase * TAU)
			match tipo:
				"square": s = 1.0 if fase < .5 else -1.0
				"sawtooth": s = fase * 2 - 1
				"triangle": s = 1 - absf(fase * 4 - 2)
			d[i] = s * g
		_pronto[k] = _onda(d)
	_solta(_pronto[k], vol, atraso)

# Ruído branco por um filtro, com descida exponencial.
static func chiado(f: float, dur: float, vol: float, q := 1.0, tipo := "bandpass") -> void:
	if vol <= .0005 or not _pode(): return
	f = roundf(f / 75) * 75
	var k := "c%d,%d,%.1f,%s" % [int(f), roundi(dur * 1000), q, tipo]
	if not _pronto.has(k):
		if _ruido.is_empty():
			_ruido.resize(TAXA)
			for i in TAXA: _ruido[i] = randf() * 2 - 1
		# Os coeficientes do BiquadFilterNode: na faixa o Q é direto; no grave ele vem em decibéis.
		var w := TAU * f / TAXA
		var a := sin(w) / (2 * (pow(10, q / 20) if tipo == "lowpass" else q))
		var b0 := (1 - cos(w)) / 2 if tipo == "lowpass" else a
		var b1 := 1 - cos(w) if tipo == "lowpass" else 0.0
		var b2 := b0 if tipo == "lowpass" else -a
		var a0 := 1 + a
		var a1 := -2 * cos(w)
		var a2 := 1 - a
		var n := int(dur * TAXA)
		var d := PackedFloat32Array()
		d.resize(n)
		var x1 := 0.0
		var x2 := 0.0
		var y1 := 0.0
		var y2 := 0.0
		var de := randi() % TAXA
		for i in n:
			var x := _ruido[(de + i) % TAXA]
			var y := (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
			x2 = x1
			x1 = x
			y2 = y1
			y1 = y
			d[i] = y * pow(.004, float(i) / n)
		_pronto[k] = _onda(d)
	_solta(_pronto[k], vol, 0)

static func _pode() -> bool: return DisplayServer.get_name() != "headless" and Engine.get_main_loop() is SceneTree
static func _onda(d: PackedFloat32Array) -> AudioStreamWAV:
	var b := PackedByteArray()
	b.resize(d.size() * 2)
	for i in d.size(): b.encode_s16(i * 2, int(clampf(d[i], -1, 1) * 32767))
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = TAXA
	w.data = b
	return w
static func _solta(w: AudioStreamWAV, vol: float, atraso: float) -> void:
	var op = Robos.doJogo("OP")
	var geral: float = op.get("som", 1.0) if op is Dictionary else 1.0
	if vol * geral <= .0005: return
	var arv := Engine.get_main_loop() as SceneTree
	if atraso > 0:
		arv.create_timer(atraso).timeout.connect(func(): _solta(w, vol, 0))
		return
	var p: AudioStreamPlayer = null
	for q in _toca:
		if is_instance_valid(q) and not q.playing:
			p = q
			break
	if p == null:
		if _toca.size() > 15: return
		p = AudioStreamPlayer.new()
		arv.root.add_child.call_deferred(p)
		_toca.append(p)
	p.stream = w
	p.volume_db = linear_to_db(vol * geral)
	p.play.call_deferred()
