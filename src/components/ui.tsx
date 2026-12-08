// Komponen dan kelas gaya bersama untuk halaman akaun, pendaftaran dan keperluan.
export const cls = {
  halaman: 'mx-auto max-w-[1280px] px-4 py-6 sm:px-6',
  kad: 'rounded-xl border border-line bg-white p-5',
  h1: 'text-[22px] font-semibold text-navy',
  h2: 'text-[16px] font-semibold text-navy',
  label: 'block text-[13px] font-medium text-ink',
  bantuan: 'text-[12px] text-ink-2',
  input: 'w-full rounded-md border border-line bg-white px-3 py-2 text-[14px] outline-none focus:border-[#257de0] focus:ring-2 focus:ring-[#257de0]/20',
  butang: 'inline-flex items-center justify-center rounded-md border border-line bg-white px-3 py-2 text-[13px] font-medium hover:bg-[#f3f6f9] disabled:opacity-40',
  utama: 'inline-flex items-center justify-center rounded-md bg-navy px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#16395f] disabled:opacity-40',
  pautan: 'text-[#1f6fc5] underline-offset-2 hover:underline',
  th: 'px-3 py-2 text-left text-[12px] font-semibold text-ink-2',
  td: 'px-3 py-2 align-top text-[13px]',
};

const NADA = {
  neutral: 'bg-[#eef1f5] text-ink',
  ok: 'bg-[#e5f4ec] text-[#1f7a4d]',
  amaran: 'bg-[#fdf2dc] text-[#9a6200]',
  bahaya: 'bg-[#fbe9e6] text-[#a33a2b]',
  info: 'bg-[#e8eefa] text-[#3d5a99]',
  jenama: 'bg-[#e6f2f3] text-[#0b5d6b]',
} as const;
export type Nada = keyof typeof NADA;

export function Pil({ nada = 'neutral', children, tajuk }: { nada?: Nada; children: React.ReactNode; tajuk?: string }) {
  return <span title={tajuk} className={`mr-1 mb-1 inline-block rounded-full px-2 py-0.5 text-[12px] whitespace-nowrap ${NADA[nada]}`}>{children}</span>;
}

export function Notis({ nada = 'info', children }: { nada?: Nada; children: React.ReactNode }) {
  return <div role="status" className={`rounded-lg px-4 py-3 text-[13px] ${NADA[nada]}`}>{children}</div>;
}

export const nadaStatus = (st: string): Nada => (st === 'Layak' ? 'ok' : st === 'Hampir layak' ? 'amaran' : 'bahaya');
export const nadaKelas = (k: string | null): Nada => (k === 'Sedia' ? 'ok' : k === 'Hampir Sedia' ? 'amaran' : 'neutral');
export const TAHAP = ['Dilaporkan sendiri', 'Dokumen disemak', 'Disahkan melalui lawatan'];
export const tarikhMs = (d: string | Date | null) => (d ? new Date(d).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
export const masaMs = (d: string | Date | null) => (d ? new Date(d).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kuala_Lumpur' }) : '–');
