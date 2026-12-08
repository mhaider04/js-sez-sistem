// Komponen dan kelas gaya bersama untuk halaman akaun, pendaftaran dan keperluan.
export const cls = {
  halaman: 'relative mx-auto -mt-12 max-w-[1280px] px-4 pb-14 sm:px-6',
  kad: 'rounded-2xl border border-line bg-white p-5 shadow-kad sm:p-6',
  h1: 'text-[24px] font-bold tracking-tight text-navy',
  h2: 'text-[16px] font-bold tracking-tight text-navy',
  label: 'block text-[13px] font-semibold text-ink',
  bantuan: 'text-[12.5px] leading-relaxed text-ink-2',
  input: 'w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink shadow-[0_1px_1px_rgb(15_27_45/0.03)] outline-none transition placeholder:text-ink-3 hover:border-[#cfd7e3] focus:border-biru focus:ring-4 focus:ring-biru/15',
  pilih: 'rounded-xl border border-line bg-white py-2.5 pl-3.5 text-[13.5px] font-medium text-ink outline-none transition hover:border-[#cfd7e3] focus:border-biru focus:ring-4 focus:ring-biru/15',
  butang: 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-[13px] font-semibold text-ink shadow-[0_1px_1px_rgb(15_27_45/0.04)] transition hover:border-[#cfd7e3] hover:bg-[#f7f9fc] disabled:opacity-40',
  utama: 'inline-flex items-center justify-center gap-1.5 rounded-xl bg-biru px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_1px_2px_rgb(29_111_224/0.3),inset_0_1px_0_rgb(255_255_255/0.15)] transition hover:bg-[#165ec2] disabled:opacity-40',
  terang: 'inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-[13.5px] font-semibold text-navy shadow-sm transition hover:bg-[#eaf2fe]',
  pautan: 'font-medium text-biru underline-offset-2 hover:underline',
  th: 'px-4 py-3 text-left text-[11.5px] font-semibold tracking-wide text-ink-2 uppercase',
  td: 'px-4 py-3 align-top text-[13.5px]',
  jadual: 'overflow-x-auto rounded-2xl border border-line bg-white shadow-kad',
};

const NADA = {
  neutral: 'bg-[#eef2f7] text-[#3b4757] ring-[#dfe5ee]',
  ok: 'bg-[#e7f7ef] text-[#157347] ring-[#c5ebd7]',
  amaran: 'bg-[#fff4dc] text-[#94600a] ring-[#f6e0ac]',
  bahaya: 'bg-[#fdecea] text-[#b2382a] ring-[#f6cdc7]',
  info: 'bg-[#eaf2fe] text-[#1d5bbf] ring-[#cfe0fb]',
  jenama: 'bg-[#e5f6f4] text-[#0b6f64] ring-[#bfe8e2]',
  contoh: 'bg-[#f3ecff] text-[#6b3fc4] ring-[#e1d3fb]',
} as const;
export type Nada = keyof typeof NADA;

export function Pil({ nada = 'neutral', children, tajuk }: { nada?: Nada; children: React.ReactNode; tajuk?: string }) {
  return <span title={tajuk} className={`mr-1 mb-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap ring-1 ring-inset ${NADA[nada]}`}>{children}</span>;
}

export function Notis({ nada = 'info', children }: { nada?: Nada; children: React.ReactNode }) {
  return <div role="status" className={`rounded-xl px-4 py-3 text-[13px] ring-1 ring-inset ${NADA[nada]}`}>{children}</div>;
}

// Jalur kepala halaman (gradien biru tua). Kandungan halaman bertindih di atasnya (cls.halaman + -mt).
export function KepalaHalaman({ kecil, tajuk, keterangan, tindakan, kembali, children }: {
  kecil?: React.ReactNode; tajuk: React.ReactNode; keterangan?: React.ReactNode; tindakan?: React.ReactNode;
  kembali?: { href: string; label: string }; children?: React.ReactNode;
}) {
  return (
    <header className="latar-wira text-white">
      <div className="mx-auto max-w-[1280px] px-4 pt-7 pb-20 sm:px-6 sm:pt-9">
        {kembali && <a href={kembali.href} className="mb-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-[#b9cde6] hover:text-white">‹ {kembali.label}</a>}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            {kecil && <div className="text-[11.5px] font-bold tracking-[0.14em] text-[#8fc0ff] uppercase">{kecil}</div>}
            <h1 className="mt-1.5 text-[26px] leading-tight font-extrabold tracking-tight sm:text-[32px]">{tajuk}</h1>
            {keterangan && <p className="mt-2 text-[14px] leading-relaxed text-[#c9d6e8]">{keterangan}</p>}
          </div>
          {tindakan && <div className="flex flex-wrap gap-2">{tindakan}</div>}
        </div>
        {children}
      </div>
    </header>
  );
}

export function Kpi({ nilai, label, nada = 'biru', ikon }: { nilai: React.ReactNode; label: React.ReactNode; nada?: 'biru' | 'teal' | 'amber' | 'ungu' | 'navy' | 'hijau'; ikon?: React.ReactNode }) {
  const w = { biru: 'bg-[#eaf2fe] text-biru', teal: 'bg-[#e5f6f4] text-teal', amber: 'bg-[#fff4dc] text-[#b7791f]', ungu: 'bg-[#f3ecff] text-[#6b3fc4]', navy: 'bg-[#e8edf5] text-navy', hijau: 'bg-[#e7f7ef] text-[#157347]' }[nada];
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-kad">
      {ikon && <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${w}`}>{ikon}</span>}
      <div className="min-w-0">
        <div className="tnum text-[24px] leading-tight font-extrabold tracking-tight text-navy">{nilai}</div>
        <div className="mt-0.5 text-[12.5px] leading-snug text-ink-2">{label}</div>
      </div>
    </div>
  );
}

export function Kosong({ tajuk, children }: { tajuk: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#cfd7e3] bg-white/60 px-6 py-10 text-center">
      <div className="mx-auto grid size-11 place-items-center rounded-full bg-[#eaf2fe] text-biru"><Ikon n="cari" /></div>
      <div className="mt-3 text-[14.5px] font-bold text-navy">{tajuk}</div>
      {children && <div className="mx-auto mt-1 max-w-md text-[13px] text-ink-2">{children}</div>}
    </div>
  );
}

// Cincin skor padanan 0–100.
export function CincinSkor({ skor, saiz = 56, status }: { skor: number; saiz?: number; status?: string }) {
  const warna = status === 'Layak' ? '#12a150' : status === 'Hampir layak' ? '#e09b0b' : status ? '#d14d3b' : '#1d6fe0';
  const r = 15.5, lilitan = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: saiz, height: saiz }} title={`Skor padanan ${skor}/100`}>
      <svg viewBox="0 0 36 36" className="size-full -rotate-90">
        <circle cx="18" cy="18" r={r} fill="none" stroke="#edf1f6" strokeWidth="3.5" />
        <circle cx="18" cy="18" r={r} fill="none" stroke={warna} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(lilitan * Math.min(100, skor)) / 100} ${lilitan}`} />
      </svg>
      <span className="tnum absolute inset-0 grid place-items-center font-extrabold text-navy" style={{ fontSize: saiz * 0.3 }}>{skor}</span>
    </div>
  );
}

const WARNA_AVATAR = ['#1d6fe0', '#0e9384', '#7a5af8', '#dd6b20', '#c2417a', '#0b2545', '#2f855a'];
export function Avatar({ nama, saiz = 40 }: { nama: string; saiz?: number }) {
  const huruf = nama.replace(/\([^)]*\)/g, ' ').split(/[\s.,&\-/]+/).filter((w) => /^[A-Za-z0-9]/.test(w) && !/^(sdn|bhd|berhad|malaysia|plc|ltd|inc)$/i.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  const w = WARNA_AVATAR[[...nama].reduce((a, c) => a + c.charCodeAt(0), 0) % WARNA_AVATAR.length];
  return <span className="grid shrink-0 place-items-center rounded-xl font-bold text-white" style={{ width: saiz, height: saiz, background: w, fontSize: saiz * 0.36 }}>{huruf}</span>;
}

const LALUAN_IKON: Record<string, string> = {
  bangunan: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M9 17h1M14 17h1',
  kilang: 'M2 20h20M4 20V10l5 3V10l5 3V6h6v14',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  pengguna: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  sunting: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
  dokumen: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5M9 13h6M9 17h6',
  sasaran: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
  cari: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3',
  tambah: 'M12 5v14M5 12h14',
  hati: 'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 12 5.5 5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z',
  kalendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
  kotak: 'M21 8 12 3 3 8v8l9 5 9-5ZM3 8l9 5 9-5M12 13v8',
  perisai: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z',
  kilat: 'M13 2 3 14h9l-1 8 10-12h-9l1-8Z',
  log: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  cawan: 'M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4ZM6 2v3M10 2v3M14 2v3',
};
export function Ikon({ n, saiz = 18 }: { n: keyof typeof LALUAN_IKON | string; saiz?: number }) {
  return (
    <svg width={saiz} height={saiz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={LALUAN_IKON[n] ?? ''} />
    </svg>
  );
}

export const nadaStatus = (st: string): Nada => (st === 'Layak' ? 'ok' : st === 'Hampir layak' ? 'amaran' : 'bahaya');
export const nadaKelas = (k: string | null): Nada => (k === 'Sedia' ? 'ok' : k === 'Hampir Sedia' ? 'amaran' : 'neutral');
export const TAHAP = ['Dilaporkan sendiri', 'Dokumen disemak', 'Disahkan melalui lawatan'];
export const tarikhMs = (d: string | Date | null) => (d ? new Date(d).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
export const masaMs = (d: string | Date | null) => (d ? new Date(d).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kuala_Lumpur' }) : '–');
