# Junta pranchas de uma pasta numa folha só, para revisão. Uso: python folha.py <pasta> <saida.jpg> <largura de cada linha> <nome...>
import sys; from PIL import Image
d, saida, W = sys.argv[1], sys.argv[2], int(sys.argv[3]); im = [Image.open(f'{d}/prancha-{n}.jpg') for n in sys.argv[4:]]; linhas = [[]]
for i in im:
    i = i.resize((i.width * 3 // 5, i.height * 3 // 5))
    if sum(q.width for q in linhas[-1]) + i.width > W: linhas.append([])
    linhas[-1].append(i)
F = Image.new('RGB', (W, sum(max(i.height for i in l) for l in linhas if l))); y = 0
for l in linhas:
    if not l: continue
    x = 0
    for i in l: F.paste(i, (x, y)); x += i.width
    y += max(i.height for i in l)
F.save(saida, quality=90)
