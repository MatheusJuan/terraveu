extends Logger
# Conta os erros de script durante uma prova: sem isto ela diria "tudo certo" com o log cheio deles.
static var n := 0
static var semPagina := false # a prova geral não monta a página: o que Tela_ reclama por isso não conta

func _log_error(_funcao, _arquivo, _linha, _codigo, _motivo, _editor, tipo, pilha) -> void:
	if tipo != ERROR_TYPE_SCRIPT: return
	if semPagina and pilha and pilha[0].get_frame_count() and pilha[0].get_frame_file(0).begins_with("res://tela/"): return
	n += 1
