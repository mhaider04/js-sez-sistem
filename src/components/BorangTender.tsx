import type { Profil, Tender } from '@/lib/profil';
import { simpanTender } from '@/app/padanan/profil/tindakan';
import { KATEGORI } from '@/lib/profil';
import { Medan, PilihSenarai, PilihSijil, butangUtama, kelasInput } from './ProfilUI';

// Borang buka / sunting tender. Tender baharu memerlukan pilihan MNC; sijil wajib diisi awal daripada keperluan MNC.
export default function BorangTender({ t, mnc, mncPilih }: { t?: Tender; mnc?: Profil[]; mncPilih?: Profil }) {
  const k = t?.id ?? 'baru';
  return (
    <form action={simpanTender.bind(null, t?.id ?? null)} className="grid gap-3 sm:grid-cols-2">
      {!t && mnc && (
        <div className="sm:col-span-2">
          <Medan label="MNC yang membuka tender *" htmlFor="mnc">
            <select id="mnc" name="mnc" required defaultValue={mncPilih?.id ?? ''} className={kelasInput}>
              <option value="" disabled>Pilih MNC</option>
              {mnc.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}
            </select>
          </Medan>
        </div>
      )}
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
        <input id={`lok-${k}`} name="lokasi" maxLength={200} defaultValue={t?.lokasi ?? mncPilih?.lokasi ?? ''} placeholder="Contoh: Kilang Senai, Johor" className={kelasInput} />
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
        <PilihSenarai nama="kategori" pilihan={KATEGORI} terpilih={t?.kategori ?? []} label="Kategori bekalan (PKS dalam kategori ini sahaja yang melihat tender)" />
      </div>
      <div className="sm:col-span-2">
        <PilihSijil nama="sijil_wajib" terpilih={t?.sijil_wajib ?? mncPilih?.keperluan_sijil ?? []} label="Sijil wajib bagi pembekal" />
      </div>
      <div className="sm:col-span-2">
        <button className={butangUtama}>{t ? 'Simpan perubahan' : 'Buka tender'}</button>
      </div>
    </form>
  );
}
