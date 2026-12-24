class_name GuardiaoPlano
# Porte de src/frentes/80-guardiao-a-plano.js. Conta pura: que golpe vem em cada fase, onde cada magia nasce e quando.
const GU_FASES := [1.0, .68, .36]
const GU_RAIO := 15.0
const GU_RITMO := [1.12, 1.0, .92]
# magias: [tipo, segundo em que nasce]. abre: quanto tempo ele fica sem os anéis depois do último golpe. É a hora de bater.
const GU_GOLPES := {
	"selo": {"magias": [["selo", 0.0]], "abre": 2.6},
	"selos": {"magias": [["selo", 0.0], ["selo", 2.4], ["selo", 4.8]], "abre": 3.0},
	"feixe": {"magias": [["feixe", 0.0]], "abre": 2.8},
	"chuva": {"magias": [["chuva", 0.0]], "abre": 2.8},
	"portais": {"magias": [["portal", 0.0], ["portal", .5]], "abre": 2.4},
	"campo": {"magias": [["campo", 0.0]], "abre": 3.4},
	# Fase final. O segundo golpe só trava depois que o primeiro já bateu, ou então deixa livre o caminho da fuga.
	"selo+feixe": {"magias": [["selo", 0.0], ["feixe", .8]], "abre": 3.8},
	"chuva+selo": {"magias": [["chuva", 0.0], ["selo", 3.7]], "abre": 3.8},
	"portais+feixe": {"magias": [["portal", 0.0], ["portal", .4], ["feixe", 1.4]], "abre": 3.8},
	"campo+portal": {"magias": [["campo", 0.0], ["portal", .6]], "abre": 4.0},
}
const GU_PROIBIDOS := ["campo+selo", "campo+chuva"] # pares que se anulam: a marca ou o selo pode cair bem na abertura do campo
const GU_ORDEM := [["selo", "feixe", "selos", "feixe"], ["chuva", "feixe", "campo", "portais", "selos"], ["selo+feixe", "campo+portal", "chuva+selo", "portais+feixe"]]
static func GU_faseDe(v: float) -> int:
	var f := 0
	for i in GU_FASES.size():
		if v <= GU_FASES[i]: f = i
	return f
static func GU_preso(p: Vector3, c: Vector3, r: float) -> Vector3:
	var x := p.x - c.x
	var z := p.z - c.z
	var d := Magias.hip(x, z)
	return Vector3(p.x, c.y, p.z) if d <= r else Vector3(c.x + x / d * r, c.y, c.z + z / d * r)
# Onde e como nasce a magia i do golpe. e: { centro, chefe, alvo, fase, s, i }. Devolve [lugar, opções] para MG_nova e MG_lanca.
static func GU_poe(tipo: String, e: Dictionary) -> Array:
	var centro: Vector3 = e.centro
	var chefe: Vector3 = e.chefe
	var alvo: Vector3 = e.alvo
	var fase: int = e.get("fase", 0)
	var s: float = e.get("s", 1.0)
	var i: int = e.get("i", 0)
	var o := {"ritmo": GU_RITMO[fase], "s": s}
	match tipo:
		"selo":
			o.merge({"r": 3.6, "dano": 7.0})
			return [GU_preso(alvo, centro, GU_RAIO - 1), o]
		"feixe":
			o.merge({"dir": Vector3(alvo.x - chefe.x, -1, alvo.z - chefe.z), "dano": 8.0, "segue": 2 + fase * .2})
			return [Vector3(chefe.x, chefe.y + 2.1, chefe.z), o]
		"chuva":
			o.merge({"alvo": alvo, "marcas": 8 + fase, "passo": .28, "dano": 5.0})
			return [GU_preso(alvo, centro, 6), o]
		"portal":
			var a := atan2(chefe.z - alvo.z, chefe.x - alvo.x) + (1 if i % 2 else -1) * 1.35 + (Magias.MG_h(s, 4) - .5) * .4
			var p := Vector3(centro.x + cos(a) * 11.6, centro.y, centro.z + sin(a) * 11.6)
			o.merge({"dir": Vector3(centro.x - p.x, 0, centro.z - p.z), "quantas": 1 if fase > 1 else 2})
			return [p, o]
	# O campo cabe inteiro na arena, e a abertura olha para o meio dela: quem sai nunca dá na parede.
	var p := GU_preso(alvo, centro, GU_RAIO - 7.4)
	var d := Magias.hip(p.x - centro.x, p.z - centro.z)
	var gira := (1 if Magias.MG_h(s, 8) < .5 else -1) * .28
	o.merge({"a0": (atan2(centro.z - p.z, centro.x - p.x) if d > 1.5 else Magias.MG_h(s, 6) * TAU) - gira * 3 + (Magias.MG_h(s, 7) - .5) * .8, "gira": gira, "dano": 9.0})
	return [p, o]
