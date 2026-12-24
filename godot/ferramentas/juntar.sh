#!/bin/bash
# Vale o gerado mais novo; som e tela, sempre os da frente tela.
# Junção das frentes na alfa: bash godot/ferramentas/juntar.sh ar veu magia ...   Traz o Git, a saída gerada e a DLL; compila; quem quebra a compilação volta atrás.
cd "$(dirname "$0")/../.."; export GIT_AUTHOR_NAME="Hualter Nascimento" GIT_COMMITTER_NAME="Hualter Nascimento" GIT_AUTHOR_EMAIL="37345225+Hualter@users.noreply.github.com" GIT_COMMITTER_EMAIL="37345225+Hualter@users.noreply.github.com"
compila(){ node godot/ferramentas/vez.mjs leve importa >/dev/null 2>&1; node godot/ferramentas/vez.mjs leve provas/compila.gd 2>&1 | tee /tmp/compila.txt | grep -E "^FALHOU|Parse Error|scripts,|Compile Error" | sort | uniq -c | head -${1:-14} | cut -c1-230; grep -q "scripts, 0 com erro" /tmp/compila.txt; }
A=$(git rev-parse HEAD); for f in "$@"; do P=../terraveu-godot-$f; [ "$(git rev-list --count HEAD..${RAMO:-hualter/godot-161-}$f)" = 0 ] && { echo "$f: nada novo"; continue; }
  if git merge -q --no-ff "${RAMO:-hualter/godot-161-}$f" -m "Junta a frente $f" >/dev/null 2>&1; then cp -ru "$P/godot/gerado/." godot/gerado/; for d in som tela; do [ -d "../terraveu-godot-tela/godot/gerado/$d" ] && cp -r "../terraveu-godot-tela/godot/gerado/$d/." "godot/gerado/$d/"; done; [ -d "$P/godot/nativo/bin" ] && mkdir -p godot/nativo/bin && cp -r "$P/godot/nativo/bin/." godot/nativo/bin/; echo "$f: junta em $(git log --format=%h -1)"; else echo "$f: CONFLITO em $(git diff --name-only --diff-filter=U | tr '\n' ' ')"; git merge --abort; fi; done
# Tabelas e peças que não estão no Git: segundos cada, só no Node. Os ícones abrem o Edge e entram à parte: node godot/corpo/icones.mjs
for g in jogador/dados.mjs ar/partes.mjs corpo/partes.mjs "ferramentas/fichas-robos.mjs dados"; do [ -f "godot/${g%% *}" ] && (node godot/$g > /tmp/gera.txt 2>&1 || { echo "gerar $g falhou"; tail -2 /tmp/gera.txt | cut -c1-200; }); done
compila 20 && echo "compila" || echo "NÃO COMPILA (antes era ${A:0:7})"
