# Junta src/ e o three.js num HTML só, que abre com dois cliques e sem internet. Uso: python montar.py
import base64
from pathlib import Path

P = Path(__file__).parent
ler = lambda c: (P / c).read_text(encoding="utf-8")
url = lambda t: "data:text/javascript;base64," + base64.b64encode(t.encode()).decode()

tres = ler("vendor/three.module.min.js")
assert '"./three.core.min.js"' in tres
partes = {
    "@@THREE@@": url(tres.replace('"./three.core.min.js"', '"three-nucleo"')),
    "@@THREE_NUCLEO@@": url(ler("vendor/three.core.min.js")),
    "@@NUCLEO@@": ler("src/nucleo.js"),
    "@@RENDER@@": ler("src/render.js"),
    "@@JOGO@@": ler("src/jogo.js").replace("//@@VIDA@@", ler("src/vida.js")).replace("//@@FAZENDA@@", ler("src/fazenda.js")).replace("//@@MERCADO@@", ler("src/mercado.js")),
    "@@MUDANCAS@@": ler("CHANGELOG.md"),
}
html = ler("src/pagina.html")
for marca, texto in partes.items():
    assert html.count(marca) == 1 and "</script" not in texto, marca
    html = html.replace(marca, texto)
(P / "terraveu.html").write_text(html, encoding="utf-8", newline="\n")
print(f"terraveu.html: {len(html) / 1024:.0f} KB")
