import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { adaStoran } from '@/lib/storan';
import {
  JENIS_SIJIL, NEGERI, SEKTOR, hariIni, satuProfil, semakSijil, semuaTender, sijilAktif, sijilProfil, tarikhBM, tenderProfil, statusTender,
  type Tender,
} from '@/lib/profil';
import { Kad, Kosong, Medan, Pil, PilihSijil, butangBahaya, butangKedua, butangUtama, kelasInput } from '@/components/ProfilUI';
import { buangSijil, kemasProfil, padamProfil, padamTender, simpanTender, tambahSijil, togolTender } from '../tindakan';

export const dynamic = 'force-dynamic';

type Param = { params: Promise<{ id: string }>; searchParams: Promise<{ simpan?: string; baru?: string; ralat?: string }> };

export async function generateMetadata({ params }: Param): Promise<Metadata> {
  const id = Number((await params).id);
  const p = Number.isInteger(id) ? await satuProfil(id) : undefined;
  return { title: `${p?.nama ?? 'Profil'} · Sistem Rantaian Bekalan JS-SEZ` };
}

const RALAT: Record<string, string> = {
  nama: 'Sila isi nama syarikat.',
  sijil: 'Sila pilih atau tulis jenis sijil.',
  saiz: 'Fail terlalu besar (had 4 MB).',
  format: 'Format fail mesti PDF, PNG, JPG atau WEBP.',
  tajuk: 'Sila isi produk atau barangan yang diperlukan.',
};

function BorangTender({ id, t }: { id: number; t?: Tender }) {
  return (
    <form action={simpanTender.bind(null, id, t?.id ?? null)} className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Medan label="Produk / barangan / perkhidmatan diperlukan *" htmlFor={`tajuk-${t?.id ?? 'baru'}`}>
          <input id={`tajuk-${t?.id ?? 'baru'}`} name="tajuk" required maxLength={200} defaultValue={t?.tajuk} placeholder="Contoh: Komponen plastik acuan suntikan untuk pemasangan elektronik" className={kelasInput} />
        </Medan>
      </div>
      <div className="sm:col-span-2">
        <Medan label="Spesifikasi dan keperluan lain">
          <textarea name="penerangan" rows={3} defaultValue={t?.penerangan ?? ''} placeholder="Spesifikasi teknikal, bahan, toleransi, keperluan kualiti…" className={kelasInput} />
        </Medan>
      </div>
      <Medan label="Kuantiti / skala">
        <input name="kuantiti" maxLength={200} defaultValue={t?.kuantiti ?? ''} placeholder="Contoh: 50,000 unit sebulan" className={kelasInput} />
      </Medan>
      <Medan label="Lokasi penghantaran">
        <input name="lokasi" maxLength={200} defaultValue={t?.lokasi ?? ''} placeholder="Contoh: Kilang Senai, Johor" className={kelasInput} />
      </Medan>
      <Medan label="Tarikh tutup">
        <input type="date" name="tarikh_tutup" defaultValue={t?.tarikh_tutup ?? ''} className={kelasInput} />
      </Medan>
      <Medan label="Status">
        <select name="status" defaultValue={t?.status ?? 'Dibuka'} className={kelasInput}>
          <option>Dibuka</option>
          <option>Ditutup</option>
        </select>
      </Medan>
      <div className="sm:col-span-2">
        <PilihSijil nama="sijil_wajib" terpilih={t?.sijil_wajib ?? []} label="Sijil wajib bagi pembekal" />
      </div>
      <div className="sm:col-span-2">
        <button className={butangUtama}>{t ? 'Simpan perubahan' : 'Buka tender'}</button>
      </div>
    </form>
  );
}

export default async function HalamanProfil({ params, searchParams }: Param) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const p = await satuProfil(id);
  if (!p) notFound();
  const { simpan, baru, ralat } = await searchParams;
  const pks = p.jenis === 'pks';
  const [sijil, tender, semua] = await Promise.all([sijilProfil(id), tenderProfil(id), pks ? semuaTender() : Promise.resolve([])]);

  const terbuka = semua.filter((t) => statusTender(t).teks === 'Dibuka');
  const padan = terbuka.map((t) => ({ t, s: semakSijil(t.sijil_wajib, sijil) }));
  const lengkap = padan.filter((x) => x.s.lengkap);
  const hampir = padan.filter((x) => !x.s.lengkap && x.s.dipenuhi.length > 0);

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <Link href="/profil/" className="text-[13px] text-[#257de0] hover:underline">← Semua profil</Link>
      <header className="mt-2 mb-5 flex flex-wrap items-center gap-3">
        <h1 className="text-[24px] font-bold text-navy">{p.nama}</h1>
        <Pil nada={pks ? 'ok' : 'info'}>{pks ? 'PKS' : 'MNC'}</Pil>
        <span className="text-[12.5px] text-ink-2">Dikemas kini {tarikhBM(p.dikemaskini)}</span>
      </header>

      {baru && <p className="mb-4 rounded-lg bg-[#e8eefa] px-4 py-2.5 text-[13.5px] text-[#3d5a99]">Profil didaftarkan. Lengkapkan maklumat di bawah{pks ? ' dan tambah sijil.' : ' dan buka tender pertama.'}</p>}
      {simpan && <p className="mb-4 rounded-lg bg-[#e5f4ec] px-4 py-2.5 text-[13.5px] text-[#1f7a4d]">Profil disimpan.</p>}
      {ralat && RALAT[ralat] && <p role="alert" className="mb-4 rounded-lg bg-[#fbe9e6] px-4 py-2.5 text-[13.5px] text-[#a33a2b]">{RALAT[ralat]}</p>}

      <div className="grid gap-5">
        <Kad tajuk="Maklumat syarikat">
          <form action={kemasProfil.bind(null, id)} className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Medan label="Nama syarikat *" htmlFor="nama">
                <input id="nama" name="nama" required maxLength={160} defaultValue={p.nama} className={kelasInput} />
              </Medan>
            </div>
            <Medan label="Sektor JS-SEZ" htmlFor="sektor">
              <select id="sektor" name="sektor" defaultValue={p.sektor ?? ''} className={kelasInput}>
                <option value="">Pilih sektor</option>
                {SEKTOR.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Medan>
            <Medan label="Negeri" htmlFor="negeri">
              <select id="negeri" name="negeri" defaultValue={p.negeri ?? ''} className={kelasInput}>
                <option value="">Pilih negeri</option>
                {NEGERI.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Medan>
            <div className="sm:col-span-2">
              <Medan label="Lokasi (bandar / daerah / kawasan perindustrian)" htmlFor="lokasi">
                <input id="lokasi" name="lokasi" maxLength={160} defaultValue={p.lokasi ?? ''} placeholder="Contoh: Pasir Gudang, Johor Bahru" className={kelasInput} />
              </Medan>
            </div>
            <div className="sm:col-span-2">
              <Medan label="Perihal syarikat" htmlFor="perihal">
                <textarea id="perihal" name="perihal" rows={3} defaultValue={p.perihal ?? ''} className={kelasInput} />
              </Medan>
            </div>
            <div className="sm:col-span-2">
              <Medan label={pks ? 'Produk, perkhidmatan dan keupayaan (proses, mesin)' : 'Produk / aktiviti utama'} htmlFor="produk">
                <textarea id="produk" name="produk" rows={3} defaultValue={p.produk ?? ''} placeholder={pks ? 'Contoh: pemesinan CNC, acuan suntikan plastik, pemasangan PCB' : ''} className={kelasInput} />
              </Medan>
            </div>
            {pks ? (
              <>
                <Medan label="Kapasiti pengeluaran" htmlFor="kapasiti">
                  <input id="kapasiti" name="kapasiti" maxLength={500} defaultValue={p.kapasiti ?? ''} placeholder="Contoh: 20,000 unit sebulan; 45 pekerja" className={kelasInput} />
                </Medan>
                <Medan label="Eksport" htmlFor="eksport">
                  <select id="eksport" name="eksport" defaultValue={p.eksport ? 'ya' : 'tidak'} className={kelasInput}>
                    <option value="tidak">Belum mengeksport</option>
                    <option value="ya">Sudah mengeksport</option>
                  </select>
                </Medan>
              </>
            ) : (
              <>
                <div className="sm:col-span-2">
                  <PilihSijil nama="keperluan_sijil" terpilih={p.keperluan_sijil} label="Sijil yang biasanya diwajibkan kepada pembekal" />
                </div>
                <div className="sm:col-span-2">
                  <Medan label="Keperluan umum pembekal" htmlFor="keperluan_lain">
                    <textarea id="keperluan_lain" name="keperluan_lain" rows={3} defaultValue={p.keperluan_lain ?? ''} placeholder="Contoh: pembekal di Johor (L1/L2), pengalaman membekal MNC, keupayaan eksport, audit vendor" className={kelasInput} />
                  </Medan>
                </div>
              </>
            )}
            <div className="sm:col-span-2">
              <button className={butangUtama}>Simpan profil</button>
            </div>
          </form>
        </Kad>

        {pks && (
          <Kad tajuk={`Sijil (${sijil.length})`} id="sijil">
            {sijil.length === 0 ? (
              <Kosong>Belum ada sijil. Tambah sijil yang dimiliki di bawah.</Kosong>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-[13.5px]">
                  <thead>
                    <tr className="border-b border-line text-left text-[12px] text-ink-2">
                      <th className="py-2 pr-3 font-semibold">Sijil</th>
                      <th className="py-2 pr-3 font-semibold">No. sijil</th>
                      <th className="py-2 pr-3 font-semibold">Badan pensijilan</th>
                      <th className="py-2 pr-3 font-semibold">Tarikh luput</th>
                      <th className="py-2 pr-3 font-semibold">Fail</th>
                      <th className="py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {sijil.map((s) => (
                      <tr key={s.id} className="border-b border-line last:border-0">
                        <td className="py-2.5 pr-3 font-semibold">{s.jenis}</td>
                        <td className="py-2.5 pr-3">{s.no_sijil ?? '–'}</td>
                        <td className="py-2.5 pr-3">{s.badan ?? '–'}</td>
                        <td className="py-2.5 pr-3">
                          {tarikhBM(s.tarikh_luput)} {!sijilAktif(s) && <Pil nada="bahaya">Luput</Pil>}
                        </td>
                        <td className="py-2.5 pr-3">
                          {s.fail_path ? <a href={`/api/fail-sijil/${s.id}/`} target="_blank" className="text-[#257de0] hover:underline">Lihat</a> : '–'}
                        </td>
                        <td className="py-2.5 text-right">
                          <form action={buangSijil.bind(null, id, s.id)}>
                            <button className={butangBahaya}>Buang</button>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <h3 className="mt-5 mb-3 text-[14px] font-semibold text-navy">Tambah sijil</h3>
            <form action={tambahSijil.bind(null, id)} className="grid gap-3 sm:grid-cols-3">
              <Medan label="Jenis sijil *" htmlFor="jenis">
                <select id="jenis" name="jenis" required className={kelasInput}>
                  {JENIS_SIJIL.map((s) => <option key={s}>{s}</option>)}
                  <option>Lain-lain</option>
                </select>
              </Medan>
              <Medan label="Jika lain-lain, nyatakan" htmlFor="jenis_lain">
                <input id="jenis_lain" name="jenis_lain" maxLength={80} className={kelasInput} />
              </Medan>
              <Medan label="No. sijil" htmlFor="no_sijil">
                <input id="no_sijil" name="no_sijil" maxLength={80} className={kelasInput} />
              </Medan>
              <Medan label="Badan pensijilan" htmlFor="badan">
                <input id="badan" name="badan" maxLength={120} placeholder="Contoh: SIRIM QAS" className={kelasInput} />
              </Medan>
              <Medan label="Tarikh luput" htmlFor="tarikh_luput">
                <input id="tarikh_luput" type="date" name="tarikh_luput" className={kelasInput} />
              </Medan>
              <Medan label="Salinan sijil (PDF/imej, maks. 4 MB)" htmlFor="fail" nota={adaStoran() ? undefined : 'Storan fail belum disediakan; sijil disimpan tanpa fail.'}>
                <input id="fail" type="file" name="fail" accept="application/pdf,image/png,image/jpeg,image/webp" disabled={!adaStoran()} className="block w-full text-[13px] file:mr-2 file:rounded-md file:border-0 file:bg-[#eef1f5] file:px-3 file:py-1.5" />
              </Medan>
              <div className="sm:col-span-3">
                <button className={butangUtama}>Tambah sijil</button>
              </div>
            </form>
          </Kad>
        )}

        {pks && (
          <Kad tajuk="Tender MNC yang sepadan dengan sijil anda">
            <p className="mb-3 text-[12.5px] text-ink-2">Semakan sijil sahaja (padanan potensi). Keputusan memilih pembekal kekal pada MNC.</p>
            {lengkap.length === 0 && hampir.length === 0 ? (
              <Kosong>Tiada tender dibuka yang sepadan dengan sijil anda buat masa ini.</Kosong>
            ) : (
              <ul className="grid gap-2">
                {[...lengkap, ...hampir].map(({ t, s }) => (
                  <li key={t.id}>
                    <Link href={`/tender/${t.id}/`} className="block rounded-lg border border-line px-4 py-3 transition hover:border-[#257de0]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14px] font-semibold">{t.tajuk}</span>
                        <Pil nada={s.lengkap ? 'ok' : 'amaran'}>{s.lengkap ? 'Semua sijil wajib dipenuhi' : 'Hampir sepadan'}</Pil>
                      </div>
                      <div className="mt-1 text-[12.5px] text-ink-2">
                        {t.mnc}{t.tarikh_tutup && <> · tutup {tarikhBM(t.tarikh_tutup)}</>}
                        {s.kurang.length > 0 && <> · kurang: {s.kurang.join(', ')}</>}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Kad>
        )}

        {!pks && (
          <Kad tajuk={`Tender / permintaan bekalan (${tender.length})`} id="tender">
            {tender.length === 0 ? (
              <Kosong>Belum ada tender. Buka tender pertama di bawah.</Kosong>
            ) : (
              <ul className="grid gap-3">
                {tender.map((t) => {
                  const st = statusTender(t);
                  return (
                    <li key={t.id} className="rounded-lg border border-line p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/tender/${t.id}/`} className="text-[15px] font-semibold text-ink hover:text-[#257de0]">{t.tajuk}</Link>
                        <Pil nada={st.nada}>{st.teks}</Pil>
                      </div>
                      <div className="mt-1 text-[12.5px] text-ink-2">
                        {[t.kuantiti, t.lokasi, t.tarikh_tutup && `tutup ${tarikhBM(t.tarikh_tutup)}`].filter(Boolean).join(' · ')}
                      </div>
                      {t.sijil_wajib.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">{t.sijil_wajib.map((s) => <Pil key={s} nada="info">{s}</Pil>)}</div>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link href={`/tender/${t.id}/`} className={butangKedua}>Lihat calon PKS</Link>
                        <form action={togolTender.bind(null, id, t.id)}>
                          <button className={butangKedua}>{t.status === 'Dibuka' ? 'Tutup tender' : 'Buka semula'}</button>
                        </form>
                        <form action={padamTender.bind(null, id, t.id)}>
                          <button className={butangBahaya}>Padam</button>
                        </form>
                      </div>
                      <details className="mt-3">
                        <summary className="cursor-pointer text-[13px] font-medium text-[#257de0]">Sunting tender</summary>
                        <div className="mt-3"><BorangTender id={id} t={t} /></div>
                      </details>
                    </li>
                  );
                })}
              </ul>
            )}
            <h3 className="mt-5 mb-3 text-[14px] font-semibold text-navy">Buka tender baharu</h3>
            <BorangTender id={id} />
          </Kad>
        )}

        <details className="rounded-xl border border-line bg-white p-5">
          <summary className="cursor-pointer text-[13.5px] font-medium text-[#a33a2b]">Padam profil ini</summary>
          <p className="mt-2 text-[13px] text-ink-2">Profil, {pks ? 'sijil dan fail sijil' : 'dan semua tender'} akan dipadam dan tidak boleh dipulihkan.</p>
          <form action={padamProfil.bind(null, id)} className="mt-3">
            <button className={butangBahaya}>Ya, padam {p.nama}</button>
          </form>
        </details>
      </div>
    </main>
  );
}
