# O que cada efeito soma à imagem, nos dois jogos: foto com ele menos foto sem ele.   python isola-sol.py <pasta sol> [cena ...]
# força: média do que ele soma; forma: correlação entre os dois lados (1 = mesmo desenho); perfil: a soma em anéis em volta do ponto mais claro do original.
import sys, glob, os, json, numpy as np
from PIL import Image, ImageFilter
S = sys.argv[1]; cenas = sys.argv[2:] or sorted({os.path.basename(f).split('.sem-')[0] for f in glob.glob(S + '/jogo/*.sem-raios.png')})
abre = lambda q, n: np.asarray(Image.open(f'{S}/{q}/{n}.png').convert('RGB').resize((640, 360), Image.BOX).filter(ImageFilter.GaussianBlur(1.5)), dtype=np.float32).mean(axis=2)
r = {}
for c in cenas:
    for e in ('raios', 'volume', 'bloom'):
        d = {q: np.clip(abre(q, c) - abre(q, f'{c}.sem-{e}'), -20, 255) for q in ('jogo', 'godot')}
        a, b = d['jogo'], d['godot']; cor = float(np.corrcoef(a.ravel(), b.ravel())[0, 1]) if a.std() > .2 and b.std() > .2 else None
        y, x = np.unravel_index(a.argmax(), a.shape); yy, xx = np.mgrid[:360, :640]; raio = np.hypot(yy - y, xx - x)
        anel = {q: [round(float(d[q][(raio >= i) & (raio < i + 40)].mean()), 1) for i in range(0, 200, 40)] for q in d}
        r[f'{c} {e}'] = dict(jogo=round(float(a.mean()), 2), godot=round(float(b.mean()), 2), forma=cor and round(cor, 3), dif=round(float(np.abs(a - b).mean()), 2), **{'anel_' + q: v for q, v in anel.items()})
        print(f"{c:14}{e:7} soma jogo {a.mean():6.2f} godot {b.mean():6.2f}  forma {'  -  ' if cor is None else f'{cor:.3f}'}  dif {np.abs(a-b).mean():5.2f}  anéis {anel['jogo']} | {anel['godot']}")
json.dump(r, open(S + '/isola.json', 'w'), indent=1)
