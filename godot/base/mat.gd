class_name Mat
# monta() do jogo: posição, giro na ordem YXZ e escala.
static func monta(x: float, y: float, z: float, rx := 0.0, ry := 0.0, rz := 0.0, sx := 1.0, sy := 1.0, sz := 1.0) -> Transform3D:
	return Transform3D(Basis.from_euler(Vector3(rx, ry, rz), EULER_ORDER_YXZ) * Basis.from_scale(Vector3(sx, sy, sz)), Vector3(x, y, z))
