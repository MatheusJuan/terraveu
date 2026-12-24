# Junta fotos numa folha: python folha.py saida.jpg colunas largura foto1 [foto2 ...]   (rótulo opcional: arquivo::texto)
import sys
from PIL import Image, ImageDraw, ImageFont
saida, col, larg, fotos = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
fonte = ImageFont.truetype('segoeui.ttf', max(14, larg // 34)); q = []
for f in fotos:
    arq, _, texto = f.partition('::'); im = Image.open(arq).convert('RGB'); im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    if texto:
        d = ImageDraw.Draw(im); c = d.textbbox((0, 0), texto, font=fonte); d.rectangle((0, 0, c[2] + 16, c[3] + 12), fill=(16, 20, 28)); d.text((8, 4), texto, font=fonte, fill=(240, 244, 250))
    q.append(im)
alt = max(i.height for i in q); lin = -(-len(q) // col); o = Image.new('RGB', (col * larg + (col - 1) * 6, lin * alt + (lin - 1) * 6), (16, 20, 28))
for i, im in enumerate(q): o.paste(im, (i % col * (larg + 6), i // col * (alt + 6)))
o.save(saida, quality=90); print(saida, o.size)
