# Junta fotos numa folha: python laboratorio/guardiao/folha.py <saida.jpg> <colunas> <foto>...
import sys
from PIL import Image

saida, col, *fotos = sys.argv[1:]
col, L, A = int(col), 900, 506
folha = Image.new('RGB', (L * col, A * -(-len(fotos) // col)))
for i, f in enumerate(fotos):
    folha.paste(Image.open(f).resize((L, A), Image.LANCZOS), (i % col * L, i // col * A))
folha.save(saida, quality=88)
