extends RefCounted
# No lugar das outras frentes, só nas provas da véu: as contas de src/frentes/10-fauna-a-base.js e de criarMob, com o sorteio de semente fixa, e um feixe que só marca o tempo.
var log := []
var magias := []
var sons := []
func som(f: String, a: Array) -> void: sons.append([f] + a)

func recado(t: String) -> void: log.append(["recado", t])
func ferir(d: float, motivo: String, kx: float, kz: float) -> void: log.append(["ferir", d, motivo, kx, kz])
func soltar(s: Dictionary, _p: Vector3) -> void: log.append(["solta", s.k, s.n])
func ganhar(n: int) -> void: log.append(["xp", n])
func criarMob(t: String, p: Vector3) -> Dictionary:
	var d: Dictionary = Dados.ler("MOB")[t]
	var m := {"t": t, "d": d, "p": p, "v": Vector3.ZERO, "l": float(d.l), "h": float(d.h), "vida": float(d.vida), "yaw": Ve.sorte(6.28), "alvoYaw": Ve.sorte(6.28), "pensa": 0.0, "anda": 0.0, "fase": Ve.sorte(9), "dor": 0.0, "espera": 0.0, "medo": 0.0, "chao": false,
		"fogo": 0.0, "tickVeneno": 0.0, "manso": false, "bravo": false, "oculto": false} # campos que Vida.criarMob dá a todas
	J.mobs.append(m)
	return m
func MG_encerra(_m) -> void: pass
func MG_lanca(_tipo: String, p: Vector3, o: Dictionary) -> Dictionary:
	var m := {"t": 0.0, "o": o, "dir": o.dir}
	log.append(["feixe", p.x, p.y, p.z])
	magias.append(m)
	return m
func FA_olhar(m: Dictionary, dx: float, dz: float) -> void: m.alvoYaw = atan2(-dx, -dz)
func FA_passeio(m: Dictionary, chance: float) -> float:
	if m.pensa <= 0 or m.get("barrado", 0) > 0:
		m.pensa = Ve.sorte(2, 6)
		m.alvoYaw = m.yaw + 2.4 if m.get("barrado", 0) > 0 else Ve.sorte(6.28)
		m.barrado = 0.0
		m.passeia = Ve.rnd() < chance
	return m.d.vel * .5 if m.get("passeia") else 0.0
func FA_alcanca(m: Dictionary) -> bool:
	var a: Vector3 = m.p + Vector3(0, minf(1.1, m.h * .6), 0)
	var d := Vector3(J.j.p[0], J.j.p[1] + 1, J.j.p[2]) - a
	var n := ceili(d.length() / .2)
	for i in range(1, n):
		if Ve.solido(a.x + d.x * i / n, a.y + d.y * i / n, a.z + d.z * i / n): return false
	return true
func FA_corpo(m: Dictionary, dt: float, _cx: int, _cy: int, _cz: int) -> void:
	var and_ := Ve.hip(m.v[0], m.v[2])
	m.fase += dt * (1 + and_ * 1.6)
	m.anda = and_
	m.bote = maxf(0, m.get("bote", 0.0) - dt * 4)
func FA_mover(m: Dictionary, dt: float, vel: float, c: Dictionary, op: Dictionary) -> void:
	m.yaw += Ve.voltas(m.alvoYaw - m.yaw) * minf(1, dt * op.get("gira", 7))
	var r := minf(1, dt * (7 if m.chao else 1.4))
	m.v[0] += (-sin(m.yaw) * vel - m.v[0]) * r
	m.v[2] += (-cos(m.yaw) * vel - m.v[2]) * r
	m.v[1] = maxf(-40, m.v[1] - 26 * dt)
	var bate := false
	for a in [0, 2]:
		if Ve.eixo(m, a, m.v[a] * dt): bate = true
	m.chao = false
	var cai: float = m.v[1]
	if Ve.eixo(m, 1, cai * dt):
		if cai < 0: m.chao = true
		m.v[1] = 0.0
	if m.chao and vel and bate: m.v[1] = op.get("salto", 8.3)
	m.barrado = maxf(0, m.get("barrado", 0.0) - dt)
	FA_corpo(m, dt, c.cx, c.cy, c.cz)
