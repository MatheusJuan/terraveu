class_name Desenho
# O que o jogo desenha peça a peça a cada quadro: R.peca() e porParte(). Interface fixa; quem implementa é a frente ar.
# luz: Vector3 de 0 a 15, como luzEm(). cor: Vector3, pode passar de 1. op: { brilho, redondo, lado, topo, mao }, como em src/render.js.
static func peca(_m: Transform3D, _cor: Vector3, _luz: Vector3, _op := {}) -> void: Falta.em("Desenho.peca")
# Uma parte de modelo (as juntas do manifesto em gerado/modelos/<modelo>.json). jeito: 0 no mundo, 1 lisa, 2 na mão.
static func parte(_modelo: String, _parte: String, _m: Transform3D, _luz: Vector3, _jeito := 0, _cor = null) -> void: Falta.em("Desenho.parte")
# Chamado pelo laço depois de todos desenharem.
static func fim_do_quadro() -> void: pass
