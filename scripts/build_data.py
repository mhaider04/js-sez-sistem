"""
Tukar Master List (xlsx) kepada JSON statik untuk dashboard.

Guna:
    python3 scripts/build_data.py [laluan_xlsx]

Lalai: ../Master_List_Pemain_Industri_JS-SEZ_Disatukan.xlsx
(kemas kini 15 Dis 2026, 5,426 baris; sumber yang sama dengan Bab 3 draf laporan akhir).

Skop: lima negeri kajian (NEGERI_SKOP). Pahang dan negeri lain tidak dimasukkan (Dr. Haider, 31 Dis 2026).

Fail xlsx TIDAK diubah. Semua pemetaan daerah di bawah ialah terbitan
peraturan (bandar/poskod/zon), dan direkod dalam medan "asasDaerah".
"""
import json
import re
import sys
from datetime import date
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_XLSX = ROOT.parent / "Master_List_Pemain_Industri_JS-SEZ_Disatukan.xlsx"
OUT = ROOT / "public" / "data"

# Lima negeri kajian (Jadual 3.1 draf laporan akhir) -> lingkaran; Johor ikut lajur Lingkaran (L1/L2)
NEGERI_SKOP = {
    "Johor": None, "Melaka": "L3", "Negeri Sembilan": "L3", "Selangor": "L4", "Kuala Lumpur": "L4",
}

SEKTOR_RASMI = [
    "Pembuatan", "Logistik", "Tenaga", "Ekonomi Digital", "Ekonomi Hijau",
    "Jaminan Makanan", "Pelancongan", "Kesihatan", "Pendidikan",
    "Perkhidmatan Perniagaan", "Perkhidmatan Kewangan",
]

# Kumpulan zon dalam data (lajur "Zon JS-SEZ (Johor)") -> kunci ringkas
ZON = {
    "Johor Bahru (pusat bandar dan Waterfront)": "jb",
    "Iskandar Puteri–Tanjung Pelepas–Forest City": "ip",
    "Senai–Skudai": "ss",
    "Pasir Gudang–Tanjung Langsat–Kong Kong": "pg",
    "Kulai–Sedenak": "ks",
    "Pengerang": "pe",
    "Desaru–Penawar": "dp",
}

# Zon L1 yang terletak dalam satu daerah sahaja (sempadan pentadbiran DOSM)
ZON_KE_DAERAH = {
    "jb": "Johor Bahru",
    "ip": "Johor Bahru",
    "pg": "Johor Bahru",
    "ks": "Kulai",
    "pe": "Kota Tinggi",
    "dp": "Kota Tinggi",
}

DAERAH_JOHOR = [
    "Johor Bahru", "Kulai", "Pontian", "Kota Tinggi", "Kluang",
    "Batu Pahat", "Muar", "Tangkak", "Segamat", "Mersing",
]


def bersih(v):
    if v is None or (isinstance(v, float) and pd.isna(v)):
        return None
    s = str(v).strip()
    return s or None


def daerah_johor(row, zon_key):
    """Pulangkan (daerah, asas) bagi rekod Johor."""
    zon = bersih(row["Zon JS-SEZ (Johor)"]) or ""
    bandar = (bersih(row["Bandar / Daerah"]) or "").lower()
    poskod = bersih(row["Poskod"]) or ""

    if zon.startswith("Luar zon utama:"):
        d = zon.split(":", 1)[1].strip()
        if d.startswith("Tangkak"):
            d = "Tangkak"
        return d, "zon luar zon utama"
    if zon_key in ZON_KE_DAERAH:
        return ZON_KE_DAERAH[zon_key], "zon L1 (satu daerah)"
    if zon_key == "ss":
        # Senai/Kulai -> daerah Kulai; Skudai/Pulai -> daerah Johor Bahru
        if "senai" in bandar or "kulai" in bandar:
            return "Kulai", "bandar"
        if "skudai" in bandar or "pulai" in bandar or "johor bahru" in bandar:
            return "Johor Bahru", "bandar"
        if poskod.startswith("814"):
            return "Kulai", "poskod"
        if poskod.startswith("813") or poskod.startswith("811"):
            return "Johor Bahru", "poskod"
        return None, "tidak dapat ditentukan"
    return None, "zon belum ditentukan"


def main():
    xlsx = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_XLSX
    df = pd.read_excel(xlsx, sheet_name="Master", dtype=str)
    jumlah_baris = len(df)

    my = df[df["Negara"] == "Malaysia"]
    skop = my[my["Negeri"].isin(NEGERI_SKOP)]
    dikecuali = my[~my.index.isin(skop.index)]

    syarikat = []
    for _, r in skop.iterrows():
        negeri = bersih(r["Negeri"])
        zon_label = bersih(r["Zon JS-SEZ (Johor)"])
        zon_key = ZON.get(zon_label) if zon_label else None
        daerah, asas = (None, None)
        if negeri == "Johor":
            daerah, asas = daerah_johor(r, zon_key)
        sektor = bersih(r["Sektor JS-SEZ"]) or "Belum dipetakan"
        sumber = [s for s, c in [
            ("MATRADE", "Dalam MATRADE"), ("Direktori v3", "Dalam Direktori v3"),
            ("MIDA", "Dalam MIDA"), ("PMKS Johor", "Dalam PMKS Johor"),
            ("JETCO/Jetro", "Dalam JETCO/Jetro"),
        ] if bersih(r[c]) == "Ya"]
        syarikat.append({
            "id": bersih(r["ID Master"]),
            "n": bersih(r["Nama Syarikat"]),
            "ng": negeri,
            "b": bersih(r["Bandar / Daerah"]),
            "d": daerah,
            "z": zon_key,
            "l": NEGERI_SKOP[negeri] or bersih(r["Lingkaran"]),
            "s": sektor,
            "k": bersih(r["Kumpulan Industri"]) or "Belum dipetakan",
            "iso": bersih(r["ISO 9001"]) == "Ya",
            "eks": bersih(r["Kesediaan Eksport"]) == "Ya",
            "src": sumber,
            "pk": {"Ya": "pks", "Tidak": "besar"}.get(bersih(r["Status SME"]), "belum"),
        })

    # Semakan kewarasan
    assert len(syarikat) == len(skop)

    # Pembetulan atas permintaan pasukan kajian (data-src/pembetulan.json); medan bermula "_" ialah nota.
    pembetulan = json.loads((ROOT / "data-src" / "pembetulan.json").read_text(encoding="utf-8"))["syarikat"]
    for s in syarikat:
        for k, v in pembetulan.get(s["id"], {}).items():
            if not k.startswith("_"):
                s[k] = v
    for s in syarikat:
        if s["d"] is not None:
            assert s["d"] in DAERAH_JOHOR, s

    meta = {
        "dijana": date.today().isoformat(),
        "failSumber": xlsx.name,
        "jumlahBarisMaster": jumlah_baris,
        "luarNegara": int((df["Negara"] != "Malaysia").sum()),
        "dikecualikan": {str(k): int(v) for k, v in dikecuali["Negeri"].fillna("Negeri tidak dinyatakan").value_counts().items()},
        "jumlahSkop": len(syarikat),
        "sektorRasmi": SEKTOR_RASMI,
        "daerahJohor": DAERAH_JOHOR,
        "zon": [{"key": v, "label": k} for k, v in ZON.items()],
    }

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "syarikat.json").write_text(json.dumps(syarikat, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (OUT / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

    johor = [s for s in syarikat if s["ng"] == "Johor"]
    print(f"Skop: {len(syarikat)} syarikat; Johor {len(johor)} ({len(johor)/len(syarikat):.1%})")
    print("Daerah Johor:", pd.Series([s["d"] or "(tiada)" for s in johor]).value_counts().to_dict())


if __name__ == "__main__":
    main()
