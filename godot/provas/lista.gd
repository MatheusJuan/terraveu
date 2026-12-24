extends SceneTree
func _init() -> void:
	var dono := {"t": "a"}
	var x := {"t": "b", "de": dono}
	dono.parte = x # em círculo
	var igual := {"t": "c"}
	var outro := {"t": "c"}
	var l := [igual, dono, outro, x]
	var ok := Lista.acha(l, outro) == 2 and Lista.acha(l, x) == 3 and Lista.tira(l, outro) and is_same(l[0], igual) and not Lista.tem(l, outro)
	print("lista por identidade: ", "certa" if ok else "ERRADA")
	dono.parte = null
	quit(0 if ok else 1)
