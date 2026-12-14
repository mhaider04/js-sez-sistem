import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { satuTender, semuaSijil, senaraiProfil, semakSijil, statusTender, tarikhBM } from '@/lib/profil';
import { Kad, Kosong, Pil } from '@/components/ProfilUI';

export const dynamic = 'force-dynamic';

type Param = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Param): Promise<Metadata> {
  const id = Number((await params).id);
  const t = Number.isInteger(id) ? await satuTender(id) : undefined;
  return { title: `${t?.tajuk ?? 'Tender'} · Sistem Rantaian Bekalan JS-SEZ` };
}

export default async function HalamanTender({ params }: Param) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const t = await satuTender(id);
  if (!t) notFound();
  const [profil, sijil] = await Promise.all([senaraiProfil(), semuaSijil()]);
  const st = statusTender(t);

  const calon = profil
    .filter((p) => p.jenis === 'pks')
    .map((p) => ({ p, s: semakSijil(t.sijil_wajib, sijil.filter((x) => x.profil_id === p.id)) }))
    .sort((a, b) => b.s.dipenuhi.length - a.s.dipenuhi.length || a.p.nama.localeCompare(b.p.nama));
  const lengkap = calon.filter((c) => c.s.lengkap);
  const hampir = calon.filter((c) => !c.s.lengkap && c.s.dipenuhi.length > 0);

  const Baris = ({ c }: { c: (typeof calon)[number] }) => (
    <li>
      <Link href={`/profil/${c.p.id}/`} className="block rounded-lg border border-line px-4 py-3 transition hover:border-[#257de0]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[14px] font-semibold">{c.p.nama}</span>
          <span className="text-[12.5px] text-ink-2">{[c.p.sektor, c.p.lokasi || c.p.negeri].filter(Boolean).join(' · ')}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1 text-[12.5px]">
          {c.s.dipenuhi.map((s) => <Pil key={s} nada="ok">✓ {s}</Pil>)}
          {c.s.kurang.map((s) => <Pil key={s} nada="bahaya">✗ {s}</Pil>)}
        </div>
        {c.p.produk && <p className="mt-1.5 line-clamp-2 text-[12.5px] text-ink-2">{c.p.produk}</p>}
      </Link>
    </li>
  );

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <Link href="/tender/" className="text-[13px] text-[#257de0] hover:underline">← Semua tender</Link>
      <header className="mt-2 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[24px] font-bold text-navy">{t.tajuk}</h1>
          <Pil nada={st.nada}>{st.teks}</Pil>
        </div>
        <p className="mt-1 text-[13.5px] text-ink-2">
          Dibuka oleh <Link href={`/profil/${t.profil_id}/`} className="font-medium text-[#257de0] hover:underline">{t.mnc}</Link>
        </p>
      </header>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Kad tajuk="Butiran tender">
          <dl className="grid gap-3 text-[13.5px]">
            {[
              ['Kuantiti / skala', t.kuantiti],
              ['Lokasi penghantaran', t.lokasi],
              ['Tarikh tutup', t.tarikh_tutup && tarikhBM(t.tarikh_tutup)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[12px] text-ink-2">{k}</dt>
                <dd className="font-medium">{v || 'Tidak dinyatakan'}</dd>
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
                <dd className="whitespace-pre-line">{t.penerangan}</dd>
              </div>
            )}
          </dl>
        </Kad>
        <Kad tajuk={`Calon PKS (${lengkap.length})`}>
          <p className="mb-3 text-[12.5px] text-ink-2">
            Padanan potensi berdasarkan sijil yang disenaraikan PKS dan masih sah. Ini bukan pengesahan kelayakan; keputusan memilih pembekal kekal pada MNC.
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
    </main>
  );
}
