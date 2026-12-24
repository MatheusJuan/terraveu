# Diferença entre as fotos do jogo e as da POC: python diferenca.py pasta_jogo pasta_godot [saida.json]   (média e percentis de 0 a 255, no maior canal de cada pixel)
import sys, os, json
import numpy as np
from PIL import Image
a, b = sys.argv[1:3]; r = {}
for n in sorted(os.listdir(a)):
    if not n.endswith('.png') or not os.path.exists(os.path.join(b, n)): continue
    x, y = [np.asarray(Image.open(os.path.join(p, n)).convert('RGB').resize((1280, 720), Image.BILINEAR), np.int16) for p in (a, b)]; d = np.abs(x - y).max(2)
    r[n[:-4]] = dict(media=round(float(d.mean()), 2), p50=int(np.percentile(d, 50)), p95=int(np.percentile(d, 95)), acima_de_24=round(float((d > 24).mean() * 100), 2), claro_jogo=round(float(x.mean()), 1), claro_godot=round(float(y.mean()), 1)); print(n[:-4].ljust(12), r[n[:-4]])
if len(sys.argv) > 3: json.dump(r, open(sys.argv[3], 'w'), indent=1)
