'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function TentangPage() {
  return (
    <div
      className="fixed inset-0 overflow-hidden flex flex-col select-none"
      style={{ background: 'linear-gradient(160deg, #dbeafe 0%, #bfdbfe 50%, #93c5fd 100%)' }}
    >
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      <div className="relative z-10 flex items-center gap-3 px-4 py-3"
        style={{ background: 'linear-gradient(90deg,#2563eb,#3b82f6)', boxShadow: '0 4px 0 #1d4ed8' }}>
        <Link
          href="/"
          className="w-9 h-9 bg-white/25 hover:bg-white/40 active:scale-95 rounded-full flex items-center justify-center text-white font-extrabold shadow transition-all"
        >
          ←
        </Link>
        <span className="flex-1 text-center text-white font-extrabold text-base sm:text-lg">Tentang Hurpin</span>
        <div className="w-9" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 gap-6 pb-6">
        <Image src="/assets/owl/owl_amazed.png" alt="owl" width={140} height={140} className="object-contain float drop-shadow-xl" />
        <div className="bg-white/95 rounded-3xl shadow-2xl p-6 max-w-sm text-center">
          <h1 className="text-2xl font-extrabold text-purple-700 mb-2">Hurpin</h1>
          <p className="text-gray-700 text-sm leading-relaxed mb-4">
            Platform belajar huruf interaktif untuk anak usia 4–7 tahun. Belajar sambil bermain dengan Hurpin!
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/belajar"
              className="bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-extrabold px-5 py-2.5 rounded-full shadow transition-all text-sm"
            >
              Mulai Belajar
            </Link>
            <Link
              href="/"
              className="bg-gray-100 hover:bg-gray-200 active:scale-95 text-gray-700 font-extrabold px-5 py-2.5 rounded-full shadow transition-all text-sm"
            >
              Beranda
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
