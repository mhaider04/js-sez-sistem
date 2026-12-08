import type { Metadata, Viewport } from 'next';
import NavUtama from '@/components/NavUtama';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sistem Rantaian Bekalan JS-SEZ',
  description: 'Peta pemain industri tempatan dan platform padanan PKS–MNC bagi Zon Ekonomi Khas Johor-Singapura.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms">
      <body className="font-sans antialiased">
        <NavUtama />
        {children}
      </body>
    </html>
  );
}
