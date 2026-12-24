extends SceneTree
# O que os filtros da chuva e do vento fazem de verdade: grava cada barramento antes e depois do filtro e compara a resposta com a do navegador.   vez.mjs leve provas/ar_som.gd
var ruins := 0
func ve(nome: String, certo: bool, mais = "") -> void:
	if not certo: ruins += 1
	print("ok     " if certo else "FALHOU ", nome, " ", mais)
func _init() -> void: _roda.call_deferred()

# |H| do BiquadFilterNode do navegador: passa-baixa com Q em dB, passa-faixa com Q linear e pico 1.
func navegador(tipo: String, f: float, f0: float, q: float) -> float:
	var hz := AudioServer.get_mix_rate()
	var w0 := TAU * f0 / hz
	var a := sin(w0) / (2 * (pow(10, q / 20) if tipo == "baixa" else q))
	var b := [(1 - cos(w0)) / 2, 1 - cos(w0), (1 - cos(w0)) / 2] if tipo == "baixa" else [a, 0.0, -a]
	var d := [1 + a, -2 * cos(w0), 1 - a]
	var m := func(c: Array) -> float:
		var w := TAU * f / hz
		return Vector2(c[0] + c[1] * cos(w) + c[2] * cos(2 * w), c[1] * sin(w) + c[2] * sin(2 * w)).length()
	return m.call(b) / m.call(d)
func potencia(l: PackedVector2Array, f: float) -> float: # Goertzel, média de blocos com janela
	var n := 2048
	var k := 2 * cos(TAU * f / AudioServer.get_mix_rate())
	var soma := 0.0
	for b in l.size() / n:
		var s1 := 0.0
		var s2 := 0.0
		for i in n:
			var s := l[b * n + i].x * (.5 - .5 * cos(TAU * i / n)) + k * s1 - s2
			s2 = s1
			s1 = s
		soma += s1 * s1 + s2 * s2 - k * s1 * s2
	return soma

func grava(barra: String, pede: Callable) -> Array:
	var i := AudioServer.get_bus_index(barra)
	var antes := AudioEffectCapture.new()
	var depois := AudioEffectCapture.new()
	for c in [antes, depois]: c.buffer_length = 3
	AudioServer.add_bus_effect(i, antes, 0)
	AudioServer.add_bus_effect(i, depois, 2)
	# O filtro ficou no meio, na posição 1; Som procura na 0. Enquanto grava, quem o conduz é a prova.
	var f: AudioEffectFilter = AudioServer.get_bus_effect(i, 1)
	f.cutoff_hz = pede.call()
	var t := Time.get_ticks_msec()
	while Time.get_ticks_msec() - t < 700: await process_frame
	antes.clear_buffer()
	depois.clear_buffer()
	t = Time.get_ticks_msec()
	while Time.get_ticks_msec() - t < 1300: await process_frame
	var n := mini(antes.get_frames_available(), depois.get_frames_available())
	var r := [antes.get_buffer(n), depois.get_buffer(n)]
	AudioServer.remove_bus_effect(i, 2)
	AudioServer.remove_bus_effect(i, 0)
	return r

func _roda() -> void:
	var no := Node.new()
	root.add_child(no)
	Som.monta(no)
	# O caminho de sempre: Som leva o filtro e o volume até onde o Ar pediu.
	for i in 400:
		Som.chuva(1.0, 620.0)
		Som.vento(.4, 500.0)
		await process_frame
		if absf(filtro("Chuva").cutoff_hz - 620) < 5 and absf(filtro("Vento").cutoff_hz - 500) < 2: break
	ve("Som leva o corte aonde se pede", absf(filtro("Chuva").cutoff_hz - 620) < 5 and absf(filtro("Vento").cutoff_hz - 500) < 2, "%.0f e %.0f Hz" % [filtro("Chuva").cutoff_hz, filtro("Vento").cutoff_hz])
	ve("cada um no seu barramento, e os dois nos efeitos", Som._lacos["laco:chuva"].bus == "Chuva" and Som._lacos["vento"].bus == "Vento" and AudioServer.get_bus_send(AudioServer.get_bus_index("Chuva")) == "Efeitos" and AudioServer.get_bus_send(AudioServer.get_bus_index("Vento")) == "Efeitos")
	Som._lacos["laco:chuva"].volume_db = -6
	for i in 400: # o volume do vento é o que o próprio Som escolhe
		var era: float = Som._lacos["vento"].volume_db
		Som.vento(.4, 500.0)
		if i > 60 and absf(Som._lacos["vento"].volume_db - era) < .001: break
		await process_frame
	for c in [["debaixo do teto", 620.0], ["beira do teto", 2361.0], ["céu aberto", 8990.0]]:
		var r := await grava("Chuva", func(): return c[1])
		var pior := 0.0
		var diz := []
		for f in [250.0, 620.0, 1240.0, 2480.0, 5000.0]:
			var tem := 10 * log(potencia(r[1], f) / potencia(r[0], f)) / log(10)
			var quer := 20 * log(navegador("baixa", f, c[1], .3)) / log(10)
			pior = maxf(pior, absf(tem - quer))
			diz.append("%.0f Hz %.1f (%.1f)" % [f, tem, quer])
		ve("chuva, %s, corte %.0f" % c, r[0].size() > 20000 and pior < 1.5, "dB medido (navegador): " + ", ".join(diz))
	for f0 in [380.0, 700.0]:
		var r := await grava("Vento", func(): return f0)
		var pior := 0.0
		var diz := []
		for f in [120.0, 250.0, 380.0, 700.0, 1500.0]:
			var tem := 10 * log(potencia(r[1], f) / potencia(r[0], f)) / log(10) - 10 * log(2.4) / log(10) # Som já desconta o pico no volume
			var quer := 20 * log(navegador("faixa", f, f0, 1.4)) / log(10)
			pior = maxf(pior, absf(tem - quer))
			diz.append("%.0f Hz %.1f (%.1f)" % [f, tem, quer])
		# Força final: ruído de -1 a 1 em 48 kHz, passa-faixa e ganho .4.
		var soma := 0.0
		for q in r[1]: soma += q.x * q.x
		var h := 0.0
		for i in 2000: h += navegador("faixa", (i + .5) * 12, f0, 1.4) ** 2 if (i + .5) * 12 < AudioServer.get_mix_rate() / 2 else 0.0
		var forca := 10 * log((soma / r[1].size()) / (.16 / 3 * h / 2000)) / log(10)
		ve("vento em %.0f Hz" % f0, r[0].size() > 20000 and pior < 1.5 and absf(forca) < 1.5, "força %+.1f dB; dB medido (navegador): " % forca + ", ".join(diz))
	var i := 0
	while i < 1500 and (Som._lacos["laco:chuva"].playing or Som._lacos["vento"].playing):
		Som.chuva(0.0)
		Som.vento(0.0)
		await process_frame
		i += 1
	ve("sem tempestade os dois param", not Som._lacos["laco:chuva"].playing and not Som._lacos["vento"].playing)
	print("%d falhas" % ruins)
	Som.desmonta()
	Fecho.soltar()
	quit(1 if ruins else 0)
func filtro(b: String) -> AudioEffectFilter: return AudioServer.get_bus_effect(AudioServer.get_bus_index(b), 0)
