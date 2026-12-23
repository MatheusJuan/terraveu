# Folha de antes e depois, com rótulo, a partir das fotos de paleta.mjs.
# Uso: python laboratorio/magias/comparar.py <pasta com antes/ e depois/> <saida.jpg> <foto sem extensão>...
import os, sys
from PIL import Image, ImageDraw, ImageFont

pasta, saida, *fotos = sys.argv[1:]
NOME = {'selo-13': 'Selo, avisando', 'selo-202': 'Selo, detonando', 'feixe-2': 'Feixe, travado', 'feixe-245': 'Feixe, disparado', 'chuva-245': 'Chuva', 'portal-175': 'Portal', 'campo-34': 'Campo de gravidade', 'coroa-2': 'Fase final'}
L, A, TOPO, VAO = 800, 450, 40, 8
fonte = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 23)
folha = Image.new('RGB', (L * 2 + VAO, (A + TOPO) * len(fotos)), (18, 12, 32))
pinta = ImageDraw.Draw(folha)
for i, f in enumerate(fotos):
    hora, resto = f.split('-', 1)
    y = i * (A + TOPO)
    for k, lado in enumerate(('antes', 'depois')):
        x = k * (L + VAO)
        pinta.text((x + 12, y + 5), f'{NOME[resto]} · {hora} · {lado}', font=fonte, fill=(236, 228, 250))
        folha.paste(Image.open(os.path.join(pasta, lado, f + '.jpg')).resize((L, A), Image.LANCZOS), (x, y + TOPO))
folha.save(saida, quality=88)
print(saida, folha.size)
