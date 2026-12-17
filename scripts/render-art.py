"""Renders the built-in imagery (public/img). Only needed if you want to regenerate it.
Requires Python with numpy and Pillow."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'public' / 'img'

def rgb(h): return np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)

def ramp(t, cols):
    t = np.clip(t, 0, 1) * (len(cols) - 1)
    i = np.minimum(t.astype(int), len(cols) - 2); f = (t - i)[..., None]
    c = np.array([rgb(x) for x in cols])
    return c[i] * (1 - f) + c[i + 1] * f

def grid(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return x / max(w, h), y / max(w, h)

def silk(w, h, cols, seed, scale=1.0, angle=0.7, sheen=0.5):
    r = np.random.default_rng(seed); x, y = grid(w, h)
    for k in range(3):  # domain warp gives the fabric folds
        p = r.uniform(0, 6.3, 4); f = (2.2 + k * 1.7) * scale
        x, y = x + 0.09 / (k + 1) * np.sin(f * y + p[0]) , y + 0.09 / (k + 1) * np.sin(f * x + p[1])
    u = x * np.cos(angle) + y * np.sin(angle); v = -x * np.sin(angle) + y * np.cos(angle)
    z = (0.055 * np.sin(u * 17 * scale + 2.2 * np.sin(v * 4 * scale)) +
         0.022 * np.sin(u * 37 * scale + v * 9 + 1.7) + 0.05 * np.sin(v * 7 * scale + u * 3))
    gy, gx = np.gradient(z * max(w, h))
    n = np.dstack([-gx, -gy, np.ones_like(z) * 1.3]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    l = np.array([-0.55, -0.6, 0.58]); l /= np.linalg.norm(l)
    d = np.clip(n @ l, 0, 1)
    hv = l + [0, 0, 1]; hv /= np.linalg.norm(hv)
    spec = np.clip(n @ hv, 0, 1) ** 22
    img = ramp(d * 0.95 + 0.03, cols)
    return img + spec[..., None] * sheen * (rgb('#fff1d6') - img)

def hair(w, h, cols, seed):
    r = np.random.default_rng(seed); x, y = grid(w, h)
    flow = x + 0.13 * np.sin(y * 5.2 + r.uniform(0, 6)) + 0.05 * np.sin(y * 11 + x * 4 + r.uniform(0, 6))
    fine = np.zeros_like(x)
    for f, a in [(55, .34), (131, .24), (307, .2), (683, .14)]:
        fine += a * np.sin(flow * f + 3 * np.sin(flow * f * 0.23 + r.uniform(0, 6)))
    lock = np.sin(flow * 23 + np.sin(y * 3)) * 0.5 + 0.5
    shine = np.exp(-((y - 0.34 - 0.07 * np.sin(flow * 9)) / 0.11) ** 2) + 0.5 * np.exp(-((y - 0.8 - 0.05 * np.sin(flow * 13)) / 0.07) ** 2)
    return ramp(0.12 + 0.24 * lock + 0.2 * fine + shine * (0.35 + 0.22 * fine) * lock, cols)

def shadow(img, mask, dx, dy, blur, strength):
    m = Image.new('L', mask.size, 0); m.paste(mask, (dx, dy))
    a = np.asarray(m.filter(ImageFilter.GaussianBlur(float(blur))), float)[..., None] / 255
    return img * (1 - a * strength)

def sphere(img, cx, cy, rad, cols, gloss=0.8):
    h, w = img.shape[:2]
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).ellipse([cx - rad, cy + rad * .72, cx + rad * 1.5, cy + rad * 1.18], fill=255)
    img = shadow(img, m, 0, 0, rad * .22, .42)
    y, x = np.mgrid[0:h, 0:w]; nx = (x - cx) / rad; ny = (y - cy) / rad; q = nx * nx + ny * ny
    nz = np.sqrt(np.clip(1 - q, 0, 1))
    l = np.array([-0.5, -0.65, 0.57]); l /= np.linalg.norm(l)
    d = np.clip(nx * l[0] + ny * l[1] + nz * l[2], 0, 1)
    col = ramp(d * .85 + .1 + 0.12 * np.clip(ny, 0, 1) * (1 - nz), cols)
    hv = l + [0, 0, 1]; hv /= np.linalg.norm(hv)
    col += (np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1) ** 40 * gloss)[..., None] * (255 - col)
    a = np.clip((1 - np.sqrt(q)) * rad, 0, 1)[..., None]
    return img * (1 - a) + col * a

def ring(img, cx, cy, rx, ry, t):
    h, w = img.shape[:2]
    m = Image.new('L', (w * 2, h * 2), 0)
    ImageDraw.Draw(m).ellipse([2 * (cx - rx), 2 * (cy - ry), 2 * (cx + rx), 2 * (cy + ry)], outline=255, width=int(2 * t))
    m = m.resize((w, h), Image.LANCZOS)
    img = shadow(img, m, int(t * 2), int(t * 3), t * 1.6, .45)
    x, y = grid(w, h)
    gold = ramp(0.5 + 0.5 * np.sin((x * 1.4 - y) * 19), ['#6f5128', '#b8935a', '#f6e3b4', '#a9834a'])
    a = np.asarray(m, float)[..., None] / 255
    return img * (1 - a) + gold * a

def leaves(img, seed, strength=.3, blur=7):
    """Soft botanical shadow, like sunlight through a plant."""
    h, w = img.shape[:2]; r = np.random.default_rng(seed)
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m); s = max(w, h)
    for bx, by, ang in [(1.02, -0.02, 2.25), (-0.03, 0.62, -0.55)]:
        px, py = bx * w, by * h
        for i in range(11):
            a = ang + i * 0.025
            px += np.cos(a) * s * .036; py += np.sin(a) * s * .036
            for side in (-1, 1):
                la = a + side * r.uniform(.65, 1.0); L = s * r.uniform(.07, .12)
                t = np.linspace(0, 1, 16); wid = np.sin(t * np.pi) * L * .17
                cx, cy = px + np.cos(la) * L * t, py + np.sin(la) * L * t
                nx, ny = -np.sin(la), np.cos(la)
                d.polygon(list(zip(cx + nx * wid, cy + ny * wid)) + list(zip(cx - nx * wid, cy - ny * wid))[::-1], fill=255)
            d.line([px, py, px - np.cos(a) * s * .04, py - np.sin(a) * s * .04], fill=255, width=4)
    return shadow(img, m, 0, 0, blur, strength)

def room(w, h, wall, inner, seed):
    x, y = grid(w, h)
    img = ramp(1 - (x * .5 + y * .6), [wall[0], wall[1], wall[2]])
    for i, (cx, aw, top) in enumerate([(.2, .24, .3), (.53, .32, .16), (.87, .24, .3)]):
        x0, x1, t, floor = int((cx - aw / 2) * w), int((cx + aw / 2) * w), int(top * h), int(.76 * h)
        m = Image.new('L', (w * 2, h * 2), 0); d = ImageDraw.Draw(m); rr = (x1 - x0)
        d.pieslice([2 * x0, 2 * t, 2 * x1, 2 * t + 2 * rr], 180, 360, fill=255); d.rectangle([2 * x0, 2 * t + rr, 2 * x1, 2 * floor], fill=255)
        m = m.resize((w, h), Image.LANCZOS); a = np.asarray(m, float)[..., None] / 255
        fill = ramp(1 - (y * 1.1 - (x - cx) * .8), list(inner))
        moved = Image.new('L', (w, h), 0); moved.paste(m, (int(w * .025), int(h * .02)))
        sh = np.asarray(moved.filter(ImageFilter.GaussianBlur(w * .012)), float)[..., None] / 255
        fill = fill * (1 - .4 * np.clip(a - sh, 0, 1))
        img = img * (1 - a) + fill * a
    fy = int(.76 * h)
    img[fy:] = ramp(1 - (y[fy:] - y[fy, 0]) * 2.4, [wall[0], wall[1]])
    return img

def vignette(img, amt=.34):
    h, w = img.shape[:2]; y, x = np.mgrid[0:h, 0:w]
    q = ((x / w - .42) ** 2 + (y / h - .4) ** 2)
    return img * (1 - amt * np.clip(q * 1.8, 0, 1))[..., None]

def save(name, img, seed=1):
    r = np.random.default_rng(seed)
    img = vignette(img) + r.normal(0, 2.3, img.shape[:2])[..., None]
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(OUT / f'{name}.jpg', quality=80, optimize=True, progressive=True)

MAROON = ['#1d0c0d', '#4a1d20', '#7c3a37', '#b9786a', '#e8c39a']
BLUSH = ['#8d5f5a', '#c39089', '#e3beb6', '#f3dbd2', '#fff1e8']
IVORY = ['#a89378', '#cdbb9f', '#e9dcc6', '#f7eedf', '#fffaf1']
CHAMP = ['#4a3620', '#80633a', '#b89766', '#ddc498', '#f8ead0']
ESP = ['#0f0a09', '#241714', '#3d2822', '#6a4a3b', '#a98468']
HAIR = ['#0b0605', '#1d100b', '#43261a', '#86562f', '#d9a86a', '#f7dbab']
PEARL = ['#7d685c', '#b7a092', '#e6d5c7', '#fbf1e7', '#ffffff']
ROSEB = ['#4d2b2d', '#8a5558', '#b98283', '#dcb0ab', '#f6dcd5']

def bridal(w, h, seed, pal=MAROON):
    s = min(w, h)
    img = silk(w, h, pal, seed, scale=.9, angle=.5 + seed * .37, sheen=.45)
    cx, cy = w * (.68 if w > h else .52), h * (.5 if w > h else .56)
    img = ring(img, cx, cy, s * .23, s * .2, s * .024)
    img = ring(img, cx + s * .13, cy + s * .07, s * .17, s * .155, s * .013)
    for i in range(11):
        a = np.pi * (.12 + .76 * i / 10)
        img = sphere(img, cx - np.cos(a) * s * .34, cy - np.sin(a) * s * .3, s * (.014 + .012 * np.sin(a)), PEARL)
    return img

def pearls(w, h, seed, pal=IVORY):
    r = np.random.default_rng(seed); s = min(w, h)
    img = leaves(silk(w, h, pal, seed, scale=.55, angle=1.1 + seed, sheen=.35), seed, .2, s * .012)
    for cx, cy, rad, c in [(.46, .55, .2, PEARL), (.7, .7, .1, ROSEB), (.3, .73, .065, CHAMP), (.66, .36, .04, PEARL)]:
        img = sphere(img, w * cx + r.uniform(-.05, .05) * w, h * cy, s * rad, c)
    return img

def still(w, h, seed, pal=IVORY):
    s = min(w, h)
    img = leaves(room(w, h, [pal[1], pal[2], pal[3]], (pal[2], pal[3], pal[4]), seed), seed + 3, .24, s * .01)
    base = int(h * .8)
    for cx, bw, bh, c in [(.32, .12, .3, ROSEB), (.5, .17, .22, CHAMP), (.7, .1, .4, PEARL)]:
        x0, x1 = int(w * (cx - bw / 2)), int(w * (cx + bw / 2)); t = base - int(s * bh)
        m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
        d.rounded_rectangle([x0, t, x1, base], radius=(x1 - x0) // 5, fill=255)
        d.rectangle([x0 + (x1 - x0) // 3, t - int(s * .07), x1 - (x1 - x0) // 3, t + 4], fill=255)
        img = shadow(img, m, int(s * .09), int(-s * .02), s * .03, .3)
        a = np.asarray(m.filter(ImageFilter.GaussianBlur(.8)), float)[..., None] / 255
        u = np.clip((np.arange(w) - x0) / (x1 - x0), 0, 1)
        col = ramp(.08 + .82 * np.exp(-((u - .32) / .34) ** 2) + .18 * np.exp(-((u - .95) / .08) ** 2), c)
        img = img * (1 - a) + np.tile(col[None], (h, 1, 1)) * a
    return sphere(img, w * .2, base - s * .06, s * .065, PEARL)

def nails(w, h, seed, pal=BLUSH):
    s = min(w, h)
    img = silk(w, h, pal, seed, scale=.7, angle=2.2 + seed * .3, sheen=.4)
    for i, (cx, cy, c) in enumerate([(.26, .66, ROSEB), (.42, .52, MAROON), (.58, .46, CHAMP), (.73, .53, ROSEB), (.83, .7, PEARL)]):
        img = sphere(img, w * cx, h * cy, s * (.085 - abs(i - 2) * .008), c, .95)
    return img

def interior(w, h, seed, pal=None):
    s = min(w, h)
    sets = [([ '#b89d88', '#e2cdbb', '#f5e8da'], ('#8a6a58', '#d9bfa6', '#fbeedc')),
            ([ '#6e4a48', '#b98283', '#e3bfb8'], ('#4a2c2a', '#a5706b', '#f1cfbd')),
            ([ '#241815', '#4a342c', '#7a5c4a'], ('#1a100e', '#6a4a36', '#e7c48f'))]
    wall, inner = sets[seed % 3]
    img = room(w, h, wall, inner, seed)
    img = sphere(img, w * .76, h * .72, s * .09, CHAMP)
    img = sphere(img, w * .25, h * .75, s * .055, PEARL)
    return leaves(img, seed, .34, s * .008)

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    W = (1800, 1200); P = (960, 1200); Q = (1000, 1000)
    save('hero', bridal(*P, 4))
    save('hero-detail', pearls(800, 1000, 7, BLUSH))
    save('welcome', interior(*P, 0)); save('about', still(*P, 5))
    save('bridal', bridal(*P, 2)); save('bridal-wide', bridal(*W, 9))
    save('bridal-detail', pearls(*Q, 11, ROSEB))
    save('cta', silk(*W, ESP, 6, scale=.8, angle=.3, sheen=.3))
    save('cat-hair', hair(*P, HAIR, 3)); save('cat-skin', pearls(*P, 3)); save('cat-makeup', bridal(*P, 6, ROSEB))
    save('cat-nails', nails(*P, 1)); save('cat-other', still(*P, 2, BLUSH))
    for i, size in zip((1, 2, 3), (Q, P, (1100, 880))):
        save(f'gallery-bridal-{i}', bridal(*size, 12 + i, [MAROON, CHAMP, ROSEB][i - 1]), i)
        save(f'gallery-hair-{i}', hair(*size, HAIR, 20 + i), i)
        save(f'gallery-facial-{i}', pearls(*size, 30 + i, [IVORY, BLUSH, CHAMP][i - 1]), i)
        save(f'gallery-nails-{i}', nails(*size, 40 + i, [BLUSH, IVORY, ESP][i - 1]), i)
        save(f'gallery-interior-{i}', interior(*size, i - 1), i)
    dull = lambda a: a * .35 + a.mean(axis=2, keepdims=True) * .5 + 22
    a = hair(1200, 900, HAIR, 8); save('after-hair', a)
    x, y = grid(1200, 900); frizz = np.asarray(Image.fromarray(a.astype(np.uint8)).effect_spread(14), float)
    save('before-hair', dull(frizz))
    a = silk(1200, 900, BLUSH, 14, scale=.45, sheen=.5); save('after-skin', sphere(a, 600, 450, 250, PEARL))
    save('before-skin', dull(sphere(silk(1200, 900, BLUSH, 14, scale=.45, sheen=.1), 600, 450, 250, PEARL, .15)))
    save('stylist-1', pearls(800, 1000, 51, ROSEB)); save('stylist-2', hair(800, 1000, HAIR, 52)); save('stylist-3', nails(800, 1000, 53, IVORY))
    print('rendered', len(list(OUT.glob('*.jpg'))))
