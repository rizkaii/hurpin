import type { Metadata } from 'next';
import { Nunito } from 'next/font/google';
import './globals.css';
import MusicPlayer from '@/components/MusicPlayer';
import BackgroundVideo from '@/components/BackgroundVideo';
import SyncProvider from '@/components/SyncProvider';

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  weight: ['400', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'Hurpin - Huruf pintar',
  description: 'Platform edukasi membaca interaktif untuk anak usia 4-7 tahun',
  icons: {
    icon: '/assets/favicon.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${nunito.variable} font-nunito antialiased`}>
        <BackgroundVideo />
        <SyncProvider>
          {children}
        </SyncProvider>
        <MusicPlayer />
      </body>
    </html>
  );
}
