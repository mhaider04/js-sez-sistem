import type { Metadata, Viewport } from 'next';
import { Public_Sans } from 'next/font/google';
import NavUtama from '@/components/NavUtama';
import './globals.css';

const fon = Public_Sans({ subsets: ['latin'], variable: '--font-public', display: 'swap' });

export const metadata: Metadata = {
  title: 'Sistem Rantaian Bekalan JS-SEZ',
  description: 'Peta pemain industri tempatan dan platform padanan PKS–MNC bagi Zon Ekonomi Khas Johor-Singapura.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms" className={fon.variable}>
      <body className="font-sans antialiased">
        <NavUtama />
        {children}
      </body>
    </html>
  );
}
