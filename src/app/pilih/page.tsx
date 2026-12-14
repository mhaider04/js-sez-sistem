import type { Metadata } from 'next';
import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import { pastikanBenih } from '@/lib/benih';
import { pilihPeranan } from '@/app/tindakan';
import { Ikon, KepalaHalaman, Notis, cls } from '@/components/ui';

export const metadata: Metadata = { title: 'Pilih paparan · Portal Rantaian Johor' };
export const dynamic = 'force-dynamic';

export default async function Pilih({ searchParams }: { searchParams: Promise<{ ralat?: string }> }) {
  const sesi = await perlu();
  await pastikanBenih();
  const { ralat } = await searchParams;
  const [mnc, pks] = await Promise.all([
    q<{ id: string; nama: string }>(`SELECT id, nama FROM syarikat WHERE jenis = 'mnc' AND status = 'aktif' ORDER BY nama`),
    q<{ id: string; nama: string; sumber: string }>(`SELECT id, nama, sumber FROM syarikat WHERE jenis = 'pembekal' AND sumber <> 'Master List' AND status = 'aktif' ORDER BY nama`),
  ]);
  const Kad = ({ ikon, tajuk, teks, children }: { ikon: string; tajuk: string; teks: string; children: React.ReactNode }) => (
    <section className={`${cls.kad} flex flex-col`}>
      <span className="grid size-11 place-items-center rounded-xl bg-[#eaf2fe] text-biru"><Ikon n={ikon} /></span>
      <h2 className="mt-3 text-[18px] font-bold tracking-tight text-navy">{tajuk}</h2>
      <p className={`${cls.bantuan} mt-1 flex-1`}>{teks}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
  return (
    <>
      <KepalaHalaman kecil="Versi demonstrasi" tajuk="Pilih paparan"
        keterangan="Log masuk Google belum diaktifkan dalam versi demonstrasi. Pilih peranan untuk melihat portal dari sudut MNC, PKS atau pentadbir. Anda boleh menukar peranan pada bila-bila masa." />
      <main className={cls.halaman}>
        {ralat && <div className="mb-4"><Notis nada="bahaya">Sila pilih syarikat daripada senarai.</Notis></div>}
        {sesi.p !== 'pelawat' && <div className="mb-4"><Notis>Paparan semasa: <b>{sesi.u}</b>.</Notis></div>}
        <div className="grid gap-4 md:grid-cols-3">
          <Kad ikon="globe" tajuk="MNC" teks={`Terbitkan posting keperluan dan lihat senarai calon PKS beserta sebab padanan. ${mnc.length} MNC daripada soal selidik kajian.`}>
            <form action={pilihPeranan} className="space-y-2">
              <input type="hidden" name="peranan" value="mnc" />
              <select name="syarikatId" required defaultValue="" aria-label="Pilih MNC" className={cls.input}><option value="" disabled>Pilih MNC…</option>{mnc.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}</select>
              <button className={`${cls.utama} w-full`}>Masuk sebagai MNC</button>
            </form>
          </Kad>
          <Kad ikon="kilang" tajuk="PKS" teks={`Isi profil keupayaan, muat naik sijil dan lihat posting MNC yang sepadan atau hampir sepadan. ${pks.length} PKS dalam platform.`}>
            <form action={pilihPeranan} className="space-y-2">
              <input type="hidden" name="peranan" value="syarikat" />
              <select name="syarikatId" required defaultValue="" aria-label="Pilih PKS" className={cls.input}><option value="" disabled>Pilih PKS…</option>{pks.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}</select>
              <button className={`${cls.utama} w-full`}>Masuk sebagai PKS</button>
            </form>
          </Kad>
          <Kad ikon="perisai" tajuk="Pentadbir (UTM)" teks="Sahkan sijil PKS, urus saluran minat hingga kontrak direkodkan, dan kemas kini rekod syarikat.">
            <form action={pilihPeranan}><input type="hidden" name="peranan" value="pentadbir" /><button className={`${cls.utama} w-full`}>Masuk sebagai pentadbir</button></form>
          </Kad>
        </div>
        <p className={`${cls.bantuan} mt-5`}>Nama MNC dan PKS adalah daripada soal selidik kajian JS-SEZ. Tiada maklumat peribadi responden disimpan. <a href="/api/keluar/" className={cls.pautan}>Keluar daripada portal</a></p>
      </main>
    </>
  );
}
