extends Logger
# Conta os erros de script durante uma prova: sem isto ela diria "tudo certo" com o log cheio deles.
static var n := 0

func _log_error(_funcao, _arquivo, _linha, _codigo, _motivo, _editor, tipo, _pilha) -> void:
	if tipo == ERROR_TYPE_SCRIPT: n += 1
