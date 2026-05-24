'use client';

import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getAllLetters } from '@/lib/letters';
import { markLetterTraced } from '@/lib/progress';
import { speakLetter } from '@/lib/sound';
import TracingCanvas, { TracingCanvasHandle } from '@/components/TracingCanvas';
import { Letter } from '@/lib/types';

type View = 'select' | 'draw' | 'complete';
type LCase = 'lower' | 'upper';
type State = 'idle' | 'error' | 'success';

const MENULIS_LOWER_KEY = 'hurpin_menulis_lower';
const MENULIS_UPPER_KEY = 'hurpin_menulis_upper';

function getStorageKey(lc: LCase): string {
  return lc === 'lower' ? MENULIS_LOWER_KEY : MENULIS_UPPER_KEY;
}

function loadIndex(lc: LCase): number {
  if (typeof window === 'undefined') return 0;
  try {
    const stored = localStorage.getItem(getStorageKey(lc));
    if (!stored) return 0;
    const idx = parseInt(stored, 10);
    return isNaN(idx) ? 0 : idx;
  } catch {
    return 0;
  }
}

function saveIndex(lc: LCase, index: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(getStorageKey(lc), index.toString());
}

function resetIndex(lc: LCase): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(getStorageKey(lc));
}

export default function MenulisPage() {
  const [view, setView] = useState<View>('select');
  const [letterCase, setLetterCase] = useState<LCase>('lower');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [drawState, setDrawState] = useState<State>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [showStar, setShowStar] = useState(false);

  const canvasRef = useRef<TracingCanvasHandle>(null);
  const allLetters = getAllLetters();
  const current = allLetters[currentIndex];

  // Persist current position whenever it changes
  useEffect(() => {
    if (view === 'draw') {
      saveIndex(letterCase, currentIndex);
    }
  }, [currentIndex, letterCase, view]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const startMode = (lc: LCase) => {
    const savedIdx = loadIndex(lc);
    setLetterCase(lc);
    setCurrentIndex(savedIdx);
    setDrawState('idle');
    setView('draw');
  };

  const handleSuccess = () => {
    markLetterTraced(current.letter as Letter);
    speakLetter(current.letter as Letter);
    setDrawState('success');
    setShowStar(true);
    setTimeout(() => setShowStar(false), 1800);
  };

  const handleError = (msg: string) => {
    setDrawState('error');
    setErrorMsg(msg);
    setTimeout(() => setDrawState('idle'), 2800);
  };

  const handleClear = () => {
    canvasRef.current?.clear();
    setDrawState('idle');
    setErrorMsg('');
  };

  const handleCheck = () => {
    canvasRef.current?.check();
  };

  const goNext = () => {
    const next = currentIndex + 1;
    if (next >= allLetters.length) {
      // All letters completed — show completion screen
      resetIndex(letterCase);
      setView('complete');
    } else {
      setCurrentIndex(next);
      setDrawState('idle');
      setErrorMsg('');
      canvasRef.current?.clear();
    }
  };

  const owlSrc = drawState === 'success'
    ? '/assets/owl/owl_amazed.png'
    : '/assets/owl/owl_draw_teach.png';

  const speechMsg =
    drawState === 'success' ? '🎉 Luar biasa!\nBagus sekali!' :
      drawState === 'error' ? errorMsg :
        'Ikuti arah\npanahnya ya!';

  const bubbleColor =
    drawState === 'success' ? 'border-green-400 text-green-700' :
      drawState === 'error' ? 'border-red-400   text-red-600' :
        'border-purple-200 text-gray-700';

  // ════════════════════════════════════════════════════════════════════════════
  // PANEL A — Case selection screen
  // ════════════════════════════════════════════════════════════════════════════
  if (view === 'select') {
    return (
      <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
        <div className="absolute inset-0 z-0">
          <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
        </div>

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-4 pb-2 flex-shrink-0">
          <Link
            href="/"
            className="w-13 h-13 flex items-center justify-center rounded-2xl text-white font-extrabold text-2xl shadow-xl transition-all active:scale-90 hover:brightness-110"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95', width: 52, height: 52 }}
          >
            ←
          </Link>

          <div className="relative flex items-center justify-center">
            <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
            <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
            <div
              className="px-10 py-3 rounded-2xl font-extrabold text-white text-xl sm:text-2xl shadow-xl"
              style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', boxShadow: '0 6px 0 #92400e', fontFamily: '"Nunito", sans-serif' }}
            >
              Belajar Menulis
            </div>
          </div>

          <Image src="/assets/logo.png" alt="hurpin" width={90} height={36} className="object-contain" />
        </div>

        {/* Owl + cards */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-6 gap-8 pb-8">
          {/* Owl */}
          <div className="hidden sm:flex flex-col items-center gap-3 flex-shrink-0">
            <div
              className="bg-white/90 rounded-3xl border-2 border-purple-200 px-5 py-3 shadow-2xl font-extrabold text-gray-700 text-center text-base"
              style={{ fontFamily: '"Nunito", sans-serif' }}
            >
              Mau latihan<br />huruf apa?
              <div className="absolute translate-y-full bottom-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b-2 border-r-2 border-purple-200 rotate-45 mt-1" />
            </div>
            <Image
              src="/assets/owl/owl_draw_teach.png"
              alt="owl"
              width={220}
              height={220}
              className="object-contain drop-shadow-2xl"
              style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.22))' }}
              priority
            />
          </div>

          {/* Two choice cards */}
          <div className="flex flex-col gap-5 flex-shrink-0">
            <p className="text-center font-extrabold text-blue text-lg sm:text-xl drop-shadow-lg"
              style={{ fontFamily: '"Nunito", sans-serif' }}>
              Pilih jenis huruf yang ingin dipelajari:
            </p>

            <div className="flex gap-5 justify-center">
              {/* Lowercase */}
              <button
                onClick={() => startMode('lower')}
                className="group bg-white hover:bg-yellow-50 active:scale-95 rounded-3xl shadow-2xl border-4 border-yellow-300 transition-all p-6 sm:p-8 flex flex-col items-center gap-3"
                style={{ boxShadow: '0 8px 0 #d97706', minWidth: 180 }}
              >
                <span
                  className="text-purple-700 font-extrabold leading-none select-none"
                  style={{ fontSize: 80, fontFamily: '"Nunito", sans-serif' }}
                >
                  a
                </span>
                <span className="font-extrabold text-gray-700 text-base">Huruf Kecil</span>
                <span className="text-xs text-gray-500 font-semibold">a - z</span>
                {loadIndex('lower') > 0 && (
                  <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                    Lanjut huruf {allLetters[loadIndex('lower')]?.letter ?? 'a'} ({loadIndex('lower') + 1}/{allLetters.length})
                  </span>
                )}
                <div
                  className="mt-1 px-5 py-2 rounded-full text-white font-extrabold text-sm"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 3px 0 #4c1d95' }}
                >
                  {loadIndex('lower') > 0 ? 'Lanjut!' : 'Pilih!'}
                </div>
              </button>

              {/* Uppercase */}
              <button
                onClick={() => startMode('upper')}
                className="group bg-white hover:bg-blue-50 active:scale-95 rounded-3xl shadow-2xl border-4 border-blue-300 transition-all p-6 sm:p-8 flex flex-col items-center gap-3"
                style={{ boxShadow: '0 8px 0 #2563eb', minWidth: 180 }}
              >
                <span
                  className="text-blue-700 font-extrabold leading-none select-none"
                  style={{ fontSize: 80, fontFamily: '"Nunito", sans-serif' }}
                >
                  A
                </span>
                <span className="font-extrabold text-gray-700 text-base">Huruf Kapital</span>
                <span className="text-xs text-gray-500 font-semibold">A - Z</span>
                {loadIndex('upper') > 0 && (
                  <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                    Lanjut huruf {allLetters[loadIndex('upper')]?.letter.toUpperCase() ?? 'A'} ({loadIndex('upper') + 1}/{allLetters.length})
                  </span>
                )}
                <div
                  className="mt-1 px-5 py-2 rounded-full text-white font-extrabold text-sm"
                  style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', boxShadow: '0 3px 0 #1e3a8a' }}
                >
                  {loadIndex('upper') > 0 ? 'Lanjut!' : 'Pilih!'}
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  // PANEL C — Completion screen (all letters done)
  // ════════════════════════════════════════════════════════════════════════════
  if (view === 'complete') {
    const caseLabel = letterCase === 'upper' ? 'Huruf Kapital' : 'Huruf Kecil';
    return (
      <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
        <div className="absolute inset-0 z-0">
          <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6 px-6">
          {/* Celebration */}
          <div className="text-[6rem] drop-shadow-2xl" style={{ animation: 'pop 0.3s ease-out' }}>🎉</div>

          <Image
            src="/assets/owl/owl_amazed.png"
            alt="owl"
            width={200}
            height={200}
            className="object-contain drop-shadow-2xl"
            priority
          />

          <div
            className="bg-white/95 rounded-3xl border-4 border-yellow-300 px-8 py-6 shadow-2xl text-center"
            style={{ maxWidth: 420, fontFamily: '"Nunito", sans-serif' }}
          >
            <h2 className="text-2xl font-extrabold text-purple-700 mb-2">Hebat Sekali! 🌟</h2>
            <p className="text-gray-700 font-bold text-base">
              Kamu sudah menyelesaikan semua {caseLabel}!
            </p>
          </div>

          <div className="flex gap-4">
            {/* Reset — mulai ulang dari awal */}
            <button
              onClick={() => {
                resetIndex(letterCase);
                setCurrentIndex(0);
                setDrawState('idle');
                setView('draw');
              }}
              className="px-6 py-3 rounded-2xl text-white font-extrabold text-base transition-all active:scale-95 hover:brightness-110 shadow-xl"
              style={{
                background: 'linear-gradient(135deg,#f59e0b,#d97706)',
                boxShadow: '0 5px 0 #92400e',
                fontFamily: '"Nunito", sans-serif',
              }}
            >
              🔄 Ulangi dari Awal
            </button>

            {/* Kembali ke pilihan */}
            <button
              onClick={() => { setView('select'); }}
              className="px-6 py-3 rounded-2xl text-white font-extrabold text-base transition-all active:scale-95 hover:brightness-110 shadow-xl"
              style={{
                background: 'linear-gradient(135deg,#7c3aed,#6d28d9)',
                boxShadow: '0 5px 0 #4c1d95',
                fontFamily: '"Nunito", sans-serif',
              }}
            >
              ← Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  // PANEL B — Tracing screen
  // ════════════════════════════════════════════════════════════════════════════
  const displayGlyph = letterCase === 'upper'
    ? current.letter.toUpperCase()
    : current.letter.toLowerCase();

  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      <div className="absolute inset-0 z-0">
        <Image src="/assets/background.png" alt="bg" fill className="object-cover object-bottom" priority />
      </div>

      {/* ── Header ── */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-4 pb-2 flex-shrink-0">
        <button
          onClick={() => { setView('select'); setDrawState('idle'); }}
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-xl shadow-xl transition-all active:scale-90 hover:brightness-110"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95', width: 52, height: 52 }}
        >
          ←
        </button>

        <div className="relative flex items-center justify-center">
          <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
          <div
            className="px-10 py-3 rounded-2xl font-extrabold text-white text-xl sm:text-2xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', boxShadow: '0 6px 0 #92400e', fontFamily: '"Nunito", sans-serif' }}
          >
            Belajar Menulis
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <Image src="/assets/logo.png" alt="hurpin" width={90} height={36} className="object-contain" />
          <span className="text-xs font-extrabold text-white bg-purple-600/70 px-2.5 py-0.5 rounded-full">
            {currentIndex + 1} / {allLetters.length}
          </span>
        </div>
      </div>

      {/* ── Main ── */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 gap-4 sm:gap-6 pb-5">

        {/* LEFT: Owl */}
        <div className="flex flex-col items-center gap-2 flex-shrink-0">
          {/* Speech bubble */}
          <div
            className={`relative bg-white rounded-3xl border-2 px-4 py-3 shadow-2xl font-extrabold text-sm sm:text-base leading-snug text-center whitespace-pre-line transition-all ${bubbleColor}`}
            style={{ maxWidth: 175, fontFamily: '"Nunito", sans-serif' }}
          >
            {speechMsg}
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-5 h-5 bg-white border-b-2 border-r-2 border-current rotate-45" />
          </div>

          <Image
            src={owlSrc}
            alt="owl"
            width={210}
            height={210}
            className="object-contain drop-shadow-2xl transition-all duration-300"
            style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.22))' }}
            priority
          />
        </div>

        {/* CENTER: Canvas card */}
        <div className="flex-1 flex flex-col items-center gap-3" style={{ maxWidth: 600 }}>
          <div
            className="w-full bg-white rounded-3xl overflow-hidden shadow-2xl relative"
            style={{
              border: '5px solid #fbbf24',
              boxShadow: '0 8px 0 #d97706, 0 14px 36px rgba(0,0,0,0.18)',
            }}
          >
            <div className="w-full" style={{ aspectRatio: '27/20' }}>
              <TracingCanvas
                ref={canvasRef}
                letter={current.letter as Letter}
                letterCase={letterCase}
                onComplete={handleSuccess}
                onError={handleError}
              />
            </div>
          </div>

          {/* Hint text */}
          <p
            className="text-gray-500 font-bold text-sm sm:text-base tracking-wide"
            style={{ fontFamily: '"Nunito", sans-serif' }}
          >
            tulis huruf{' '}
            <span className="font-extrabold text-purple-700 text-xl">
              {displayGlyph}
            </span>{' '}
            berikut!
          </p>
        </div>

        {/* RIGHT: Buttons */}
        <div className="flex flex-col gap-4 flex-shrink-0">
          {/* Ulangi */}
          <button
            onClick={handleClear}
            title="Hapus dan ulangi"
            className="flex flex-col items-center justify-center gap-2 rounded-2xl text-white font-extrabold transition-all active:scale-95 hover:brightness-110 shadow-2xl"
            style={{
              background: 'linear-gradient(135deg,#92400e,#78350f)',
              boxShadow: '0 6px 0 #451a03',
              width: 108, height: 108,
              fontSize: 14,
              fontFamily: '"Nunito", sans-serif',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
              <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
            </svg>
            Ulangi
          </button>

          {/* Cek */}
          <button
            onClick={handleCheck}
            disabled={drawState === 'success'}
            title="Cek hasil tulisanmu"
            className="flex flex-col items-center justify-center gap-2 rounded-2xl text-white font-extrabold transition-all active:scale-95 hover:brightness-110 shadow-2xl disabled:opacity-50"
            style={{
              background: 'linear-gradient(135deg,#166534,#15803d)',
              boxShadow: '0 6px 0 #14532d',
              width: 108, height: 108,
              fontSize: 14,
              fontFamily: '"Nunito", sans-serif',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
            Cek
          </button>

          {/* Lanjut — ONLY shows after success */}
          {drawState === 'success' && (
            <button
              onClick={goNext}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl text-white font-extrabold transition-all active:scale-95 hover:brightness-110 shadow-2xl"
              style={{
                background: 'linear-gradient(135deg,#7c3aed,#6d28d9)',
                boxShadow: '0 6px 0 #4c1d95',
                width: 108, height: 84,
                fontSize: 14,
                fontFamily: '"Nunito", sans-serif',
                animation: 'pop 0.3s ease-out',
              }}
            >
              <span className="text-2xl">→</span>
              Lanjut
            </button>
          )}
        </div>
      </div>

      {/* Star overlay */}
      {showStar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="text-[9rem] drop-shadow-2xl" style={{ animation: 'pop 0.3s ease-out' }}>⭐</div>
        </div>
      )}
    </div>
  );
}
