class_name Lista
# No GDScript, == entre dois Dictionary compara o conteúdo, e com referência em círculo pode não terminar. Criatura, item e baú se procuram por identidade.
static func acha(l: Array, o) -> int:
	for i in l.size():
		if is_same(l[i], o): return i
	return -1
static func tem(l: Array, o) -> bool: return acha(l, o) >= 0
static func tira(l: Array, o) -> bool:
	var i := acha(l, o)
	if i >= 0: l.remove_at(i)
	return i >= 0
