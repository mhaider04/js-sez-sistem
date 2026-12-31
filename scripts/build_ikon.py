"""Jana ikon laman (siluet Johor) dan garis daerah Johor untuk halaman log masuk daripada GeoJSON dalam repo.
Guna: python3 scripts/build_ikon.py   (perlu Pillow)
Hasil: src/app/icon.svg, src/app/favicon.ico, src/app/apple-icon.png, src/components/LogoJohor.tsx, src/components/GarisJohor.tsx"""
import json, math
from pathlib import Path
from PIL import Image, ImageDraw

R = Path(__file__).resolve().parent.parent
BIRU, MERAH = '#1f4e79', '#c8402f'
baca = lambda f: json.loads((R / 'public/data' / f).read_text())['features']

def cincin(f):
    g = f['geometry']
    return [p[0] for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']])]

def ringkas(p, tol):  # Douglas-Peucker
    if len(p) < 3: return p
    (x1, y1), (x2, y2) = p[0], p[-1]
    d = math.hypot(x2 - x1, y2 - y1)
    jarak = lambda q: abs((x2-x1)*(y1-q[1]) - (x1-q[0])*(y2-y1)) / d if d else math.hypot(q[0]-x1, q[1]-y1)
    i = max(range(1, len(p) - 1), key=lambda k: jarak(p[k]))
    return ringkas(p[:i+1], tol)[:-1] + ringkas(p[i:], tol) if jarak(p[i]) > tol else [p[0], p[-1]]

# --- Ikon: siluet Johor putih di atas biru, titik merah di JS-SEZ (Johor Bahru) ---
johor = next(f for f in baca('negeri.geojson') if f['properties']['negeri'] == 'Johor')
utama = [tuple(c[:2]) for c in max(cincin(johor), key=len)]
s = ringkas(utama, 0.035)
xs, ys = [p[0] for p in utama], [p[1] for p in utama]
k = 52 / max(max(xs) - min(xs), max(ys) - min(ys))
ox, oy = 32 - k * (min(xs) + max(xs)) / 2, 32 + k * (min(ys) + max(ys)) / 2
XY = lambda p: (ox + k * p[0], oy - k * p[1])
siluet = [XY(p) for p in s]
jb = XY((103.72, 1.60))
d = 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in siluet[:-1]) + 'Z'
isi = lambda sw: (f'<rect width="64" height="64" rx="10" fill="{BIRU}"/>'
    f'<path d="{d}" fill="#fff" stroke="#fff" {sw("stroke-width")}="1.5" {sw("stroke-linejoin")}="round"/>'
    f'<circle cx="{jb[0]:.1f}" cy="{jb[1]:.1f}" r="7" fill="{MERAH}" stroke="#fff" {sw("stroke-width")}="2.5"/>')
(R / 'src/app/icon.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{isi(str)}</svg>\n')
camel = lambda a: {'stroke-width': 'strokeWidth', 'stroke-linejoin': 'strokeLinejoin'}[a]
(R / 'src/components/LogoJohor.tsx').write_text(
    '// Dijana oleh scripts/build_ikon.py: siluet Johor dengan titik JS-SEZ. Jangan sunting terus.\n'
    'export default function LogoJohor({ className }: { className?: string }) {\n'
    f'  return <svg aria-hidden viewBox="0 0 64 64" className={{className}}>{isi(camel)}</svg>;\n}}\n')

def raster(n, rx):
    z = 1024; q = z / 64
    im = Image.new('RGBA', (z, z)); dr = ImageDraw.Draw(im)
    dr.rounded_rectangle((0, 0, z - 1, z - 1), rx * q, fill=BIRU)
    dr.polygon([(x * q, y * q) for x, y in siluet], fill='#fff')
    for r, w in ((8.25, '#fff'), (5.75, MERAH)):
        dr.ellipse([(jb[0] - r) * q, (jb[1] - r) * q, (jb[0] + r) * q, (jb[1] + r) * q], fill=w)
    return im.resize((n, n), Image.LANCZOS)
raster(48, 10).save(R / 'src/app/favicon.ico', append_images=[raster(16, 10), raster(32, 10)], sizes=[(16, 16), (32, 32), (48, 48)])
raster(180, 0).convert('RGB').save(R / 'src/app/apple-icon.png')

# --- Garis 10 daerah Johor untuk halaman log masuk ---
fs = baca('daerah_johor.geojson')
semua = [c for f in fs for r in cincin(f) for c in r]
x0, x1 = min(c[0] for c in semua), max(c[0] for c in semua); y0, y1 = min(c[1] for c in semua), max(c[1] for c in semua)
k2 = 800 / (x1 - x0)
laluan = []
for f in fs:
    for r in cincin(f):
        p = r
        if len(p) < 12: continue
        m = len(p) // 2
        p = ringkas(p[:m+1], 0.002)[:-1] + ringkas(p[m:], 0.002)
        laluan.append('M' + 'L'.join(f'{(c[0]-x0)*k2:.0f} {(y1-c[1])*k2:.0f}' for c in p[:-1]) + 'Z')
(R / 'src/components/GarisJohor.tsx').write_text(
    '// Dijana oleh scripts/build_ikon.py daripada public/data/daerah_johor.geojson (DOSM, CC BY 4.0). Jangan sunting terus.\n'
    'export default function GarisJohor({ className }: { className?: string }) {\n'
    f'  return (\n    <svg aria-hidden viewBox="-4 -4 808 {math.ceil((y1-y0)*k2)+8}" className={{className}} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">\n'
    f'      <path d="{"".join(laluan)}" />\n    </svg>\n  );\n}}\n')
