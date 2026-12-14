import type { Metadata, Viewport } from 'next';
import NavUtama from '@/components/NavUtama';
import { sesiSemasa } from '@/lib/akses';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sistem Rantaian Bekalan JS-SEZ',
  description: 'Peta pemain industri tempatan dan platform padanan PKS–MNC bagi Zon Ekonomi Khas Johor-Singapura.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const sesi = await sesiSemasa();
  return (
    <html lang="ms">
      <body className="font-sans antialiased">
        <NavUtama peranan={sesi?.p ?? null} pengguna={sesi?.u ?? null} />
        {children}
      </body>
    </html>
  );
}
