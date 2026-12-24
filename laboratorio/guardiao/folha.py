# Junta fotos numa folha: python laboratorio/guardiao/folha.py <saida.jpg> <colunas> <foto ou "foto|rótulo">...
import sys
from PIL import Image, ImageDraw, ImageFont

saida, col, *fotos = sys.argv[1:]
col, L, A = int(col), 900, 506
folha = Image.new('RGB', (L * col, A * -(-len(fotos) // col)))
pinta, fonte = ImageDraw.Draw(folha), ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 24)
for i, f in enumerate(fotos):
    arq, _, texto = f.partition('|')
    x, y = i % col * L, i // col * A
    folha.paste(Image.open(arq).resize((L, A), Image.LANCZOS), (x, y))
    if texto:
        pinta.rectangle((x, y, x + pinta.textlength(texto, font=fonte) + 24, y + 38), fill=(18, 12, 32))
        pinta.text((x + 12, y + 2), texto, font=fonte, fill=(236, 228, 250))
folha.save(saida, quality=88)
