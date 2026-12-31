import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { adaStoran } from '@/lib/storan';
import {
  JENIS_SIJIL, KATEGORI, NEGERI, SAIZ, SEKTOR, satuProfil, semakSijil, semuaTender, sijilAktif, sijilProfil, statusTender, tarikhBM, tenderBerkaitan,
} from '@/lib/profil';
import { Kad, Kosong, LabelContoh, Medan, Pil, PilihSenarai, PilihSijil, butangBahaya, butangKedua, butangUtama, kelasInput } from '@/components/ProfilUI';
import { buangSijil, kemasProfil, padamProfil, tambahSijil } from '../tindakan';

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
};

const pilihan = (senarai: string[], nilai: string | null) => (nilai && !senarai.includes(nilai) ? [...senarai, nilai] : senarai);

export default async function HalamanProfil({ params, searchParams }: Param) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const p = await satuProfil(id);
  if (!p) notFound();
  const { simpan, baru, ralat } = await searchParams;
  const pks = p.jenis === 'pks';
  const [sijil, semua] = await Promise.all([sijilProfil(id), semuaTender()]);

  const tenderSendiri = semua.filter((t) => t.profil_id === id);
  const terbuka = semua.filter((t) => statusTender(t).teks === 'Dibuka');
  const padan = terbuka.filter((t) => tenderBerkaitan(t, p.kategori)).map((t) => ({ t, s: semakSijil(t.sijil_wajib, sijil) }));
  const sesuai = [...padan.filter((x) => x.s.lengkap), ...padan.filter((x) => !x.s.lengkap)];

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <Link href="/padanan/profil/" className="text-[13px] font-semibold text-navy-2 hover:underline">← Semua profil</Link>
      <header className="mt-2 mb-5 flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="min-w-0 text-[26px] leading-[1.2] break-words sm:text-[30px]">{p.nama}</h1>
        <Pil nada={pks ? 'ok' : 'info'}>{pks ? 'PKS' : 'MNC'}</Pil>
        <span className="text-[12.5px] text-ink-2">{p.sumber} · dikemas kini {tarikhBM(p.dikemaskini)}</span>
        <Link href={pks ? `/padanan/pks/?pks=${id}` : `/padanan/mnc/?mnc=${id}`} className={`${butangKedua} sm:ml-auto`}>Masuk sebagai {pks ? 'PKS' : 'MNC'} ini</Link>
      </header>

      {baru && <p className="mb-4 rounded-md bg-biru-muda px-4 py-2.5 text-[13.5px] text-navy">Syarikat ditambah. Lengkapkan maklumat di bawah{pks ? ' dan tambah sijil.' : '.'}</p>}
      {simpan && <p className="mb-4 rounded-md bg-selat-muda px-4 py-2.5 text-[13.5px] text-selat-gelap">Profil disimpan.</p>}
      {ralat && RALAT[ralat] && <p role="alert" className="mb-4 rounded-md bg-[#f9e9e6] px-4 py-2.5 text-[13.5px] text-[#a13325]">{RALAT[ralat]}</p>}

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
                <option value="">Tidak dinyatakan</option>
                {pilihan(SEKTOR, p.sektor).map((s) => <option key={s}>{s}</option>)}
              </select>
            </Medan>
            <Medan label="Negeri" htmlFor="negeri">
              <select id="negeri" name="negeri" defaultValue={p.negeri ?? ''} className={kelasInput}>
                <option value="">Tidak dinyatakan</option>
                {pilihan(NEGERI, p.negeri).map((s) => <option key={s}>{s}</option>)}
              </select>
            </Medan>
            <div className="sm:col-span-2">
              <Medan label={pks ? 'Lokasi (bandar / daerah / kawasan perindustrian)' : 'Lokasi / zon JS-SEZ'} htmlFor="lokasi">
                <input id="lokasi" name="lokasi" maxLength={160} defaultValue={p.lokasi ?? ''} placeholder="Contoh: Pasir Gudang, Johor Bahru" className={kelasInput} />
              </Medan>
            </div>
            <div className="sm:col-span-2">
              <Medan label="Perihal syarikat" htmlFor="perihal">
                <textarea id="perihal" name="perihal" rows={5} defaultValue={p.perihal ?? ''} className={kelasInput} />
              </Medan>
            </div>
            {pks ? (
              <>
                <div className="sm:col-span-2">
                  <Medan label="Produk, perkhidmatan dan keupayaan (proses, mesin)" htmlFor="produk">
                    <textarea id="produk" name="produk" rows={3} defaultValue={p.produk ?? ''} placeholder="Contoh: pemesinan CNC, acuan suntikan plastik, pemasangan PCB" className={kelasInput} />
                  </Medan>
                </div>
                <div className="sm:col-span-2">
                  <PilihSenarai nama="kategori" pilihan={KATEGORI} terpilih={p.kategori} label="Kategori bekalan yang ditawarkan" />
                </div>
                <Medan label="Saiz syarikat" htmlFor="saiz">
                  <select id="saiz" name="saiz" defaultValue={p.saiz ?? ''} className={kelasInput}>
                    <option value="">Tidak dinyatakan</option>
                    {pilihan(SAIZ, p.saiz).map((s) => <option key={s}>{s}</option>)}
                  </select>
                </Medan>
                <Medan label="Eksport" htmlFor="eksport">
                  <select id="eksport" name="eksport" defaultValue={p.eksport === null ? '' : p.eksport ? 'ya' : 'tidak'} className={kelasInput}>
                    <option value="">Tidak dinyatakan</option>
                    <option value="tidak">Belum mengeksport</option>
                    <option value="ya">Sudah mengeksport</option>
                  </select>
                </Medan>
                <div className="sm:col-span-2">
                  <Medan label="Kapasiti pengeluaran" htmlFor="kapasiti">
                    <input id="kapasiti" name="kapasiti" maxLength={500} defaultValue={p.kapasiti ?? ''} placeholder="Contoh: 20,000 unit sebulan; 45 pekerja" className={kelasInput} />
                  </Medan>
                </div>
              </>
            ) : (
              <>
                <div className="sm:col-span-2">
                  <PilihSenarai nama="kategori" pilihan={KATEGORI} terpilih={p.kategori} label="Kategori bekalan yang diperlukan" />
                </div>
                <div className="sm:col-span-2">
                  <PilihSijil nama="keperluan_sijil" terpilih={p.keperluan_sijil} label="Sijil yang disyaratkan kepada pembekal" />
                </div>
                <div className="sm:col-span-2">
                  <Medan label="Keperluan lain pembekal" htmlFor="keperluan_lain">
                    <textarea id="keperluan_lain" name="keperluan_lain" rows={4} defaultValue={p.keperluan_lain ?? ''} placeholder="Contoh: pembekal di Johor, pengalaman membekal MNC, keupayaan eksport, audit vendor" className={kelasInput} />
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
              <ul className="divide-y divide-line">
                {sijil.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-[13.5px]">
                    <span className="min-w-[160px] font-semibold">{s.jenis}</span>
                    <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-ink-2">
                      {s.no_sijil && <span>No. {s.no_sijil}</span>}
                      {s.badan && <span>{s.badan}</span>}
                      <span>Luput: {tarikhBM(s.tarikh_luput)}</span>
                      {!sijilAktif(s) && <Pil nada="bahaya">Luput</Pil>}
                      {s.sumber !== 'Dimasukkan syarikat' && <Pil>{s.sumber}</Pil>}
                      {s.fail_path && <a href={`/api/fail-sijil/${s.id}/`} target="_blank" className="font-semibold text-navy-2 hover:underline">Lihat salinan</a>}
                    </span>
                    <form action={buangSijil.bind(null, id, s.id)}>
                      <button className={butangBahaya}>Buang</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            <h3 className="mt-5 mb-3 text-[14px] font-semibold text-navy">Tambah sijil</h3>
            <form action={tambahSijil.bind(null, id)} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
                <input id="fail" type="file" name="fail" accept="application/pdf,image/png,image/jpeg,image/webp" disabled={!adaStoran()} className="block w-full min-w-0 text-[13px] file:mr-2 file:rounded-md file:border-0 file:bg-kabus file:px-3 file:py-1.5" />
              </Medan>
              <div className="sm:col-span-2 lg:col-span-3">
                <button className={butangUtama}>Tambah sijil</button>
              </div>
            </form>
          </Kad>
        )}

        {pks ? (
          <Kad tajuk="Tender MNC dalam kategori syarikat ini">
            <p className="mb-3 text-[12.5px] text-ink-2">Hanya tender dalam kategori bekalan syarikat ini dipaparkan, dengan semakan sijil wajib (padanan potensi). Keputusan memilih pembekal kekal pada MNC.</p>
            {sesuai.length === 0 ? (
              <Kosong>Tiada tender dibuka dalam kategori syarikat ini buat masa ini.</Kosong>
            ) : (
              <ul className="grid gap-2">
                {sesuai.map(({ t, s }) => (
                  <li key={t.id}>
                    <Link href={`/padanan/tender/${t.id}/`} className="block rounded-md border border-line px-4 py-3 transition-colors hover:border-navy/40 hover:bg-kabus/60">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14px] font-semibold">{t.tajuk}</span>
                        {t.contoh && <LabelContoh />}
                        <Pil nada={s.lengkap ? 'ok' : 'amaran'}>{s.lengkap ? 'Semua sijil wajib dipenuhi' : s.dipenuhi.length > 0 ? 'Hampir sepadan' : 'Sijil wajib belum dipenuhi'}</Pil>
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
        ) : (
          <Kad tajuk={`Tender oleh syarikat ini (${tenderSendiri.length})`} tindakan={<Link href={`/padanan/mnc/?mnc=${id}&buka=1#buka`} className={butangKedua}>Buka tender baharu</Link>}>
            {tenderSendiri.length === 0 ? (
              <Kosong>Belum ada tender.</Kosong>
            ) : (
              <ul className="grid gap-2">
                {tenderSendiri.map((t) => {
                  const st = statusTender(t);
                  return (
                    <li key={t.id}>
                      <Link href={`/padanan/tender/${t.id}/?mnc=${id}`} className="flex flex-wrap items-center gap-2 rounded-md border border-line px-4 py-3 transition-colors hover:border-navy/40 hover:bg-kabus/60">
                        <span className="text-[14px] font-semibold">{t.tajuk}</span>
                        {t.contoh && <LabelContoh />}
                        <Pil nada={st.nada}>{st.teks}</Pil>
                        {t.tarikh_tutup && <span className="text-[12.5px] text-ink-2">tutup {tarikhBM(t.tarikh_tutup)}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Kad>
        )}

        <details className="rounded-md border border-line bg-white p-5">
          <summary className="cursor-pointer text-[13.5px] font-medium text-[#a13325]">Pentadbir: padam profil ini</summary>
          <p className="mt-2 text-[13px] text-ink-2">Profil, {pks ? 'sijil dan fail sijil' : 'dan semua tender'} akan dipadam dan tidak boleh dipulihkan.</p>
          <form action={padamProfil.bind(null, id)} className="mt-3">
            <button className={butangBahaya}>Ya, padam {p.nama}</button>
          </form>
        </details>
      </div>
    </main>
  );
}
