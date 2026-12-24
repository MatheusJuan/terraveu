extends "res://provas/veu_lutas.gd"
# As lutas em que quem fere é o jogador, com a arma na mão: mira, golpe, recuperação e alcance de verdade, contra o original.   node godot/ferramentas/vez.mjs leve provas/veu_golpe.gd
var arma := ""
var golpes := 0
func _init() -> void:
	Blocos.carregar()
	Chefes.liga()
	Inimigos.liga()
	var ruins := 0
	var quais := OS.get_cmdline_user_args()
	for nome in quais if quais else PackedStringArray(["golpe_sandworm", "golpe_urso"]):
		arma = JSON.parse_string(FileAccess.get_file_as_string("res://gerado/provas/veu/%s.json" % nome)).cena.arma
		golpes = 0
		ruins += _cena(nome)
		print("   %s: %d golpes do jogador acertaram" % [arma, golpes])
	Fecho.soltar()
	quit(1 if ruins else 0)
func _poe(anda: Array, i: int) -> void:
	if i == 0:
		J.j = Base.novoJogador(Vector3(0, 80, 0))
		J.j.inv[0] = Itens.novo(arma)
		J.j.sel = 0
		J.j.chao = true
		J.recarga = 0.0
		J.golpe = 0.0
		J.atq = null
		J.alvoMob = null
		J.minera = null
	super(anda, i)
	var m = Chefes.CH.m
	if m == null or not m.get("ch") or not m.ch.aberto: return
	var a = m.ch.corpo.a[4] if m.ch.has("corpo") else null
	var o: Vector3 = Vector3(a.x, a.y, a.z) if a else m.p + Vector3(0, 1.6, 0)
	var g: float = a.yaw if a else m.yaw
	var d := 2.4 if a else 3.0
	var x: float = o.x + cos(g) * d
	var z: float = o.z - sin(g) * d
	J.j.p = Vector3(x, Chefes.CH_chao(x, z) if a else m.p.y, z)
	J.j.yaw = atan2(x - o.x, z - o.z)
	J.j.pit = atan2(o.y - J.j.p.y - 1.6, d)
func _passo(D) -> void:
	super(D)
	J.recarga = maxf(0, J.recarga - DT)
	J.golpe = maxf(0, J.golpe - DT * 3.3)
	var ja: bool = J.atq.acertou if J.atq else true
	Jogador_.andarGolpe(DT)
	if J.atq and J.atq.acertou and not ja: golpes += 1
	var o := Jogador_.olho()
	var f := Jogador_.frente()
	J.alvo = Jogador_.mirar(o, f, 5)
	J.alvoMob = null
	var perto: float = minf(3.6, J.alvo.t if J.alvo else 9.0)
	for m in J.mobs:
		var h = Jogador_.raioCaixa(o, f, [m.p[0] - m.l, m.p[1], m.p[2] - m.l, m.p[0] + m.l, m.p[1] + m.h, m.p[2] + m.l])
		if h and h.t < perto:
			perto = h.t
			J.alvoMob = m
	if J.alvoMob: Jogador_.atacar()
func _compara(L: Array, quer: Dictionary, log: Array, pior: Dictionary) -> String:
	var tem := [J.recarga, J.atq.p if J.atq else -1.0, 1 if J.atq and J.atq.acertou else 0, J.j.inv[0].get("d", 0) if J.j.inv[0] else 0]
	for k in 4: if absf(tem[k] - quer.atq[k]) > .001: return "golpe %s, era %s" % [tem, quer.atq]
	return super(L, quer, log, pior)
