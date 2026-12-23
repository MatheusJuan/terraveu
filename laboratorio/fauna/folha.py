# Junta fotos numa folha só, para conferir a olho. Uso: python folha.py saida.jpg colunas largura foto...
import sys
from PIL import Image
sai, col, larg, fotos = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
im = [Image.open(f).convert('RGB') for f in fotos]; im = [i.resize((larg, i.height * larg // i.width)) for i in im]
alt = max(i.height for i in im); o = Image.new('RGB', (larg * col, alt * -(-len(im) // col)))
for n, i in enumerate(im): o.paste(i, (n % col * larg, n // col * alt))
o.save(sai, quality=88)
