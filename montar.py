# Junta src/ e o three.js num HTML só, que abre com dois cliques e sem internet. Uso: python montar.py [saída]
import base64
import sys
from pathlib import Path

P = Path(__file__).parent
ler = lambda c: (P / c).read_text(encoding="utf-8")
b64 = lambda c: base64.b64encode((P / c).read_bytes()).decode()
imagem = lambda c, tipo: f"data:image/{tipo};base64," + b64(c)
url = lambda t: "data:text/javascript;base64," + base64.b64encode(t.encode()).decode()
# Conteúdo de src/frentes/, em ordem de nome: *.nucleo.js, *.texturas.js e o resto.
frentes = lambda fim, fora=(): "\n".join(ler(f"src/frentes/{f.name}") for f in sorted((P / "src/frentes").iterdir(), key=lambda f: f.name) if f.name.endswith(fim) and not f.name.endswith(tuple(fora) or "\0"))
CENARIOS = ["bosque", "serra", "dunas", "vulcao", "pantano", "geada", "sumidouro"]  # feitos por cenarios.cjs

tres = ler("vendor/three.module.min.js")
assert '"./three.core.min.js"' in tres
partes = {
    "@@THREE@@": url(tres.replace('"./three.core.min.js"', '"three-nucleo"')),
    "@@THREE_NUCLEO@@": url(ler("vendor/three.core.min.js")),
    "@@NUCLEO@@": ler("src/objetos.js") + ler("src/plantas.js") + ler("src/frentes.js").replace("//@@FRENTES_NUCLEO@@", frentes(".nucleo.js")) + ler("src/nucleo.js"),
    "@@RENDER@@": ler("src/render.js").replace("//@@OBJETOS_TEXTURAS@@", ler("src/objetos-texturas.js")).replace("//@@PLANTAS_TEXTURAS@@", ler("src/plantas-texturas.js")).replace("//@@FRENTES_TEXTURAS@@", frentes(".texturas.js")),
    "@@JOGO@@": ler("src/jogo.js").replace("//@@FIGURAS@@", ler("src/figuras.js")).replace("//@@FRENTES@@", frentes(".js", (".nucleo.js", ".texturas.js"))).replace("//@@VIDA@@", ler("src/vida.js")).replace("//@@FAZENDA@@", ler("src/fazenda.js")).replace("//@@MERCADO@@", ler("src/mercado.js")).replace("//@@CENARIOS@@", ler("src/cenarios.js")).replace("//@@CARGA@@", ler("src/carga.js")).replace("//@@OBJETOS@@", ler("src/objetos-visual.js")).replace("//@@FOTO@@", ler("src/foto.js")),
    "@@MUDANCAS@@": ler("CHANGELOG.md"),
    "@@CENAS@@": " ".join(b64(f"cenarios/{c}.bin") for c in CENARIOS),
    "@@LOGO@@": imagem("img/logo.webp", "webp"),
    "@@ICONE@@": imagem("img/favicon.png", "png"),
}
partes["@@JOGO@@"] = partes["@@JOGO@@"].replace("//@@MODELOS@@", "\n".join(ler(f"src/{n}.js") for n in ("modelos", "hostis", "bichos", "gente", "itens3d", "armaduras", "maos", "personagem")))  # a ordem importa
html = ler("src/pagina.html")
for marca, texto in partes.items():
    assert html.count(marca) == 1 and "</script" not in texto, marca
    html = html.replace(marca, texto)
saida = Path(sys.argv[1]) if len(sys.argv) > 1 else P / "terraveu.html"
saida.write_text(html, encoding="utf-8", newline="\n")
print(f"{saida.name}: {len(html) / 1024:.0f} KB")
