class_name Som
# Os sons do jogo, gravados dele mesmo por godot/som/gravar.mjs (gerado/som). Aqui só se escolhe, mistura e repete; nenhum som novo.
# Som.efeito("pegar")  ·  Som.efeito("trovao", .5)  ·  Som.tom(300, 500, .1, .2, "triangle")  ·  Som.forja()

const DB_MUDO := -80.0
static var no: Node
static var _info: Dictionary
static var _bytes: PackedByteArray
static var _ondas := {} # nome → [AudioStreamWAV]
static var _multi: AudioStreamPlaybackPolyphonic
static var _amb: AudioStreamPlaybackPolyphonic
static var _lacos := {} # nome → AudioStreamPlayer
static var _tema: AudioStreamPlayer
static var _feitos := {} # tons e chiados já calculados
static var _tarefas: Array[int] = [] # cálculos em andamento: tarefa esquecida derruba o programa ao fechar
static var _eco: AudioEffectReverb
static var _faixa := "" # trilha no ar
static var _entrada: AudioStreamPlayer
static var _prox := 0.0
static var _rel := 0.0
static var _acc := 0.0
static var _lugar = null
static var _espera := {}
static var _filtros := {}
static var _tons: AudioStreamPlaybackPolyphonic
static var _solto: AudioStreamPlaybackPolyphonic
static var _ecoa := 0.0 # this.eco.gain: quanto do som vai para a sala

static func monta(pai: Node) -> void:
	if no: return
	no = Node.new()
	no.name = "Som"
	pai.add_child(no)
	for b in ["Efeitos", "Musica", "Ambiente"]:
		if AudioServer.get_bus_index(b) < 0:
			AudioServer.add_bus()
			AudioServer.set_bus_name(AudioServer.bus_count - 1, b)
	# Eco de caverna, fechado ao ar livre. Os efeitos gravados têm cada um a sua gravação passada pela sala do jogo ("eco:<nome>"), que toca por baixo.
	# Os tons calculados na hora vão para a barra Sala, com a reverberação do Godot na mesma energia e na mesma queda (provas/som_eco.gd).
	if AudioServer.get_bus_index("Sala") < 0:
		AudioServer.add_bus()
		AudioServer.set_bus_name(AudioServer.bus_count - 1, "Sala")
	var sala := AudioServer.get_bus_index("Sala")
	AudioServer.set_bus_send(sala, "Efeitos")
	_eco = AudioEffectReverb.new()
	_eco.room_size = .82
	_eco.damping = .2
	_eco.predelay_msec = 110 # a primeira rebatida
	_eco.predelay_feedback = .4
	_eco.wet = 0
	_eco.dry = 1
	AudioServer.add_bus_effect(sala, _eco)
	# Ruído que passa por um filtro que se mexe: a brisa, o vento do clima e a chuva, que abafa debaixo de teto.
	for q in [["Brisa", AudioEffectLowPassFilter.new(), 1.122], ["Vento", AudioEffectBandPassFilter.new(), .7], ["Chuva", AudioEffectLowPassFilter.new(), 1.035]]:
		if AudioServer.get_bus_index(q[0]) < 0:
			AudioServer.add_bus()
			AudioServer.set_bus_name(AudioServer.bus_count - 1, q[0])
		var i := AudioServer.get_bus_index(q[0])
		AudioServer.set_bus_send(i, "Efeitos")
		q[1].resonance = q[2] # o Q do navegador, na conta do Godot
		q[1].db = AudioEffectFilter.FILTER_6DB
		AudioServer.add_bus_effect(i, q[1])
		_filtros[q[0]] = q[1]
	_multi = _varios("Efeitos", 64)
	_tons = _varios("Sala", 40)
	_solto = _varios("Master", 8) # o eco das vozes do ambiente não passa por nenhum volume das opções, como no jogo
	_amb = _varios("Ambiente", 24)
	_tema = AudioStreamPlayer.new()
	_tema.bus = "Musica"
	if ResourceLoader.exists("res://gerado/musica/tema.mp3"):
		_tema.stream = load("res://gerado/musica/tema.mp3")
		_tema.stream.loop = true
	no.add_child(_tema)
	if FileAccess.file_exists("res://gerado/som/som.json"):
		_info = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/som/som.json"))
		_bytes = FileAccess.get_file_as_bytes("res://gerado/som/som.gz").decompress(int(_info.bytes), FileAccess.COMPRESSION_GZIP)
	volumes()
static func desmonta() -> void:
	_encerra(true)
	no = null
	_multi = null
	_tons = null
	_solto = null
	_amb = null
	_tema = null
	_entrada = null
	_eco = null
	_filtros.clear()
	_lacos.clear()
	_ondas.clear()
	_feitos.clear()
static func _varios(b: String, n: int) -> AudioStreamPlaybackPolyphonic:
	var p := AudioStreamPlayer.new()
	p.bus = b
	p.stream = AudioStreamPolyphonic.new()
	p.stream.polyphony = n
	no.add_child(p)
	p.play()
	return p.get_stream_playback()
static func volumes() -> void:
	if not no: return
	for q in [["Efeitos", J.OP.som], ["Musica", J.OP.musica], ["Ambiente", J.OP.ambiente]]:
		var i := AudioServer.get_bus_index(q[0])
		AudioServer.set_bus_volume_db(i, linear_to_db(maxf(q[1], .0001)))
		AudioServer.set_bus_mute(i, q[1] <= 0)

# ---------- ondas ----------
static func tem(nome: String) -> bool: return nome == "branco" or _info.has("sons") and _info.sons.has(nome)
static func _onda(nome: String) -> AudioStreamWAV: # uma das gravações daquele som, sorteada
	if not tem(nome): return null
	if nome == "branco" and not _ondas.has(nome): # dois segundos de ruído, como Som.ruido
		var w := AudioStreamWAV.new()
		w.mix_rate = HZ
		w.format = AudioStreamWAV.FORMAT_16_BITS
		w.data = Crypto.new().generate_random_bytes(HZ * 4)
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_end = HZ * 2
		_ondas[nome] = [w]
	if not _ondas.has(nome):
		var d: Dictionary = _info.sons[nome]
		var l := []
		for q in d.t:
			var w := AudioStreamWAV.new()
			w.mix_rate = int(d.get("hz", _info.hz))
			w.stereo = d.get("est", 0) > 0
			w.format = AudioStreamWAV.FORMAT_IMA_ADPCM if d.get("ad") else AudioStreamWAV.FORMAT_16_BITS
			w.data = _bytes.slice(int(q[0]), int(q[0] + q[1]))
			if d.get("laco"):
				w.loop_mode = AudioStreamWAV.LOOP_FORWARD
				w.loop_end = int(q[2])
			l.append(w)
		_ondas[nome] = l
	return _ondas[nome][randi() % _ondas[nome].size()]
static func _toca(w: AudioStream, ganho := 1.0, onde = null) -> void:
	if w and no and ganho > 0: (onde if onde else _multi).play_stream(w, 0, linear_to_db(ganho))

# ---------- efeitos ----------
static func efeito(nome = null, ganho = null):
	if not no: return
	var g: float = 1.0 if ganho == null else ganho
	if g <= 0 or nome == "jato": return # o ronco do jetpack é um laço, em musica()
	if nome.begins_with("golpe_"):
		golpe(nome.substr(6))
		return
	if tem(nome):
		_toca(_onda(nome), g)
		if _ecoa > .005: _toca(_onda("eco:" + nome), g * _ecoa)
		return
	var m = Dados.ler("MOB").get(nome) # criatura sem efeito próprio fala pela voz que traz em MOB
	if m and m.get("voz"): tom(m.voz[0], m.voz[1], .24, .12 * g, "sawtooth" if m.get("mau") else "triangle")
static func _casa(k: String, r: String) -> bool:
	if not _res.has(r): _res[r] = RegEx.create_from_string(r)
	return _res[r].search(k) != null
static var _res := {}
static func efeitoBloco(id = null, forte = null):
	var l: Array = Dados.ler("blocos")
	if id == null or id < 0 or id >= l.size() or not l[id]: return
	var b: Dictionary = l[id]
	var k := Base.nomeDoBloco(id)
	var tipo := "terra"
	if _casa(k, "^(cristal|pendente_|v_prisma|v_diamante)"): tipo = "cristal"
	elif _casa(k, "vidro|gelo") and not _casa(k, "^(tronco|av_|arv_|caule|tufo)"): tipo = "vidro"
	elif _casa(k, "areia|cinza"): tipo = "areia"
	elif b.get("tipo") == 2 or b.get("folha"): tipo = "folha"
	elif b.get("ferr") == "pic": tipo = "pedra"
	elif b.get("ferr") == "mac": tipo = "madeira"
	efeito("_" + tipo + ("1" if forte else "0"))
static func efeitoPasso(x = null, y = null, z = null):
	var l: Array = Dados.ler("blocos")
	if Blocos.NIVEL[J.m.pegar(floori(x), floori(y + .2), floori(z))]: return efeito("pAgua")
	var id: int = J.m.pegar(floori(x), floori(y - .1), floori(z))
	if not id or Blocos.NIVEL[id]: return
	var k := Base.nomeDoBloco(id)
	var b: Dictionary = l[id]
	efeito("pNeve" if _casa(k, "neve|gelo") else "pAreia" if _casa(k, "areia|cinza") else "pGrama" if _casa(k, "relva|trevo|musgo|limo") or b.get("folha") else "pPedra" if b.get("ferr") == "pic" else "pMadeira" if b.get("ferr") == "mac" else "pTerra")
# Os métodos do objeto Som que só dão nome a um efeito.
static func bloco(id, forte = null) -> void: efeitoBloco(id, forte)
static func bau() -> void: efeito("bauAbre")
static func bauFecha() -> void: efeito("bauFecha")
static func forja() -> void: efeito("fornalha")
static func bancada() -> void: efeito("bancada")
static func martelo() -> void: efeito("martelo")
static func golpe(f = null) -> void:
	var m = Jogador_.mao()
	var multi: bool = m and m.k == "multi"
	var u: Dictionary = {"pic": "uPic", "mac": "uMac", "pa": "uPa", "esp": "uEsp", "enx": "uEnx"}
	efeito(u[f] if multi and u.has(f) else "espada" if f == "esp" else "ferramenta" if f else "mao")

# ---------- tons e chiados com número na mão ----------
# As mesmas contas de Som.tom, Som.chiado e Som.sopro, amostra por amostra. Calcula fora do quadro e guarda.
const HZ := 48000 # a do jogo: com menos, o mesmo ruído filtrado soa mais alto
static func tom(f0, f1, dur, vol, tipo = "sine", atraso = 0.0) -> void: _sintese(["tom", float(f0), float(f1), float(dur), tipo], vol, atraso if atraso else 0.0)
static func chiado(f, dur, vol, q = 1.0, tipo = "bandpass") -> void: _sintese(["chiado", snappedf(f, 50), snappedf(dur, .01), float(q), tipo], vol, 0.0)
static func sopro(f0, f1, dur, vol) -> void: _sintese(["sopro", snappedf(f0, 50), snappedf(f1, 50), snappedf(dur, .01)], vol, 0.0)
static func estalo(v = 1.0) -> void: chiado(Base.sorte(1200, 3800), Base.sorte(.02, .05), Base.sorte(.06, .2) * v, 2)
static func _sintese(p: Array, vol: float, atraso: float) -> void:
	if not no: return
	var forca := pow(2, roundf(log(maxf(vol, .0002)) / log(2) * 2) / 2) # a curva cai do volume até um piso fixo: o volume muda a forma, de 3 em 3 dB
	var k := "%s %.4f" % [p, forca]
	if _feitos.has(k): return _depois(_feitos[k], vol, atraso)
	_encerra()
	_tarefas.append(WorkerThreadPool.add_task(_calcula.bind(p, forca, k, vol, atraso)))
static func _calcula(p: Array, forca: float, k: String, vol: float, atraso: float) -> void: _pronto.call_deferred(_faz(p, forca), k, vol, atraso)
static func _pronto(w: AudioStreamWAV, k: String, vol: float, atraso: float) -> void:
	if _feitos.size() > 300: _feitos.clear()
	_feitos[k] = w
	_depois(w, vol, atraso)
# Dá baixa nas tarefas que terminaram; ao sair, espera por todas.
static func _encerra(todas := false) -> void:
	for i in range(_tarefas.size() - 1, -1, -1):
		if todas or WorkerThreadPool.is_task_completed(_tarefas[i]):
			WorkerThreadPool.wait_for_task_completion(_tarefas[i])
			_tarefas.remove_at(i)
static func _depois(w: AudioStreamWAV, vol: float, atraso: float) -> void:
	if not no: return
	if atraso > .02: no.get_tree().create_timer(atraso).timeout.connect(func(): _toca(w, vol, _tons))
	else: _toca(w, vol, _tons)
static func _faz(p: Array, vol := 1.0, chuvisco = null) -> AudioStreamWAV: # sai com pico 1, para tocar em vol. chuvisco: o ruído já sorteado, para a prova comparar com o jogo
	var dur: float = p[3] if p[0] in ["tom", "sopro"] else p[2]
	var n := int(dur * HZ)
	var b := PackedByteArray()
	b.resize(n * 2)
	var fase := 0.0
	var tipo: String = p[4] if p.size() > 4 else "bandpass"
	var ruido := RandomNumberGenerator.new()
	var x1 := 0.0
	var x2 := 0.0
	var y1 := 0.0
	var y2 := 0.0
	var c := PackedFloat64Array([0, 0, 0, 0, 0])
	var sobe := minf(.02, dur / 4)
	var piso := (.001 if p[0] == "chiado" else .0001) / vol
	for i in n:
		var t := float(i) / HZ
		var v := 0.0
		if p[0] == "tom":
			var d: float = p[1] * pow(maxf(20, p[2]) / p[1], t / dur) / HZ
			var u := fposmod(fase, 1.0)
			fase += d
			match tipo:
				"sine": v = sin(u * TAU)
				"triangle": v = 4 * absf(fposmod(u + .75, 1.0) - .5) - 1
				"square": v = QUINA * ((1.0 if u < .5 else -1.0) + _quina(u, d) - _quina(fposmod(u + .5, 1.0), d))
				_: v = QUINA * (2 * fposmod(u + .5, 1.0) - 1 - _quina(fposmod(u + .5, 1.0), d))
			v *= piso * pow(1 / piso, t / sobe) if t < sobe else pow(piso, (t - sobe) / (dur - sobe))
		else:
			var x: float = chuvisco[i % chuvisco.size()] if chuvisco else ruido.randf() * 2 - 1
			if i % 32 == 0:
				if p[0] == "chiado":
					if i == 0: _filtro(c, tipo, p[1], p[3])
				else: _filtro(c, "bandpass", p[1] * pow(p[2] / p[1], t / dur), 1.6)
			v = c[0] * x + c[1] * x1 + c[2] * x2 - c[3] * y1 - c[4] * y2
			x2 = x1
			x1 = x
			y2 = y1
			y1 = v
			if p[0] == "chiado": v *= pow(piso, t / dur)
			else: v *= piso * pow(1 / piso, t / (dur * .45)) if t < dur * .45 else pow(piso, (t - dur * .45) / (dur * .55))
		b.encode_s16(i * 2, int(clampf(v, -1, 1) * 32767))
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = HZ
	w.data = b
	return w
# O oscilador do navegador não tem os parciais acima da metade da taxa, e baixa a onda para o repique da quina caber em 1.
const QUINA := .848
static func _quina(u: float, d: float) -> float: # polyBLEP
	if u < d: return 2 * u / d - u * u / d / d - 1
	if u > 1 - d: return pow((u - 1) / d + 1, 2)
	return 0.0
# Os coeficientes do BiquadFilterNode do navegador.
static func _filtro(c: PackedFloat64Array, tipo: String, f: float, q: float) -> void:
	var w := TAU * minf(f, HZ * .49) / HZ
	var co := cos(w)
	var a := sin(w) / (2 * q) if tipo == "bandpass" else sin(w) / (2 * pow(10, q / 20))
	var a0 := 1 + a
	match tipo:
		"lowpass":
			c[0] = (1 - co) / 2 / a0
			c[1] = (1 - co) / a0
			c[2] = c[0]
		"highpass":
			c[0] = (1 + co) / 2 / a0
			c[1] = -(1 + co) / a0
			c[2] = c[0]
		_:
			c[0] = a / a0
			c[1] = 0
			c[2] = -a / a0
	c[3] = -2 * co / a0
	c[4] = (1 - a) / a0

# ---------- sons contínuos ----------
static func _laco(nome: String, vol: float, barra: String, passo: float, onda := "") -> void: # leva o volume até lá, aos poucos
	if not _lacos.has(nome):
		if not onda: onda = nome
		if vol <= 0 or not tem(onda): return
		var p := AudioStreamPlayer.new()
		p.stream = _onda(onda)
		p.bus = barra
		p.volume_db = DB_MUDO
		no.add_child(p)
		_lacos[nome] = p
	var p: AudioStreamPlayer = _lacos[nome]
	var v := db_to_linear(p.volume_db) if p.playing else 0.0
	v += (vol - v) * passo
	if v < .0005 and vol <= 0:
		if p.playing: p.stop()
		p.volume_db = DB_MUDO
		return
	p.volume_db = linear_to_db(maxf(v, .0001))
	if not p.playing: p.play()
static func jato(v = 0.0) -> void: _laco("laco:jato", v, "Efeitos", .35)

# ---------- música ----------
# Tema do jogo: toca no menu e na abertura e some quando a partida começa.
static func tocarTema(dt = null):
	if not no: return
	var quer: bool = J.estado in ["menu", "historia"] and J.OP.musica > 0
	if not _tema.stream: return
	var v := clampf((db_to_linear(_tema.volume_db) if _tema.playing else 0.0) + (1.0 if quer else -1.0) * dt * .5 / maxf(J.OP.musica, .01), 0, 1) # no jogo, .5 por segundo até OP.musica
	_tema.volume_db = linear_to_db(maxf(v, .0001))
	if quer and not _tema.playing: _tema.play()
	elif not quer and _tema.playing and v <= 0: _tema.stop()
# Qual faixa o momento pede ("" é silêncio).
static func _escolher() -> String:
	if J.estado == "menu": return "" if _tema.playing or _tema.stream else "calma"
	if not J.j or not J.estado in ["jogo", "tela", "pausa"]: return ""
	for m in J.mobs:
		if m.t == "guardiao" and Vector3(m.p[0], m.p[1], m.p[2]).distance_to(Vector3(J.j.p[0], J.j.p[1], J.j.p[2])) < 55: return "chefe_furia" if m.vida < m.d.vida * .35 else "chefe"
	if Jogador_.agora() < Jogador_.brigaAte: return "batalha"
	return "caverna" if J.caverna or not J.livre else "calma"
static func musica(dt = null):
	if not no: return
	var y: float = J.j.p[1] if J.j else 60.0
	var fundo: bool = J.j != null and not J.livre
	# Só ecoa onde há rocha em volta: sem céu e abaixo do terreno (um telhado de casa não conta).
	_ecoa += ((.85 if J.j and J.caverna else 0.0) - _ecoa) * minf(1, dt * 2)
	_eco.wet = _ecoa / .85 * .1
	_laco("brisa", (.05 if fundo else clampf((y - 30) / 60, .04, .16)), "Brisa", minf(1, dt), "branco")
	_filtros.Brisa.cutoff_hz = 130.0 if fundo else 330 + 160 * sin(Laco.tempo * .23)
	jato(1.0 if J.j and J.j.get("jato") and J.estado in ["jogo", "tela"] else 0.0)
	_prox -= dt
	if _prox <= 0:
		_prox = .5
		var quer := _escolher()
		if quer.begins_with("chefe") and not _faixa.begins_with("chefe"): # o chefe tem uma entrada, que toca uma vez só
			var w := _onda("entrada:" + quer)
			if w:
				if not _entrada:
					_entrada = AudioStreamPlayer.new()
					_entrada.bus = "Musica"
					no.add_child(_entrada)
				_entrada.stream = w
				_entrada.volume_db = linear_to_db(.9)
				_entrada.play()
		_faixa = quer
	for n in ["calma", "caverna", "batalha", "chefe", "chefe_furia"]:
		if n == _faixa and _entrada and _entrada.playing: continue
		_laco("trilha:" + n, .9 if n == _faixa else 0.0, "Musica", minf(1, dt * (8.0 if n in ["batalha", "chefe", "chefe_furia"] else 1.6)))
	_ambiente(dt)

# ---------- ambiente ----------
# O que cada lugar toca: níveis dos leitos e [voz, intervalo médio em segundos]. É a função cena() de criarSomAmbiente.
static func _cena(s: Dictionary) -> Dictionary:
	if s.submerso: return {"l": {"mar": .1, "grave": .14}, "v": [["mergulho", 3]]}
	if s.caverna: return {"l": {"vento": .012, "grave": .09}, "v": [["pedra", 9], ["fundo", 16]]}
	var l := {"vento": .045, "mar": .09 if s.mar else 0.0, "grave": 0.0, "areia": 0.0}
	var v := []
	var dia: bool = not s.noite
	if s.mar: v.append(["onda", 6])
	match int(s.bio):
		0, 1: v.append_array([["ave", 7 if s.bio else 4.5] if dia else ["grilo", 2.2], ["rajada", 24]])
		2:
			l.areia = .018
			l.vento = .07
			v.append(["rajada", 9])
			if not dia: v.append(["grilo", 5])
		3:
			l.vento = .1
			v.append_array([["rajada", 8], ["gelo", 7]])
		4:
			l.vento = .12
			v.append_array([["rajada", 7], ["grito", 18]])
		5:
			v.append(["grito", 14] if dia else ["grilo", 5])
			if not s.mar: v.append(["onda", 8])
		6:
			l.grave = .06
			l.vento = .025
			v.append_array([["sapo", 3.5], ["bolha", 2.5]])
			if not dia: v.append(["grilo", 4])
		7:
			l.grave = .2
			l.vento = .05
			v.append_array([["ronco", 8], ["estalo", 3]])
		8:
			l.mar = .13
			l.areia = .03
			l.vento = .02
			v.append_array([["bolha", 4], ["pedra", 11]])
			if dia: v.append(["ave", 9])
	return {"l": l, "v": v}
static func _ambiente(dt: float) -> void:
	_acc += dt
	if _acc < .1: return
	var passo := _acc
	_acc = 0
	var vale: bool = J.j and J.OP.ambiente > 0 and J.estado in ["jogo", "tela"] and J.pronto and not J.dorme and J.g and J.g.has_method("coluna")
	if vale:
		_rel -= passo
		if _rel <= 0:
			_rel = .7
			var x := floori(J.j.p[0])
			var z := floori(J.j.p[2])
			var MAR: int = Tela_.T.MAR
			var mar := false
			if J.j.p[1] < MAR + 14:
				for q in [[14, 0], [-14, 0], [0, 14], [0, -14]]:
					var c = J.g.coluna(x + q[0], z + q[1])
					if c.h < MAR - 1 and c.get("sumi") == null: mar = true
			_lugar = {"bio": J.g.coluna(x, z).bio, "mar": mar}
	var q := {"l": {}, "v": []}
	if vale and _lugar: q = _cena({"bio": _lugar.bio, "mar": _lugar.mar, "noite": J.R.noite > .45, "caverna": J.caverna, "submerso": J.subm})
	var t := Time.get_ticks_msec() / 1000.0
	for k in ["vento", "mar", "grave", "areia"]:
		var alvo: float = q.l.get(k, 0.0)
		if k == "vento" or k == "mar": alvo *= 1 + .45 * sin(t * (.8 if k == "mar" else .37))
		_laco("leito:" + k, alvo, "Ambiente", 1 - exp(-passo / .8))
	for v in q.v:
		_espera[v[0]] = _espera.get(v[0], Base.sorte(.3, v[1])) - passo
		if _espera[v[0]] <= 0:
			_espera[v[0]] = v[1] * Base.sorte(.5, 1.6)
			_toca(_onda("amb:" + v[0]), 1.0, _amb)
			if _ecoa > .005: _toca(_onda("eco:amb:" + v[0]), _ecoa, _solto)
# Chuva e vento (src/frentes/40-clima.js): a frente do ar diz a força a cada quadro. O teto abafa: corta e baixa o volume.
static func chuva(forte = 0.0, corte = 9000.0) -> void:
	_laco("laco:chuva", clampf(forte, 0, 1.4), "Chuva", .05)
	if no and corte: _filtros.Chuva.cutoff_hz += (corte - _filtros.Chuva.cutoff_hz) * .06
static func vento(forte = 0.0, freq = 380.0) -> void:
	_laco("vento", clampf(forte, 0, 1.0) / 1.549, "Vento", .04, "branco") # o passa-faixa do Godot sai mais forte que o do navegador
	if no and freq: _filtros.Vento.cutoff_hz += (freq - _filtros.Vento.cutoff_hz) * .06
