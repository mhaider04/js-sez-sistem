import Link from 'next/link';
import { notFound } from 'next/navigation';
import { perlu } from '@/lib/akses';
import { q } from '@/lib/db';
import { togolKeperluan, togolMinat } from '@/app/tindakan';
import { SELECT_KEPERLUAN, pembekalBolehPadan, senaraiPadanan, type BarisKeperluan, type PembekalPenuh } from '@/lib/keperluan';
import { KATEGORI, SIJIL, label, padankan } from '@/lib/rujukan';
import { Notis, Pil, TAHAP, cls, nadaKelas, nadaStatus, tarikhMs } from '@/components/ui';

export const dynamic = 'force-dynamic';

export default async function KeperluanButiran({ params }: { params: Promise<{ id: string }> }) {
  const sesi = await perlu();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [k] = await q<BarisKeperluan>(`${SELECT_KEPERLUAN} WHERE k.id = $1`, [id]);
  if (!k) notFound();
  const pemilik = sesi.p === 'mnc' && sesi.s === k.syarikat_id;
  const pentadbir = sesi.p === 'pentadbir';
  if (k.status === 'Ditutup' && !pentadbir && !pemilik) notFound();

  let saya: PembekalPenuh | null = null, minatSaya = false;
  if (sesi.p === 'syarikat' && sesi.s) {
    [saya] = await q<PembekalPenuh>(`SELECT id, nama, negeri, kategori, jenis_bahan, sijil, kapasiti, skor_kesediaan, tahap_pengesahan, saiz, kelas_kesediaan, papar_kepada_mnc, produk FROM syarikat WHERE id = $1`, [sesi.s]);
    minatSaya = (await q('SELECT 1 FROM minat WHERE keperluan_id = $1 AND syarikat_id = $2', [id, sesi.s])).length > 0;
  }
  const r = saya ? padankan(saya, k) : null;
  const padanan = pentadbir || pemilik ? senaraiPadanan(k, await pembekalBolehPadan(!pentadbir)) : [];
  const minat = pentadbir || pemilik ? await q<{ syarikat_id: string; nama: string; nota: string | null; dicipta: string; papar: boolean }>(
    `SELECT m.syarikat_id, s.nama, m.nota, m.dicipta, s.papar_kepada_mnc AS papar FROM minat m JOIN syarikat s ON s.id = m.syarikat_id WHERE m.keperluan_id = $1 ORDER BY m.dicipta DESC`, [id]) : [];
  const minatSet = new Set(minat.map((m) => m.syarikat_id));

  return (
    <main className={cls.halaman}>
      <Link href="/keperluan/" className={`${cls.pautan} text-[13px]`}>‹ Kembali ke Keperluan MNC</Link>
      <div className="mt-3 grid gap-5 lg:grid-cols-[380px_1fr]">
        <section className={`${cls.kad} self-start`}>
          <div className="flex flex-wrap gap-1"><Pil nada={k.status === 'Dibuka' ? 'ok' : 'bahaya'}>{k.status}</Pil>{k.sumber === 'Soal selidik' && <Pil>Soal selidik</Pil>}</div>
          <h1 className="mt-2 text-[19px] font-semibold text-navy">{k.tajuk}</h1>
          <p className="text-[13px] text-ink-2">{k.mnc}</p>
          <dl className="mt-4 grid grid-cols-[120px_1fr] gap-x-3 gap-y-2 text-[13px]">
            <dt className="text-ink-2">Kategori</dt><dd>{k.kategori.map((x) => <Pil key={x} nada="jenama">{label(KATEGORI, x)}</Pil>)}</dd>
            {k.jenis_bahan.length > 0 && <><dt className="text-ink-2">Jenis bahan</dt><dd>{k.jenis_bahan.join(', ')}</dd></>}
            <dt className="text-ink-2">Sijil wajib</dt><dd>{k.sijil_wajib.length ? k.sijil_wajib.map((x) => <Pil key={x}>{label(SIJIL, x)}</Pil>) : 'Tiada dinyatakan'}</dd>
            <dt className="text-ink-2">Kuantiti</dt><dd>{k.kuantiti ?? '–'}</dd>
            <dt className="text-ink-2">Tarikh tutup</dt><dd>{tarikhMs(k.tarikh_tutup)}</dd>
            <dt className="text-ink-2">Diterbitkan</dt><dd>{tarikhMs(k.dicipta)}</dd>
          </dl>
          {k.keterangan && <p className="mt-4 text-[13px] whitespace-pre-line">{k.keterangan}</p>}
          {(pentadbir || pemilik) && (
            <form action={togolKeperluan} className="mt-5"><input type="hidden" name="id" value={k.id} />
              <button className={cls.butang}>{k.status === 'Dibuka' ? 'Tutup keperluan' : 'Buka semula keperluan'}</button></form>
          )}
        </section>

        <div className="space-y-4">
          {sesi.p === 'syarikat' && (
            <section className={cls.kad}>
              <h2 className={cls.h2}>Padanan dengan profil anda</h2>
              {!saya || saya.kategori.length === 0 ? (
                <div className="mt-2"><Notis nada="amaran">Lengkapkan kategori bekalan dalam <Link className={cls.pautan} href="/profil/">profil anda</Link> untuk melihat padanan.</Notis></div>
              ) : r ? (
                <div className="mt-2 space-y-2 text-[13px]">
                  <div className="flex items-center gap-2"><span className="text-[24px] font-bold text-navy">{r.skor}</span><Pil nada={nadaStatus(r.status)}>{r.status}</Pil></div>
                  <div>Kategori sepadan: {r.kategori.map((x) => <Pil key={x} nada="jenama">{label(KATEGORI, x)}</Pil>)}</div>
                  {r.dipegang.length > 0 && <div>Sijil dipegang: {r.dipegang.map((x) => <Pil key={x} nada="ok">{label(SIJIL, x)}</Pil>)}</div>}
                  {r.jurang.length > 0 && <div>Sijil yang perlu diperoleh: {r.jurang.map((x) => <Pil key={x} nada="bahaya">{label(SIJIL, x)}</Pil>)}</div>}
                  {r.perluSemak.length > 0 && <div>Akan disemak oleh MNC: {r.perluSemak.map((x) => <Pil key={x} nada="info">{label(SIJIL, x)}</Pil>)}</div>}
                </div>
              ) : <p className="mt-2 text-[13px] text-ink-2">Kategori bekalan anda tidak sepadan dengan keperluan ini.</p>}
              {saya && k.status === 'Dibuka' && (
                <form action={togolMinat} className="mt-4 space-y-2"><input type="hidden" name="id" value={k.id} />
                  {!minatSaya && <textarea name="nota" rows={2} maxLength={500} placeholder="Nota ringkas kepada MNC dan BPENJ (pilihan)" className={cls.input} />}
                  <button className={minatSaya ? cls.butang : cls.utama}>{minatSaya ? 'Tarik balik minat' : 'Nyatakan minat'}</button>
                  {!saya.papar_kepada_mnc && <p className={cls.bantuan}>Profil anda belum dibenarkan untuk dipaparkan kepada MNC. MNC hanya akan nampak nama syarikat anda dalam senarai minat. Ubah tetapan ini di <Link className={cls.pautan} href="/profil/">profil</Link>.</p>}
                </form>
              )}
            </section>
          )}

          {(pentadbir || pemilik) && <>
            <section className={cls.kad}>
              <h2 className={cls.h2}>Pembekal yang menyatakan minat ({minat.length})</h2>
              {minat.length ? (
                <ul className="mt-2 divide-y divide-line text-[13px]">{minat.map((m) => (
                  <li key={m.syarikat_id} className="py-2"><b>{m.nama}</b> <span className="text-ink-2">· {tarikhMs(m.dicipta)}</span>{m.nota && <div className="text-ink-2">{m.nota}</div>}</li>
                ))}</ul>
              ) : <p className="mt-2 text-[13px] text-ink-2">Belum ada.</p>}
              {pemilik && <p className={`${cls.bantuan} mt-2`}>Untuk berhubung dengan pembekal, hubungi pentadbir BPENJ. Maklumat hubungan pembekal tidak dipaparkan secara terus (FR-15).</p>}
            </section>
            <section className={cls.kad}>
              <h2 className={cls.h2}>Pembekal yang sepadan ({padanan.length})</h2>
              <p className={cls.bantuan}>Disusun mengikut skor padanan (pemberat lalai).{pemilik ? ' Hanya pembekal yang bersetuju profil dipaparkan kepada MNC.' : ''}</p>
              <div className="mt-3 space-y-2">
                {padanan.map(({ s, r }) => (
                  <div key={s.id} className="rounded-lg border border-line p-3 text-[13px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[17px] font-bold text-navy">{r.skor}</span><Pil nada={nadaStatus(r.status)}>{r.status}</Pil>
                      {pentadbir ? <Link className={`${cls.pautan} font-medium`} href={`/pentadbir/syarikat/${encodeURIComponent(s.id)}/`}>{s.nama}</Link> : <b>{s.nama}</b>}
                      {s.saiz && <Pil>{s.saiz}</Pil>}<Pil>{s.negeri ?? 'negeri ?'}</Pil>
                      {s.kelas_kesediaan && <Pil nada={nadaKelas(s.kelas_kesediaan)}>{s.kelas_kesediaan}</Pil>}
                      {s.tahap_pengesahan > 0 && <Pil nada="info">{TAHAP[s.tahap_pengesahan]}</Pil>}
                      {minatSet.has(s.id) && <Pil nada="ok">berminat</Pil>}
                      {pentadbir && !s.papar_kepada_mnc && <Pil nada="bahaya" tajuk="Tidak dipaparkan kepada MNC">tiada persetujuan</Pil>}
                    </div>
                    {s.produk && <div className="mt-1 text-ink-2">{s.produk.slice(0, 200)}{s.produk.length > 200 ? '…' : ''}</div>}
                    <div className="mt-1">{r.dipegang.map((x) => <Pil key={x} nada="ok">{label(SIJIL, x)}</Pil>)}{r.jurang.map((x) => <Pil key={x} nada="bahaya" tajuk="Jurang">{label(SIJIL, x)}</Pil>)}</div>
                  </div>
                ))}
                {!padanan.length && <p className="text-[13px] text-ink-2">Tiada pembekal sepadan buat masa ini.</p>}
              </div>
            </section>
          </>}
        </div>
      </div>
    </main>
  );
}
