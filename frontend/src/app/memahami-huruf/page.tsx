'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function MemahamiHurufPage() {
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 pb-2 flex-shrink-0">
        <Link
          href="/"
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg shadow-xl transition-all active:scale-90 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', boxShadow: '0 5px 0 #b45309' }}
        >
          ←
        </Link>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-5 sm:px-8 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-xl shadow-xl flex items-center gap-2"
            style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', boxShadow: '0 6px 0 #d97706' }}
          >
            <Image src="/assets/icon/memahami_huruf.png" alt="memahami huruf" width={24} height={24} className="w-5 h-5 sm:w-6 sm:h-6" />
            Memahami Huruf
          </div>
        </div>

        <div className="w-10 sm:w-[52px]" />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 pb-8">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 lg:gap-10 w-full max-w-4xl">

          {/* Owl mascot */}
          <div className="flex-shrink-0 pointer-events-none">
            <Image
              src="/assets/owl/owl_learning_teach.png"
              alt="Hurpin Owl"
              width={360}
              height={360}
              className="object-contain drop-shadow-2xl w-[120px] h-[120px] sm:w-[280px] sm:h-[280px] lg:w-[360px] lg:h-[360px]"
              priority
              style={{ filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.18))' }}
            />
          </div>

          {/* Menu cards */}
          <div className="flex flex-col gap-5 sm:gap-6">
            {/* Mengenal Huruf */}
            <Link
              href="/memahami-huruf/mengenal"
              className="group relative flex items-center gap-4 sm:gap-6 bg-gradient-to-br from-purple-400 to-pink-400 text-white font-extrabold rounded-3xl transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl border-4 border-purple-200 p-5 sm:p-6 w-full max-w-md"
            >
              <div className="absolute inset-0 bg-white/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Image
                src="/assets/icon/mengenali_huruf.png"
                alt="Mengenal Huruf"
                width={100}
                height={100}
                className="object-contain relative z-10 transform group-hover:scale-110 transition-transform drop-shadow-md w-[70px] h-[70px] sm:w-[100px] sm:h-[100px]"
              />
              <div className="relative z-10 flex-1">
                <h2 className="text-xl sm:text-2xl mb-1">Mengenal Huruf</h2>
                <p className="text-sm sm:text-base opacity-90">Temukan huruf dalam grid 3x3</p>
              </div>
              <div className="relative z-10 text-2xl sm:text-3xl">→</div>
            </Link>

            {/* Belajar Menulis */}
            <Link
              href="/memahami-huruf/menulis"
              className="group relative flex items-center gap-4 sm:gap-6 bg-gradient-to-br from-yellow-400 to-orange-400 text-white font-extrabold rounded-3xl transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl border-4 border-yellow-200 p-5 sm:p-6 w-full max-w-md"
            >
              <div className="absolute inset-0 bg-white/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Image
                src="/assets/icon/menulis_kata.png"
                alt="Belajar Menulis"
                width={100}
                height={100}
                className="object-contain relative z-10 transform group-hover:scale-110 transition-transform drop-shadow-md w-[70px] h-[70px] sm:w-[100px] sm:h-[100px]"
              />
              <div className="relative z-10 flex-1">
                <h2 className="text-xl sm:text-2xl mb-1">Belajar Menulis</h2>
                <p className="text-sm sm:text-base opacity-90">Belajar menulis huruf dan kata</p>
              </div>
              <div className="relative z-10 text-2xl sm:text-3xl">→</div>
            </Link>

            {/* Belajar Membaca */}
            <Link
              href="/memahami-huruf/membaca"
              className="group relative flex items-center gap-4 sm:gap-6 bg-gradient-to-br from-orange-400 to-red-400 text-white font-extrabold rounded-3xl transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl border-4 border-orange-200 p-5 sm:p-6 w-full max-w-md"
            >
              <div className="absolute inset-0 bg-white/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Image
                src="/assets/icon/membaca_huruf.png"
                alt="Belajar Membaca"
                width={100}
                height={100}
                className="object-contain relative z-10 transform group-hover:scale-110 transition-transform drop-shadow-md w-[70px] h-[70px] sm:w-[100px] sm:h-[100px]"
              />
              <div className="relative z-10 flex-1">
                <h2 className="text-xl sm:text-2xl mb-1">Belajar Membaca</h2>
                <p className="text-sm sm:text-base opacity-90">Belajar membaca huruf dan kata</p>
              </div>
              <div className="relative z-10 text-2xl sm:text-3xl">→</div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
