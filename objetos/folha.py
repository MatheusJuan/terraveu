# Monta as folhas de comparação: python objetos/folha.py
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
P = Path(__file__).parent / "capturas"; S = Path(__file__).parent
F = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 22); FP = ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", 18)
VISTAS = ["quina", "frente", "direita", "costas", "esquerda"]
L, A = 320, 280
def folha(nome, titulo, linhas, colunas):
    W, H = 110 + L * len(colunas), 84 + (A + 6) * len(linhas)
    im = Image.new("RGB", (W, H), "#161c28"); d = ImageDraw.Draw(im); d.text((16, 10), titulo, font=F, fill="#ffe2b0")
    for i, (_, c) in enumerate(colunas): d.text((110 + L * i + L / 2, 62), c, font=FP, fill="#cfdbe8", anchor="mm")
    for j, (rot, versao, pre) in enumerate(linhas):
        y = 80 + (A + 6) * j; d.multiline_text((12, y + A / 2), rot, font=FP, fill="#8ff0dc", anchor="lm")
        for i, (v, _) in enumerate(colunas):
            a = P / versao / f"{pre}{v}.png"
            if a.exists(): im.paste(Image.open(a).convert("RGB").resize((L, A), Image.LANCZOS), (110 + L * i, y))
    im.save(S / f"{nome}.jpg", quality=88); print(nome, im.size)
V = [(v, r) for v, r in zip(VISTAS, ["Em quina", "Frente", "Direita", "Costas", "Esquerda"])]
folha("comparativo-bancada", "Bancada de criação", [("Antes", "antes", "bancada-"), ("Depois", "depois", "bancada-")], V)
folha("comparativo-fornalha", "Processador", [("Antes\napagado", "antes", "fornalha-"), ("Depois\napagado", "depois", "fornalha-"), ("Antes\nligado", "antes", "fornalha-ligada-"), ("Depois\nligado", "depois", "fornalha-ligada-")], V)
folha("comparativo-bau", "Baú pequeno: cada coluna é aberta por quem está daquele lado", [("Antes\nfechado", "antes", "bau-"), ("Depois\nfechado", "depois", "bau-"), ("Antes\nabrindo", "antes", "bau-meio-"), ("Depois\nabrindo", "depois", "bau-meio-"), ("Antes\naberto", "antes", "bau-aberto-"), ("Depois\naberto", "depois", "bau-aberto-")], V)
folha("comparativo-lanterna", "Lanterna de abobrilha", [("Antes\ndia", "antes", "lanterna-"), ("Depois\ndia", "depois", "lanterna-"), ("Antes\nnoite", "antes", "lanterna-noite-"), ("Depois\nnoite", "depois", "lanterna-noite-")], V)
# Evidências avulsas
def junta(nome, linhas, L=640):
    fs = [[Image.open(P / a).convert("RGB") for a in l] for l in linhas]; fs = [[i.resize((L, i.height * L // i.width), Image.LANCZOS) for i in l] for l in fs]
    im = Image.new("RGB", (max(len(l) for l in fs) * L, sum(l[0].height for l in fs))); y = 0
    for l in fs:
        for x, i in enumerate(l): im.paste(i, (x * L, y))
        y += l[0].height
    im.save(S / f"{nome}.jpg", quality=88); print(nome, im.size)
junta("direcoes", [["direcoes.png"]], 900); junta("save-antigo", [["save-antigo.png"]], 900); junta("limites", [["parede-atras.png", "bloco-em-cima.png"]], 700)
K = ["bancada", "fornalha", "bau", "lanterna_abobora"]; im = Image.new("RGB", (4 * 320, 2 * 460), "#2a3142")
for j, v in enumerate(["antes", "depois"]):
    for i, k in enumerate(K):
        im.paste(Image.open(P / v / f"mao-{k}.png").convert("RGB").resize((320, 280), Image.LANCZOS), (320 * i, 460 * j))
        q = Image.open(P / v / f"icone-{k}.png").convert("RGBA").resize((160, 160), Image.NEAREST); im.paste(q, (320 * i + 80, 460 * j + 290), q)
im.save(S / "mao-e-icone.jpg", quality=88)
junta("contorno", [[f"depois/contorno-{k}-{f}.png" for k in ("bancada", "fornalha", "bau", "lanterna")] for f in ("mira", "quebrando")], 420)
