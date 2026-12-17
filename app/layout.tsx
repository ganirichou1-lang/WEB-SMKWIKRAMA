import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz', 'wdth'],
  variable: '--ff-display',
  display: 'swap',
});

const body = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--ff-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SMK Wikrama Bogor: Sejarah dan Jurusan',
  description:
    'Perjalanan SMK Wikrama Bogor dari sebuah gudang KUD pada 1996 sampai tujuh jurusan hari ini, lewat model 3D kampus Raya Wangun yang tumbuh mengikuti sejarahnya.',
};

export const viewport: Viewport = {
  themeColor: '#0F2E3D',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body className="is-loading">{children}</body>
    </html>
  );
}
