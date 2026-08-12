import type { Metadata } from 'next';
import { Fredoka } from 'next/font/google';
import './globals.css';
import MusicPlayer from '@/components/MusicPlayer';
import BackgroundVideo from '@/components/BackgroundVideo';
import SyncProvider from '@/components/SyncProvider';
import GlobalClickSound from '@/components/GlobalClickSound';

const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-fredoka',
  weight: ['300', '400', '500', '600', '700'],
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
  viewportFit: 'cover', // Penting untuk iOS dengan notch
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${fredoka.variable} font-fredoka antialiased`}>
        <BackgroundVideo />
        <SyncProvider>
          {children}
        </SyncProvider>
        <MusicPlayer />
        <GlobalClickSound />
      </body>
    </html>
  );
}
