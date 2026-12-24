class_name Ar
# Porte de src/jogo.js. Cada função leva o nome do original e a linha de onde vem. Função ainda vazia chama Falta.em().

static func faiscas(x = null, y = null, z = null, n = null):
	return Falta.em("Ar.faiscas") # src/jogo.js:839

static func desenharFogos(t = null):
	return Falta.em("Ar.desenharFogos") # src/jogo.js:840

static func fogos(dt = null):
	return Falta.em("Ar.fogos") # src/jogo.js:851

static func ventilar():
	return Falta.em("Ar.ventilar") # src/jogo.js:1078

static func part(x = null, y = null, z = null, cor = null, o = {}):
	return Falta.em("Ar.part") # src/jogo.js:1343

static func estilhaco(x = null, y = null, z = null, id = null, n = null, face = null):
	return Falta.em("Ar.estilhaco") # src/jogo.js:1344

static func particulas(dt = null):
	return Falta.em("Ar.particulas") # src/jogo.js:1360

# src/jogo.js:1369. A luz do lugar, de 0 a 15: céu, quente e fria.
static func luzEm(p) -> Vector3:
	var x := floori(p[0])
	var y := floori(p[1])
	var z := floori(p[2])
	return Vector3(J.m.luz(x, y, z, 0), J.m.luz(x, y, z, 1), J.m.luz(x, y, z, 2))

static func fumaca():
	return Falta.em("Ar.fumaca") # src/jogo.js:2127

static func arBiomas():
	return Falta.em("Ar.arBiomas") # src/jogo.js:2243

static func criarAr():
	return Falta.em("Ar.criarAr") # src/jogo.js:2244

static func arAmbiente():
	return Falta.em("Ar.arAmbiente") # src/jogo.js:2306

static func criarAmbiente():
	return Falta.em("Ar.criarAmbiente") # src/jogo.js:2307

static func arTempo():
	return Falta.em("Ar.arTempo") # src/jogo.js:2355

static func criarTempo():
	return Falta.em("Ar.criarTempo") # src/jogo.js:2356
