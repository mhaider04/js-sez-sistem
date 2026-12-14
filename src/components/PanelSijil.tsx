import { buangSijil, semakSijil, tambahSijil } from '@/app/tindakan';
import { SIJIL, label } from '@/lib/rujukan';
import { Notis, Pil, cls, tarikhMs, type Nada } from './ui';

export type BarisSijil = {
  id: number; syarikat_id: string; kod: string; badan: string | null; tarikh_luput: string | null; fail_path: string | null; fail_nama: string | null;
  status: 'menunggu' | 'disahkan' | 'ditolak'; nota: string | null; disemak_oleh: string | null; tarikh_semak: string | null; sumber: string; dicipta: string;
};

const luput = (t: string | null) => Boolean(t && new Date(t) < new Date(new Date().toDateString()));
export function StatusSijil({ x }: { x: Pick<BarisSijil, 'status' | 'tarikh_luput'> }) {
  if (x.status === 'disahkan' && luput(x.tarikh_luput)) return <Pil nada="bahaya">Luput</Pil>;
  const [nada, teks]: [Nada, string] = x.status === 'disahkan' ? ['ok', 'Disahkan pentadbir'] : x.status === 'ditolak' ? ['bahaya', 'Ditolak'] : ['amaran', 'Menunggu pengesahan'];
  return <Pil nada={nada}>{teks}</Pil>;
}

export function BorangSemak({ x }: { x: BarisSijil }) {
  return (
    <form action={semakSijil} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="sijilId" value={x.id} />
      <input name="nota" defaultValue={x.nota ?? ''} placeholder="Nota (pilihan)" maxLength={500} className={`${cls.input} !w-44 !py-1.5 !text-[12.5px]`} />
      <button name="status" value="disahkan" className={`${cls.butang} !py-1.5 !text-[12.5px] text-[#157347]`}>Sahkan</button>
      <button name="status" value="ditolak" className={`${cls.butang} !py-1.5 !text-[12.5px] text-[#b2382a]`}>Tolak</button>
      {x.status !== 'menunggu' && <button name="status" value="menunggu" className={`${cls.butang} !py-1.5 !text-[12.5px]`}>Set semula</button>}
    </form>
  );
}

export default function PanelSijil({ id, sijil, pentadbir, adaStoran, mesej }: { id: string; sijil: BarisSijil[]; pentadbir: boolean; adaStoran: boolean; mesej?: string }) {
  return (
    <section id="sijil" className={cls.kad}>
      <h2 className={cls.h2}>Pensijilan</h2>
      <p className={`${cls.bantuan} mt-1`}>Muat naik salinan sijil berserta tarikh luput. Hanya sijil yang <b>disahkan pentadbir</b> dan belum luput dikira sebagai sijil wajib dalam padanan.</p>
      {mesej && <div className="mt-3"><Notis nada={mesej.startsWith('Fail') ? 'bahaya' : 'ok'}>{mesej}</Notis></div>}
      <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
        {sijil.map((x) => (
          <li key={x.id} className="flex flex-wrap items-start gap-3 p-3.5 text-[13px]">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><b className="text-navy">{label(SIJIL, x.kod)}</b><StatusSijil x={x} />{x.sumber === 'Soal selidik' && <Pil tajuk="Diisytiharkan dalam soal selidik">Soal selidik</Pil>}</div>
              <div className="mt-0.5 text-[12px] text-ink-2">
                {[x.badan, x.tarikh_luput ? `Luput ${tarikhMs(x.tarikh_luput)}` : 'Tarikh luput tidak dinyatakan'].filter(Boolean).join(' · ')}
                {x.fail_path ? <> · <a className={cls.pautan} href={`/api/sijil/${x.id}`} target="_blank" rel="noopener">Lihat fail</a></> : ' · Tiada fail'}
              </div>
              {x.nota && <div className="mt-0.5 text-[12px] text-ink-2">Nota pentadbir: {x.nota}</div>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {pentadbir && <BorangSemak x={x} />}
              <form action={buangSijil}><input type="hidden" name="sijilId" value={x.id} /><button className={`${cls.butang} !py-1.5 !text-[12.5px]`}>Buang</button></form>
            </div>
          </li>
        ))}
        {!sijil.length && <li className="p-4 text-[13px] text-ink-2">Belum ada sijil direkodkan.</li>}
      </ul>
      <form action={tambahSijil} className="mt-4 grid gap-3 rounded-xl bg-[#f6f8fc] p-4 ring-1 ring-line sm:grid-cols-2">
        <input type="hidden" name="id" value={id} />
        <div><label className={`${cls.label} mb-1`} htmlFor="kod">Sijil</label>
          <select id="kod" name="kod" required defaultValue="" className={cls.input}><option value="" disabled>Pilih sijil…</option>{Object.entries(SIJIL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div><label className={`${cls.label} mb-1`} htmlFor="badan">Badan pensijilan</label><input id="badan" name="badan" maxLength={120} placeholder="cth. SIRIM QAS" className={cls.input} /></div>
        <div><label className={`${cls.label} mb-1`} htmlFor="luput">Tarikh luput</label><input id="luput" name="luput" type="date" className={cls.input} /></div>
        <div><label className={`${cls.label} mb-1`} htmlFor="fail">Salinan sijil (PDF/imej, maks. 5 MB)</label>
          <input id="fail" name="fail" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" disabled={!adaStoran} className="block w-full text-[13px] file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:text-[13px] file:font-semibold file:text-navy file:ring-1 file:ring-line" />
          {!adaStoran && <p className={`${cls.bantuan} mt-1`}>Storan fail belum disediakan; sijil boleh direkod tanpa fail buat masa ini.</p>}
        </div>
        <div className="sm:col-span-2"><button className={cls.utama}>Tambah sijil</button></div>
      </form>
    </section>
  );
}
