'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getChildSession, clearChildSession, isChildLoggedIn, ChildSession } from '@/lib/auth';

export default function HomePage() {
  const router = useRouter();
  const [childSession, setChildSessionState] = useState<ChildSession | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const session = getChildSession();
    setChildSessionState(session);
    setChecked(true);

    // Kalau anak belum login, redirect ke halaman masuk
    if (!session) {
      router.push('/anak/masuk');
    }
  }, [router]);

  const handleChildLogout = () => {
    clearChildSession();
    setChildSessionState(null);
    router.push('/anak/masuk');
  };

  // Jangan render apa-apa sampai cek selesai
  if (!checked || !isChildLoggedIn()) {
    return null;
  }

  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Full background video — looping */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover object-bottom"
        >
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* ── Logo tengah atas ── */}
      <div className="relative z-10 flex justify-center pt-3 sm:pt-0">
        <Image
          src="/assets/logo.png"
          alt="Hurpin"
          width={540}
          height={206}
          className="object-contain drop-shadow-lg w-[200px] sm:w-[360px] lg:w-[540px]"
          priority
        />
      </div>

      {/* ── Profile anak kanan atas ── */}
      <div className="absolute z-10 top-3 right-3 sm:top-4 sm:right-6">
        <div className="flex items-center gap-2 bg-white rounded-full px-3 sm:px-4 py-1.5 sm:py-2 shadow-lg border border-purple-200">
          <span className="font-extrabold text-xs sm:text-sm text-purple-800">Halo, {childSession?.name}!</span>
          <div className="w-7 h-7 rounded-full bg-purple-500 flex items-center justify-center text-sm">😊</div>
          <button
            onClick={handleChildLogout}
            className="ml-1 text-xs text-gray-400 hover:text-red-500 font-bold"
            title="Keluar"
          >
            ✕
          </button>
        </div>
      </div>

      {/* ── Tombol Orang Tua kiri atas ── */}
      <div className="absolute z-10 top-3 left-3 sm:top-4 sm:left-6">
        <Link
          href="/parent/login"
          className="flex items-center gap-2 bg-white/90 rounded-full px-3 sm:px-4 py-1.5 sm:py-2 shadow-lg border border-gray-200 hover:bg-purple-50 transition-all"
        >
          <span className="text-sm">👨‍👩‍👧</span>
          <span className="font-extrabold text-xs sm:text-sm text-gray-700 hidden sm:inline">Orang Tua</span>
        </Link>
      </div>

      {/* ── Hero section ── */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 lg:gap-10 w-full max-w-5xl">

          {/* Owl */}
          <div className="flex-shrink-0 pointer-events-none sm:-ml-8 lg:-ml-32">
            <Image
              src="/assets/owl/owl_draw_teach.png"
              alt="Hurpin Owl"
              width={460}
              height={460}
              className="object-contain drop-shadow-2xl w-[110px] h-[110px] sm:w-[320px] sm:h-[320px] lg:w-[460px] lg:h-[460px] max-h-[30vh] sm:max-h-[50vh] lg:max-h-[65vh]"
              priority
              style={{ filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.18))' }}
            />
          </div>

          {/* Menu cards grid 2x2 */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:gap-8">
            {[
              { label: 'Belajar Membaca ', icon: '/assets/icon/reading_learn.png', href: '/belajar', color: 'from-pink-400 to-pink-500', border: 'border-pink-200' },
              { label: 'Belajar Menulis', icon: '/assets/icon/draw.png', href: '/menulis', color: 'from-yellow-400 to-orange-400', border: 'border-yellow-200' },
              { label: 'Permainan', icon: '/assets/icon/games.png', href: '/permainan', color: 'from-green-400 to-emerald-500', border: 'border-green-200' },
              { label: 'Tentang', icon: '/assets/icon/about.png', href: '/tentang', color: 'from-sky-400 to-blue-500', border: 'border-sky-200' },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`group relative flex flex-col items-center justify-center gap-2 sm:gap-3 text-white font-extrabold rounded-2xl transition-all hover:scale-105 active:scale-95 bg-gradient-to-br ${item.color} shadow-xl hover:shadow-2xl border-4 ${item.border} w-[120px] h-[120px] sm:w-[155px] sm:h-[155px] lg:w-[190px] lg:h-[190px]`}
              >
                <div className="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <Image
                  src={item.icon}
                  alt={item.label}
                  width={90}
                  height={90}
                  className="object-contain relative z-10 transform group-hover:scale-110 transition-transform drop-shadow-md w-[55px] h-[55px] sm:w-[85px] sm:h-[85px] lg:w-[130px] lg:h-[130px]"
                />
                <span className="text-[11px] sm:text-sm lg:text-base text-center leading-tight relative z-10">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
