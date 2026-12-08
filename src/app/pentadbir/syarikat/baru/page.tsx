import Link from 'next/link';
import { perlu } from '@/lib/akses';
import { tambahSyarikat } from '@/app/tindakan';
import { NEGERI } from '@/lib/rujukan';
import { cls } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function SyarikatBaru() {
  await perlu('pentadbir');
  return (
    <main className={`${cls.halaman} max-w-2xl`}>
      <Link href="/pentadbir/" className={`${cls.pautan} text-[13px]`}>‹ Kembali ke senarai syarikat</Link>
      <h1 className={`${cls.h1} mt-2`}>Tambah syarikat baharu</h1>
      <p className={cls.bantuan}>Selepas disimpan, lengkapkan profil dan cipta akaun untuk syarikat ini.</p>
      <form action={tambahSyarikat} className={`${cls.kad} mt-4 space-y-4`}>
        <div><label className={cls.label} htmlFor="nama">Nama syarikat</label><input id="nama" name="nama" required className={`${cls.input} mt-1`} /></div>
        <fieldset>
          <legend className={cls.label}>Jenis</legend>
          <div className="mt-1 flex gap-5 text-[14px]">
            <label className="flex items-center gap-1.5"><input type="radio" name="jenis" value="pembekal" defaultChecked className="accent-[#0e2a47]" />Pembekal tempatan</label>
            <label className="flex items-center gap-1.5"><input type="radio" name="jenis" value="mnc" className="accent-[#0e2a47]" />MNC / pelabur</label>
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className={cls.label} htmlFor="negeri">Negeri</label><select id="negeri" name="negeri" className={`${cls.input} mt-1`}><option value="">Tidak dinyatakan</option>{NEGERI.map((n) => <option key={n}>{n}</option>)}</select></div>
          <div><label className={cls.label} htmlFor="bandar">Bandar</label><input id="bandar" name="bandar" className={`${cls.input} mt-1`} /></div>
          <div><label className={cls.label} htmlFor="sektor">Sektor</label><input id="sektor" name="sektor" className={`${cls.input} mt-1`} /></div>
        </div>
        <button className={cls.utama}>Simpan dan teruskan</button>
      </form>
    </main>
  );
}
