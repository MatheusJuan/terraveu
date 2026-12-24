class_name J
# O estado do jogo, com os mesmos campos do J de src/jogo.js. Map e Set viram Dictionary; ponto e velocidade são Vector3.

static var alvo
static var alvoMob
static var atq
static var aveC
static var barcos = []
static var bau
static var biEspera
static var cargaEm
static var cargaV
static var caverna
static var centro
static var chefeAreia
static var chefeDia
static var chegada
static var cheio
static var clima = {}
static var combo
static var comendo
static var cont = {}
static var cortina
static var cresce = {}
static var criativo = false
static var dia = 1
static var dif = 1
static var dorme
static var ed = {}
static var epoca = 0
static var estado = "menu"
static var fluxo = {}
static var fluxoLava = {}
static var frentes = {}
static var g
static var gen = 4
static var golpe = 0.0
static var golpeAnt
static var golpeu
static var hor
static var horPede
static var id
static var info
static var j
static var jatoBaixo
static var kMao
static var lista
static var livre = true
static var lz
static var m
static var mapa = {}
static var minera
static var mobs = []
static var modo
static var modoAte
static var mudou = false
static var part = []
static var peixes = []
static var pesca
static var plantas = {}
static var pose
static var proj = []
static var pronto = false
static var protege = {}
static var quadrosProntos
static var quedas = []
static var raios = []
static var rato = [false, false, false]
static var rebanho = []
static var recarga = 0.0
static var recargaTot = 0.0
static var recuo
static var relFogo
static var relMissao
static var relPlantio
static var relQuebra
static var relRemo
static var roda
static var seed = 0
static var semTrava
static var solo = {}
static var solta = 0.0
static var solto = []
static var subm
static var t = .06
static var tecla = {}
static var tela
static var tiro
static var troca
static var ultEspaco
static var usou = 0.0
static var vista
static var voa = false

# O que no original mora fora do J: R (o ar escreve noite, dia e expAlvo; o jogador, dano), OP (opções), o item preso ao mouse e FOTO.ativo.
static var R := {"noite": 0.0, "dia": 1.0, "dano": 0.0, "expAlvo": 1.0, "ms": 16.0, "quadros": 0}
static var OP := {"mini": 1, "miniZoom": 2, "miniGira": 1, "miniForma": 0, "miniTam": 1, "relevo": 1, "guia": 1, "bussola": 1, "velCorre": 1, "velVoo": 1, "volume": 1, "particulas": 1, "dist": 0, "qual": null, "sens": 1, "som": .7, "musica": .5, "ambiente": .7, "fov": 74, "brilho": 1}
static var cursor = null
static var foto := false
