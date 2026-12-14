import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, IBM_Plex_Sans } from 'next/font/google';
import NavUtama from '@/components/NavUtama';
import './globals.css';

const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' });
const plex = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-plex', display: 'swap' });

export const metadata: Metadata = {
  title: 'Sistem Rantaian Bekalan JS-SEZ',
  description: 'Peta pemain industri tempatan dan platform padanan PKS–MNC bagi Zon Ekonomi Khas Johor-Singapura.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b2545' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms" className={`${bricolage.variable} ${plex.variable}`}>
      <body className="font-sans antialiased">
        <NavUtama />
        {children}
      </body>
    </html>
  );
}
