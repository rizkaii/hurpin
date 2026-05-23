'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function HomePage() {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Full background */}
      <div className="absolute inset-0 z-0">
        <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
      </div>

      {/* ── Top Navbar ── */}
      <nav
        className="relative z-10 flex items-center justify-between px-5 py-2"
        style={{ background: 'linear-gradient(180deg, #fffde7ee 0%, #fffde788 100%)', borderBottom: '2.5px solid #e8c84455' }}
      >
        <Image src="/assets/logo.png" alt="Hurpin" width={88} height={34} className="object-contain" priority />

        <div className="hidden sm:flex items-center gap-1">
          {[
            { href: '/', label: 'Beranda', active: true },
            { href: '/belajar', label: 'Belajar' },
            { href: '/tebak', label: 'Permainan' },
            { href: '/tentang', label: 'Tentang' },
          ].map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`font-extrabold text-sm px-4 py-1.5 rounded-full transition-all ${n.active ? 'bg-purple-600 text-white shadow' : 'text-gray-700 hover:text-purple-700'}`}
            >
              {n.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-white rounded-full px-3 py-1.5 shadow border border-gray-200">
          <span className="font-extrabold text-sm text-gray-800">Halo, Adik!</span>
          <div className="w-7 h-7 rounded-full bg-purple-500 flex items-center justify-center text-sm">😊</div>
        </div>
      </nav>

      {/* ── Hero section ── */}
      <div className="relative z-10 flex-1 flex items-center px-6 sm:px-12 gap-4 pb-20">
        {/* Left: text card */}
        <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-6 sm:p-8 max-w-[280px] sm:max-w-[320px] flex-shrink-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-snug mb-2">
            Belajar jadi<br />
            <span className="text-purple-600">menyenangkan</span><br />
            bersama Hurpin!
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mb-5 leading-relaxed">
            Yuk, belajar huruf, angka,<br className="hidden sm:block" />
            warna, dan banyak hal seru lainnya!
          </p>
          <Link
            href="/belajar"
            className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-extrabold px-5 py-2.5 rounded-full shadow-lg transition-all text-sm"
          >
            Ayo Belajar! 🎓
          </Link>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right: owl */}
        <div className="flex-shrink-0 pointer-events-none">
          <Image
            src="/assets/owl/owl_draw_teach.png"
            alt="Hurpin Owl"
            width={260}
            height={260}
            className="object-contain drop-shadow-2xl float"
            priority
            style={{ filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.22))' }}
          />
        </div>
      </div>

      {/* ── Bottom quick pills ── */}
      <div className="relative z-10 flex gap-2 sm:gap-3 px-4 sm:px-8 pb-4 sm:pb-6">
        {[
          { label: 'Belajar Huruf', icon: '🔤', href: '/belajar',  color: '#7c3aed', shadow: '#5b21b6' },
          { label: 'Belajar Menulis', icon: '✏️', href: '/menulis', color: '#d97706', shadow: '#92400e' },
          { label: 'Permainan',      icon: '🎮', href: '/tebak',   color: '#16a34a', shadow: '#14532d' },
          { label: 'Tentang',        icon: 'ℹ️', href: '/tentang', color: '#0891b2', shadow: '#0e7490' },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex-1 flex flex-col items-center justify-center gap-1.5 text-white font-extrabold py-3 px-2 rounded-2xl transition-all active:scale-95 hover:brightness-110"
            style={{ background: item.color, boxShadow: `0 5px 0 ${item.shadow}` }}
          >
            <span className="text-xl sm:text-2xl">{item.icon}</span>
            <span className="text-[11px] sm:text-xs text-center leading-tight">{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
