import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { minatTender, satuTender, semakSijil, semuaSijil, senaraiProfil, statusTender, tarikhBM, tenderBerkaitan } from '@/lib/profil';
import { Kad, Kosong, LabelContoh, Pil, butangBahaya, butangKedua } from '@/components/ProfilUI';
import BorangTender from '@/components/BorangTender';
import { padamTender, togolTender } from '../../profil/tindakan';

export const dynamic = 'force-dynamic';

type Param = { params: Promise<{ id: string }>; searchParams: Promise<{ mnc?: string; simpan?: string; ralat?: string }> };

export async function generateMetadata({ params }: Param): Promise<Metadata> {
  const id = Number((await params).id);
  const t = Number.isInteger(id) ? await satuTender(id) : undefined;
  return { title: `${t?.tajuk ?? 'Tender'} · Sistem Rantaian Bekalan JS-SEZ` };
}

export default async function HalamanTender({ params, searchParams }: Param) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const t = await satuTender(id);
  if (!t) notFound();
  const { mnc, simpan, ralat } = await searchParams;
  const pemilik = Number(mnc) === t.profil_id; // dilihat sebagai MNC yang membuka tender ini
  const [profil, sijil, minat] = await Promise.all([senaraiProfil(), semuaSijil(), minatTender(id)]);
  const st = statusTender(t);

  const calon = profil
    .filter((p) => p.jenis === 'pks' && tenderBerkaitan(t, p.kategori))
    .map((p) => ({ p, s: semakSijil(t.sijil_wajib, sijil.filter((x) => x.profil_id === p.id)) }))
    .sort((a, b) => b.s.dipenuhi.length - a.s.dipenuhi.length || a.p.nama.localeCompare(b.p.nama));
  const lengkap = calon.filter((c) => c.s.lengkap);
  const hampir = calon.filter((c) => !c.s.lengkap && c.s.dipenuhi.length > 0);

  const Baris = ({ c }: { c: (typeof calon)[number] }) => (
    <li>
      <Link href={`/padanan/profil/${c.p.id}/`} className="block rounded-md border border-line px-4 py-3 transition-colors hover:border-navy/40 hover:bg-kabus/60">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="min-w-0 text-[14px] font-semibold break-words">{c.p.nama}</span>
          <span className="text-[12.5px] text-ink-2">{[c.p.sektor, c.p.lokasi || c.p.negeri].filter(Boolean).join(' · ')}</span>
        </div>
        {(c.s.dipenuhi.length > 0 || c.s.kurang.length > 0) && (
          <div className="mt-1.5 flex flex-wrap gap-1 text-[12.5px]">
            {c.s.dipenuhi.map((s) => <Pil key={s} nada="ok">✓ {s}</Pil>)}
            {c.s.kurang.map((s) => <Pil key={s} nada="bahaya">✗ {s}</Pil>)}
          </div>
        )}
        {c.p.produk && <p className="mt-1.5 line-clamp-2 text-[12.5px] text-ink-2">{c.p.produk}</p>}
      </Link>
    </li>
  );

  return (
    <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
      <Link href={pemilik ? `/padanan/mnc/?mnc=${t.profil_id}` : '/padanan/tender/'} className="text-[13px] font-semibold text-navy-2 hover:underline">← {pemilik ? `Tender saya (${t.mnc})` : 'Semua tender'}</Link>
      <header className="mt-2 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="min-w-0 text-[26px] leading-[1.2] break-words sm:text-[30px]">{t.tajuk}</h1>
          {t.contoh && <LabelContoh />}
          <Pil nada={st.nada}>{st.teks}</Pil>
        </div>
        <p className="mt-1 text-[13.5px] text-ink-2">
          Dibuka oleh <Link href={`/padanan/profil/${t.profil_id}/`} className="font-semibold text-navy-2 hover:underline">{t.mnc}</Link>
        </p>
      </header>
      {simpan && <p className="mb-4 rounded-md bg-selat-muda px-4 py-2.5 text-[13.5px] text-selat-gelap">Tender disimpan.{st.teks === 'Dibuka' && ` ${calon.length} PKS dalam kategori ini boleh melihatnya dalam Paparan PKS.`}</p>}
      {ralat === 'tajuk' && <p role="alert" className="mb-4 rounded-md bg-[#f9e9e6] px-4 py-2.5 text-[13.5px] text-[#a13325]">Sila isi produk atau barangan yang diperlukan.</p>}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="grid min-w-0 gap-5">
          <Kad tajuk="Butiran tender">
            <dl className="grid gap-3 text-[13.5px]">
              {[
                ['Kuantiti / skala', t.kuantiti],
                ['Lokasi penghantaran', t.lokasi],
                ['Tarikh tutup', t.tarikh_tutup && tarikhBM(t.tarikh_tutup)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[12px] text-ink-2">{k}</dt>
                  <dd className="font-medium break-words">{v || 'Tidak dinyatakan'}</dd>
                </div>
              ))}
              <div>
                <dt className="text-[12px] text-ink-2">Sijil wajib</dt>
                <dd className="mt-1 flex flex-wrap gap-1">
                  {t.sijil_wajib.length ? t.sijil_wajib.map((s) => <Pil key={s} nada="info">{s}</Pil>) : <span className="font-medium">Tiada</span>}
                </dd>
              </div>
              {t.penerangan && (
                <div>
                  <dt className="text-[12px] text-ink-2">Spesifikasi dan keperluan lain</dt>
                  <dd className="break-words whitespace-pre-line">{t.penerangan}</dd>
                </div>
              )}
            </dl>
          </Kad>
          {pemilik ? (
          <Kad tajuk="Urus tender">
            <div className="flex flex-wrap gap-2">
              <form action={togolTender.bind(null, id)}>
                <button className={butangKedua}>{t.status === 'Dibuka' ? 'Tutup tender' : 'Buka semula'}</button>
              </form>
              <form action={padamTender.bind(null, id)}>
                <button className={butangBahaya}>Padam tender</button>
              </form>
            </div>
            <details className="mt-4">
              <summary className="cursor-pointer text-[13px] font-semibold text-navy-2">Sunting tender</summary>
              <div className="mt-3"><BorangTender t={t} /></div>
            </details>
          </Kad>
          ) : (
            <Link href={`/padanan/tender/${id}/?mnc=${t.profil_id}`} className={butangKedua}>Masuk sebagai {t.mnc} untuk mengurus tender</Link>
          )}
        </div>
        <div className="grid min-w-0 gap-5">
        <Kad tajuk={`PKS yang menyatakan minat (${minat.length})`}>
          {minat.length === 0 ? (
            <Kosong>Belum ada PKS yang menyatakan minat. PKS menyatakan minat melalui Paparan PKS.</Kosong>
          ) : (
            <ul className="grid gap-2">
              {minat.map((m) => {
                const c = calon.find((x) => x.p.id === m.pks_id);
                return (
                  <li key={m.id} className="rounded-md border border-line px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/padanan/profil/${m.pks_id}/`} className="min-w-0 text-[14px] font-semibold break-words hover:text-navy-2">{m.pks}</Link>
                      {c && t.sijil_wajib.length > 0 && (
                        <Pil nada={c.s.lengkap ? 'ok' : c.s.dipenuhi.length ? 'amaran' : 'bahaya'}>
                          {c.s.lengkap ? 'Sijil wajib dipenuhi' : `Kurang: ${c.s.kurang.join(', ')}`}
                        </Pil>
                      )}
                      <span className="text-[12px] text-ink-2 sm:ml-auto">{tarikhBM(m.dicipta)}</span>
                    </div>
                    {m.nota && <p className="mt-1.5 text-[13px] break-words text-ink">“{m.nota}”</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </Kad>
        <Kad tajuk={`Calon PKS (${lengkap.length})`}>
          <p className="mb-3 text-[12.5px] text-ink-2">
            Padanan potensi berdasarkan sijil yang disenaraikan dalam profil PKS dan masih sah. Ini bukan pengesahan kelayakan; keputusan memilih pembekal kekal pada MNC.
          </p>
          {lengkap.length ? <ul className="grid gap-2">{lengkap.map((c) => <Baris key={c.p.id} c={c} />)}</ul> : <Kosong>Belum ada PKS yang memenuhi semua sijil wajib.</Kosong>}
          {hampir.length > 0 && (
            <>
              <h3 className="mt-5 mb-2 text-[14px] font-semibold text-navy">Hampir sepadan ({hampir.length})</h3>
              <ul className="grid gap-2">{hampir.map((c) => <Baris key={c.p.id} c={c} />)}</ul>
            </>
          )}
        </Kad>
        </div>
      </div>
    </main>
  );
}
