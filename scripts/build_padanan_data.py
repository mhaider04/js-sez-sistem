"""Bina data padanan (tanpa data peribadi) daripada fail data bersih soal selidik.
Guna: python build_data.py <Data_Bersih.xlsx> <output.json>"""
import sys, json, re
import pandas as pd

src, out = sys.argv[1], sys.argv[2]
pk = pd.read_excel(src, 'PKS_Bersih')
sp = pd.read_excel(src, 'Syarikat_PKS')
m = pd.read_excel(src, 'MNC_Bersih')

def col(df, p):
    return [c for c in df.columns if c.startswith(p)][0]

CAT = {
 'RAW': 'Bahan mentah / komponen', 'PACK': 'Pembungkusan', 'IT': 'IT / sistem digital & perisian',
 'PRO': 'Perkhidmatan profesional', 'MACH': 'Pemesinan / fabrikasi', 'LOG': 'Logistik, pengangkutan & pergudangan',
 'FAC': 'Pengurusan fasiliti / penyelenggaraan', 'RD': 'R&D / pembangunan produk', 'STAFF': 'Tenaga kerja / kakitangan sementara',
 'TRAIN': 'Latihan & pembangunan', 'LEASE': 'Pajakan / pelesenan peralatan & teknologi', 'FNB': 'Perkhidmatan makanan & minuman',
 'OTHER': 'Lain-lain'}
B2MAP = {  # lajur one-hot B2 MNC -> kod kategori
 'Raw materials': 'RAW', 'Packaging': 'PACK', 'IT /': 'IT', 'Professional services': 'PRO', 'Machining': 'MACH',
 'Logistics': 'LOG', 'Facilities': 'FAC', 'R&D': 'RD', 'Staffing': 'STAFF', 'Training': 'TRAIN',
 'Equipment': 'LEASE', 'Food & Beverage': 'FNB', 'Other': 'OTHER'}
CERT = {  # nama piawai sijil
 'ISO9001': 'ISO 9001', 'ISO14001': 'ISO 14001', 'ISO45001': 'ISO 45001', 'ISO27001': 'ISO 27001',
 'IATF': 'IATF 16949', 'HACCP': 'HACCP / GMP / keselamatan makanan', 'HALAL': 'Halal',
 'ISO13485': 'ISO 13485', 'MYSTI': 'MySTI', 'ESG': 'Sijil ESG', 'LABOUR': 'Standard buruh & hak asasi', 'CONFLICT': 'Pematuhan mineral konflik',
 'PDPA': 'Pematuhan PDPA', 'OTHER': 'Lain-lain (dinyatakan MNC)'}
C1MAP = {'ISO 9001': 'ISO9001', 'ISO 14001': 'ISO14001', 'ISO 45001': 'ISO45001', 'ISO 27001': 'ISO27001',
 'IATF': 'IATF', 'HACCP': 'HACCP', 'Halal': 'HALAL', 'ESG': 'ESG', 'Labour': 'LABOUR', 'Conflict': 'CONFLICT',
 'PDPA': 'PDPA', 'Other': 'OTHER'}
HELDMAP = {'ISO 9001': ['ISO9001'], 'ISO 14001': ['ISO14001'], 'ISO 45001': ['ISO45001'], 'ISO 27001': ['ISO27001'],
 'IATF 16949': ['IATF'], 'ISO 13485': ['ISO13485'], 'ISO 22000 / FSSC 22000': ['HACCP'], 'HACCP / GMP / MeSTI': ['HACCP'], 'Halal': ['HALAL'], 'MySTI': ['MYSTI']}
SECT = {'Business Services': 'Perkhidmatan perniagaan', 'Digital Economy': 'Ekonomi digital', 'Energy': 'Tenaga',
 'Financial Services': 'Perkhidmatan kewangan', 'Food Security': 'Keselamatan makanan', 'Green Economy': 'Ekonomi hijau',
 'Healthcare': 'Penjagaan kesihatan', 'Logistics': 'Logistik', 'Manufacturing': 'Pembuatan', 'Other': 'Lain-lain', 'Tourism': 'Pelancongan'}
ZONE = {'Desaru': 'Desaru – Penawar', 'Forest City': 'Forest City', 'Iskandar Puteri': 'Iskandar Puteri',
 'Johor Bahru Waterfront': 'Johor Bahru Waterfront', 'Other': 'Lain-lain', 'Pengerang': 'Pengerang', 'Senai': 'Senai – Skudai',
 'Tanjung Langsat': 'Tanjung Langsat – Kong Kong', 'Tanjung Pelepas': 'Tanjung Pelepas'}

# Pemetaan awal produk/perkhidmatan pembekal (A15) kepada kategori B2 MNC.
# Dibuat secara manual oleh pasukan kajian; jenis bahan: makanan / industri / perubatan.
SUP_CAT = {
 'PKS-S001': (['FNB', 'RAW'], 'makanan'), 'PKS-S002': (['RAW'], 'industri'), 'PKS-S003': (['FAC'], None),
 'PKS-S004': (['FAC'], None), 'PKS-S005': (['PRO'], None), 'PKS-S006': (['LEASE', 'RAW'], 'industri'),
 'PKS-S007': (['FAC'], None), 'PKS-S008': (['RAW'], 'industri'), 'PKS-S009': (['LEASE', 'LOG'], None),
 'PKS-S010': (['RAW'], 'industri'), 'PKS-S011': (['FAC'], None), 'PKS-S012': (['PACK'], None),
 'PKS-S013': (['LEASE', 'LOG'], None), 'PKS-S014': (['LOG'], None), 'PKS-S015': (['LOG'], None),
 'PKS-S016': (['FAC'], None), 'PKS-S017': (['RAW', 'MACH'], 'industri'), 'PKS-S018': (['RAW', 'FNB'], 'makanan'),
 'PKS-S019': (['FNB'], None), 'PKS-S020': (['RAW', 'FNB'], 'makanan'), 'PKS-S021': (['TRAIN', 'PRO'], None),
 'PKS-S022': (['FNB'], None), 'PKS-S023': (['RAW'], 'makanan'), 'PKS-S024': (['IT'], None),
 'PKS-S025': (['RAW'], 'industri'), 'PKS-S026': (['OTHER'], None), 'PKS-S027': (['FNB', 'RAW'], 'makanan'),
 'PKS-S028': (['LOG'], None), 'PKS-S029': (['FNB'], None), 'PKS-S030': (['RAW'], 'perubatan'),
 'PKS-S031': (['IT'], None), 'PKS-S032': (['RAW'], 'makanan'), 'PKS-S033': (['RAW'], 'makanan'),
 'PKS-S034': (['RD'], None), 'PKS-S035': (['FAC', 'RD'], None), 'PKS-S036': (['RAW'], 'perubatan'),
 'PKS-S037': (['IT', 'PRO'], None), 'PKS-S038': (['RAW'], 'makanan'), 'PKS-S039': (['IT', 'LOG'], None),
 'PKS-S040': (['IT'], None), 'PKS-S041': (['RAW'], 'perubatan'), 'PKS-S042': (['RAW', 'RD'], 'makanan'),
 'PKS-S043': (['PRO'], None), 'PKS-S044': (['PRO'], None), 'PKS-S045': (['FAC', 'MACH'], None)}
# Jenis bahan mentah yang dibeli MNC (berdasarkan sektor dan produk MNC)
MNC_RAW = {'MNC-S003': ['makanan'], 'MNC-S005': ['perubatan', 'industri'], 'MNC-S015': ['makanan', 'perubatan'],
 'MNC-S019': ['makanan'], 'MNC-S020': ['makanan']}

def tier(s):
    s = str(s); r = []
    if 'First-tier' in s: r.append('Tier 1')
    if 'Second-tier' in s: r.append('Tier 2')
    if 'Third-tier' in s: r.append('Tier 3')
    if 'Not yet' in s: r.append('Belum terlibat')
    if 'Unsure' in s and not r: r.append('Tidak pasti')
    return r
SIZE = {'Micro': 'Mikro', 'Small': 'Kecil', 'Medium': 'Sederhana', 'Large': 'Besar'}
CAP = {'Less than 25%': '<25%', '25% – 50%': '25–50%', '50% – 75%': '50–75%', 'More than 75%': '>75%'}
def first_key(s, d):
    s = str(s)
    for k, v in d.items():
        if s.startswith(k): return v
    return None
def clean(v):
    if pd.isna(v): return None
    v = str(v).strip()
    return None if v in ('-', '', 'nan') else re.sub(r'\*\*', '', v)

a6 = col(pk, 'A6 '); held_cols = [c for c in pk.columns if c.startswith('Sijil dipegang')]
sect_cols = [c for c in pk.columns if c.startswith('A7: ')]
suppliers = []
for _, r in sp.iterrows():
    sid = r['ID_Syarikat']; rows = pk[pk['ID_Syarikat'] == sid]
    held = set()
    for c in held_cols:
        if rows[c].max() == 1: held.update(HELDMAP[c.replace('Sijil dipegang: ', '')])
    sectors = [SECT[c[4:]] for c in sect_cols if rows[c].max() == 1]
    state = rows[a6].dropna().iloc[0] if rows[a6].notna().any() else None
    cats, rawtype = SUP_CAT[sid]
    suppliers.append({
     'id': sid, 'nama': r['Syarikat'], 'negeri': {'Penang': 'Pulau Pinang'}.get(state, state),
     'sektor': sectors, 'kategori': cats, 'jenisBahan': rawtype,
     'produk': clean(r[col(sp, 'A15')]), 'sijilTeks': clean(r[col(sp, 'C2')]), 'sijil': sorted(held),
     'saiz': first_key(r[col(sp, 'A12')], SIZE), 'kumpulanSaiz': r['Kumpulan_Saiz'],
     'jualan': clean(r[col(sp, 'A14')]), 'kapasiti': first_key(r[col(sp, 'A11')], CAP),
     'tahun': clean(r[col(sp, 'A9')]), 'tier': tier(r[col(sp, 'F6')]),
     'kesediaan': {'pensijilan': int(r['S_Pensijilan']), 'keupayaan': int(r['S_Keupayaan']),
                   'pengalamanMNC': int(r['S_Pengalaman_MNC']), 'hubunganJSSEZ': int(r['S_Hubungan_JSSEZ'])},
     'skorKesediaan': None if pd.isna(r['Skor_Kesediaan']) else int(r['Skor_Kesediaan']),
     'kelasKesediaan': r['Kelas_Kesediaan'],
     'persetujuan': 'Ya' if (rows['Persetujuan_Direkod'] == 'Ya').any() else 'Tidak direkod'})

mnc = []
for (mid, name), rows in m.groupby(['ID_Syarikat', 'Syarikat'], sort=True):
    def onehot(prefix, mp):
        res = []
        for c in [c for c in m.columns if c.startswith(prefix)]:
            if rows[c].max() == 1:
                lab = c[len(prefix):].strip()
                v = first_key(lab, mp)
                if v and v not in res: res.append(v)
        return res
    rep = rows[rows['Rekod_Wakil_Syarikat'] == 'Ya']
    rep = rep.iloc[0] if len(rep) else rows.iloc[0]
    def txt(p):
        vals = [clean(v) for v in rows[col(m, p)] if clean(v)]
        return ' / '.join(dict.fromkeys(vals)) or None
    def mean(p):
        v = pd.to_numeric(rows[col(m, p)], errors='coerce').mean()
        return None if pd.isna(v) else round(float(v), 1)
    mnc.append({
     'id': mid, 'nama': name, 'asal': clean(rep[col(m, 'A6 ')]),
     'sektor': [SECT[c[4:]] for c in m.columns if c.startswith('A8: ') and rows[c].max() == 1],
     'zon': onehot('A10: ', ZONE), 'status': clean(rep[col(m, 'A13')]), 'pekerja': clean(rep[col(m, 'A14')]),
     'kategori': onehot('B2: ', B2MAP), 'kategoriLain': txt('B3'),
     'sijilWajib': onehot('C1: ', C1MAP), 'sijilLain': txt('C2 '),
     'jenisBahan': MNC_RAW.get(mid, ['industri']),
     'model': {'tier1': mean('F1 '), 'tier23': mean('F2 '), 'jv': mean('F3 '), 'pemindahanTek': mean('F4 '), 'rnd': mean('F5 ')},
     'faktorKeputusan': txt('F6 '), 'syaratWajib': txt('LAMA_H3'), 'responden': int(len(rows))})

json.dump({'kategori': CAT, 'sijil': CERT, 'pembekal': suppliers, 'mnc': mnc,
           'sumber': 'Data_Bersih_Soal_Selidik_JS-SEZ_8Dis2026.xlsx (PKS_Bersih, Syarikat_PKS, MNC_Bersih)'},
          open(out, 'w'), ensure_ascii=False, indent=1)
print(len(suppliers), 'pembekal;', len(mnc), 'MNC')
