# Junta antes e depois numa imagem só. Uso: python lado-a-lado.py <pasta do lote> <saida.jpg> [nome...]
import sys, os; from PIL import Image
d = os.path.join(sys.argv[1], 'capturas'); n = sys.argv[3:] or sorted(f[6:-4] for f in os.listdir(d) if f.startswith('antes-') and os.path.exists(os.path.join(d, 'depois-' + f[6:])))
p = [[Image.open(os.path.join(d, f'{q}-{k}.jpg')) for q in ('antes', 'depois')] for k in n]; W = 960; h = [round(a.height * W / a.width) for a, _ in p]; F = Image.new('RGB', (W * 2, sum(h))); y = 0
for (a, b), t in zip(p, h): F.paste(a.resize((W, t)), (0, y)); F.paste(b.resize((W, t)), (W, y)); y += t
F.save(sys.argv[2], quality=88); print(n)
