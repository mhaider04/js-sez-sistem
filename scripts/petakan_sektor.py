"""
Petakan rekod "Belum dipetakan" (lajur Sektor JS-SEZ kosong dalam Master List) ke sektor JS-SEZ.

Guna:
    python3 scripts/petakan_sektor.py

Atas permintaan Dr. Haider (14 Dis 2026) supaya dashboard lengkap. Fail xlsx TIDAK diubah.
Keputusan ditulis ke data-src/pembetulan.json (bahagian "syarikat", medan "s" dan "si": true)
supaya build_data.py mengekalkannya apabila data dibina semula, dan terus dikenakan pada
public/data/syarikat.json.

Peraturan (INFERENS, bukan data sumber):
1. Ikut Kumpulan Industri rekod, menggunakan sektor yang paling kerap diberi kepada kumpulan
   yang sama dalam Master List (contoh Makanan & Minuman -> Jaminan Makanan, 716/716 rekod).
2. Pengecualian ikut nama syarikat bagi kes yang jelas (senarai NAMA di bawah).
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
F_DATA = ROOT / "public" / "data" / "syarikat.json"
F_BETUL = ROOT / "data-src" / "pembetulan.json"

KUMPULAN = {
    "Pembuatan Am / Lain-lain": "Pembuatan",
    "Jentera & Peralatan": "Pembuatan",
    "Elektrik & Elektronik": "Pembuatan",
    "Makanan & Minuman": "Jaminan Makanan",
    "Pembinaan & Kejuruteraan": "Perkhidmatan Perniagaan",
    "Hartanah": "Perkhidmatan Perniagaan",
    "Perdagangan & Pengedaran": "Perkhidmatan Perniagaan",
    "Belum dipetakan": "Perkhidmatan Perniagaan",
}

# Pengecualian: (sektor, sebab)
NAMA = {
    "JSM-01552": ("Tenaga", "terminal LNG"),
    "JSM-04009": ("Perkhidmatan Kewangan", "firma nasihat dan amanah"),
    "JSM-04827": ("Pelancongan", "taman tarikan pelancong"),
    "JSM-00038": ("Logistik", "perkhidmatan marin"),
    "JSM-01610": ("Logistik", "perkhidmatan keselamatan pelabuhan dan marin"),
    "JSM-04824": ("Kesihatan", "farmaseutikal"),
    "JSM-03029": ("Pembuatan", "pembuatan rokok, bukan makanan"),
    "JSM-03224": ("Pembuatan", "pembuatan rokok, bukan makanan"),
    "JSM-03099": ("Pembuatan", "pembuatan tin dan pembungkusan logam"),
}


def main():
    data = json.loads(F_DATA.read_text(encoding="utf-8"))
    betul = json.loads(F_BETUL.read_text(encoding="utf-8"))
    sb = betul["syarikat"]
    sebelum = sum(1 for s in data if s["s"] == "Belum dipetakan")
    dipeta = {}
    for s in data:
        if s["s"] != "Belum dipetakan":
            continue
        if s["id"] in NAMA:
            sektor, asas = NAMA[s["id"]][0], f"nama syarikat ({NAMA[s['id']][1]})"
        else:
            sektor, asas = KUMPULAN[s["k"]], f"kumpulan industri '{s['k']}'"
        e = sb.setdefault(s["id"], {"_nama": s["n"]})
        e["_sebab_sektor"] = f"Sektor kosong dalam Master List; dipetakan ikut {asas} (14 Dis 2026, INFERENS)"
        e["s"], e["si"] = sektor, True
        s["s"], s["si"] = sektor, True
        dipeta[sektor] = dipeta.get(sektor, 0) + 1
    F_BETUL.write_text(json.dumps(betul, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    F_DATA.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    selepas = sum(1 for s in data if s["s"] == "Belum dipetakan")
    print(f"Belum dipetakan: {sebelum} -> {selepas}")
    print("Dipetakan ke:", dict(sorted(dipeta.items(), key=lambda x: -x[1])))


if __name__ == "__main__":
    main()
