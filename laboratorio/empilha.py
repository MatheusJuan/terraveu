# Empilha antes e depois, para mosaicos largos. Uso: python empilha.py <pasta do lote> <nome> <saida.jpg>
import sys; from PIL import Image
a = [Image.open(f'{sys.argv[1]}/capturas/{p}-{sys.argv[2]}.jpg') for p in ('antes', 'depois')]; F = Image.new('RGB', (a[0].width, sum(i.height for i in a))); y = 0
for i in a: F.paste(i, (0, y)); y += i.height
F.save(sys.argv[3], quality=92)
