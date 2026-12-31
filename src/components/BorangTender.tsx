import type { Profil, Tender } from '@/lib/profil';
import { simpanTender } from '@/app/padanan/profil/tindakan';
import { KATEGORI } from '@/lib/profil';
import { Medan, PilihSenarai, PilihSijil, butangUtama, kelasInput } from './ProfilUI';

// Borang buka / sunting tender. Tender baharu dibuka atas nama MNC yang sedang dilihat; sijil wajib diisi awal
// daripada keperluan dalam profilnya, dan kategori dalam profilnya disenaraikan dahulu.
export default function BorangTender({ t, mnc }: { t?: Tender; mnc?: Profil }) {
  const k = t?.id ?? 'baru';
  const kategori = [...new Set([...(mnc?.kategori ?? []), ...KATEGORI])];
  return (
    <form action={simpanTender.bind(null, t?.id ?? null)} className="grid gap-3 sm:grid-cols-2">
      {mnc && <input type="hidden" name="mnc" value={mnc.id} />}
      <div className="sm:col-span-2">
        <Medan label="Produk / barangan / perkhidmatan diperlukan *" htmlFor={`tajuk-${k}`}>
          <input id={`tajuk-${k}`} name="tajuk" required maxLength={200} defaultValue={t?.tajuk} placeholder="Contoh: Komponen plastik acuan suntikan untuk pemasangan elektronik" className={kelasInput} />
        </Medan>
      </div>
      <div className="sm:col-span-2">
        <Medan label="Spesifikasi dan keperluan lain" htmlFor={`pen-${k}`}>
          <textarea id={`pen-${k}`} name="penerangan" rows={3} defaultValue={t?.penerangan ?? ''} placeholder="Spesifikasi teknikal, bahan, toleransi, keperluan kualiti…" className={kelasInput} />
        </Medan>
      </div>
      <Medan label="Kuantiti / skala" htmlFor={`kua-${k}`}>
        <input id={`kua-${k}`} name="kuantiti" maxLength={200} defaultValue={t?.kuantiti ?? ''} placeholder="Contoh: 50,000 unit sebulan" className={kelasInput} />
      </Medan>
      <Medan label="Lokasi penghantaran" htmlFor={`lok-${k}`}>
        <input id={`lok-${k}`} name="lokasi" maxLength={200} defaultValue={t?.lokasi ?? mnc?.lokasi ?? ''} placeholder="Contoh: Kilang Senai, Johor" className={kelasInput} />
      </Medan>
      <Medan label="Tarikh tutup" htmlFor={`tt-${k}`}>
        <input id={`tt-${k}`} type="date" name="tarikh_tutup" defaultValue={t?.tarikh_tutup ?? ''} className={kelasInput} />
      </Medan>
      <Medan label="Status" htmlFor={`st-${k}`}>
        <select id={`st-${k}`} name="status" defaultValue={t?.status ?? 'Dibuka'} className={kelasInput}>
          <option>Dibuka</option>
          <option>Ditutup</option>
        </select>
      </Medan>
      <div className="sm:col-span-2">
        <PilihSenarai nama="kategori" pilihan={kategori} terpilih={t?.kategori ?? []} label="Kategori bekalan (PKS dalam kategori ini sahaja yang melihat tender)" />
      </div>
      <div className="sm:col-span-2">
        <PilihSijil nama="sijil_wajib" terpilih={t?.sijil_wajib ?? mnc?.keperluan_sijil ?? []} label="Sijil wajib bagi pembekal" />
      </div>
      <div className="sm:col-span-2">
        <button className={butangUtama}>{t ? 'Simpan perubahan' : 'Buka tender'}</button>
      </div>
    </form>
  );
}
