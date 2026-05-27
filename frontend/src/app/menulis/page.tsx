'use client';

import { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getAllLetters } from '@/lib/letters';
import { markLetterTraced } from '@/lib/progress';
import { speakLetter } from '@/lib/sound';
import { triggerSync } from '@/lib/sync';
import TracingCanvas, { TracingCanvasHandle } from '@/components/TracingCanvas';
import { Letter } from '@/lib/types';

type View = 'select' | 'draw' | 'complete';
type LCase = 'lower' | 'upper' | 'number';
type State = 'idle' | 'error' | 'success';

const MENULIS_LOWER_KEY = 'hurpin_menulis_lower';
const MENULIS_UPPER_KEY = 'hurpin_menulis_upper';
const MENULIS_NUMBER_KEY = 'hurpin_menulis_number';

// Data angka 0-9
const numberList = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function getStorageKey(lc: LCase): string {
  if (lc === 'number') return MENULIS_NUMBER_KEY;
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
  const [savedLower, setSavedLower] = useState(0);
  const [savedUpper, setSavedUpper] = useState(0);
  const [savedNumber, setSavedNumber] = useState(0);

  const canvasRef = useRef<TracingCanvasHandle>(null);
  const allLetters = getAllLetters();

  // Current glyph depends on mode
  const isNumberMode = letterCase === 'number';
  const totalItems = isNumberMode ? numberList.length : allLetters.length;
  const currentGlyph = isNumberMode ? numberList[currentIndex] : (letterCase === 'upper' ? allLetters[currentIndex]?.letter.toUpperCase() : allLetters[currentIndex]?.letter);
  const currentLetter = isNumberMode ? numberList[currentIndex] : allLetters[currentIndex]?.letter;

  // Load saved indices on client only
  useEffect(() => {
    setSavedLower(loadIndex('lower'));
    setSavedUpper(loadIndex('upper'));
    setSavedNumber(loadIndex('number'));
  }, []);

  // Persist current position whenever it changes
  useEffect(() => {
    if (view === 'draw') {
      saveIndex(letterCase, currentIndex);
      if (letterCase === 'lower') setSavedLower(currentIndex);
      else if (letterCase === 'upper') setSavedUpper(currentIndex);
      else setSavedNumber(currentIndex);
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
    if (!isNumberMode) {
      markLetterTraced(currentLetter as Letter);
    }
    speakLetter(currentGlyph);
    setDrawState('success');
    setShowStar(true);
    setTimeout(() => setShowStar(false), 1800);
    triggerSync();
  };

  const handleError = (msg: string) => {
    setDrawState('error');
    setErrorMsg(msg);
    setTimeout(() => setDrawState('idle'), 4500);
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
    if (next >= totalItems) {
      // All items completed — show completion screen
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
      drawState === 'error' ? 'border-red-400 text-red-600' :
        'border-purple-200 text-gray-700';

  const displayGlyph = currentGlyph;

  // ════════════════════════════════════════════════════════════════════════════
  // PANEL A — Case selection screen
  // ════════════════════════════════════════════════════════════════════════════
  if (view === 'select') {
    return (
      <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
        <div className="absolute inset-0 z-0">
          <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
            <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
          </video>
        </div>

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-3 sm:pt-4 pb-2 flex-shrink-0">
          <Link
            href="/"
            className="w-11 h-11 sm:w-13 sm:h-13 flex items-center justify-center rounded-2xl text-white font-extrabold text-xl sm:text-2xl shadow-xl transition-all active:scale-90 hover:brightness-110"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
          >
            ←
          </Link>

          <div className="relative flex items-center justify-center">
            <span className="absolute -top-3 -left-5 text-yellow-300 text-lg pointer-events-none">✦</span>
            <span className="absolute -top-3 -right-5 text-yellow-300 text-lg pointer-events-none">✦</span>
            <div
              className="px-6 sm:px-10 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-lg sm:text-2xl shadow-xl"
              style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', boxShadow: '0 6px 0 #92400e', fontFamily: '"Nunito", sans-serif' }}
            >
              Belajar Menulis
            </div>
          </div>

          <Image src="/assets/logo.png" alt="hurpin" width={90} height={36} className="object-contain hidden sm:block" />
          <div className="sm:hidden w-11" />
        </div>

        {/* Owl + cards */}
        <div className="relative z-10 flex-1 flex flex-col sm:flex-row items-center justify-center px-4 sm:px-6 gap-4 sm:gap-8 pb-6 sm:pb-8">
          {/* Owl */}
          <div className="flex flex-col items-center gap-2 sm:gap-3 flex-shrink-0">
            <div
              className="bg-white/90 rounded-3xl border-2 border-purple-200 px-4 sm:px-5 py-2 sm:py-3 shadow-2xl font-extrabold text-gray-700 text-center text-sm sm:text-base"
              style={{ fontFamily: '"Nunito", sans-serif' }}
            >
              Mau latihan<br />huruf apa?
            </div>
            <Image
              src="/assets/owl/owl_draw_teach.png"
              alt="owl"
              width={220}
              height={220}
              className="object-contain drop-shadow-2xl w-[160px] h-[160px] sm:w-[220px] sm:h-[220px]"
              style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.22))' }}
              priority
            />
          </div>

          {/* Two choice cards */}
          <div className="flex flex-col gap-3 sm:gap-5 flex-shrink-0">
            <p className="text-center font-extrabold text-gray-800 text-sm sm:text-xl drop-shadow-lg"
              style={{ fontFamily: '"Nunito", sans-serif' }}>
              Pilih jenis huruf yang ingin dipelajari:
            </p>

            <div className="flex gap-4 sm:gap-5 justify-center flex-wrap">
              {/* Angka */}
              <button
                onClick={() => startMode('number')}
                className="group bg-white hover:bg-green-50 active:scale-95 rounded-3xl shadow-2xl border-4 border-green-300 transition-all p-5 sm:p-8 flex flex-col items-center gap-2 sm:gap-3"
                style={{ boxShadow: '0 8px 0 #16a34a', minWidth: 140 }}
              >
                <span
                  className="text-green-700 font-extrabold leading-none select-none text-6xl sm:text-[80px]"
                  style={{ fontFamily: '"Nunito", sans-serif' }}
                >
                  1
                </span>
                <span className="font-extrabold text-gray-700 text-sm sm:text-base">Angka</span>
                <span className="text-xs text-gray-500 font-semibold">0 - 9</span>
                {savedNumber > 0 && (
                  <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                    Lanjut angka {numberList[savedNumber] ?? '0'} ({savedNumber + 1}/{numberList.length})
                  </span>
                )}
                <div
                  className="mt-1 px-4 sm:px-5 py-2 rounded-full text-white font-extrabold text-xs sm:text-sm"
                  style={{ background: 'linear-gradient(135deg,#16a34a,#15803d)', boxShadow: '0 3px 0 #14532d' }}
                >
                  {savedNumber > 0 ? 'Lanjut!' : 'Pilih!'}
                </div>
              </button>

              {/* Lowercase */}
              <button
                onClick={() => startMode('lower')}
                className="group bg-white hover:bg-yellow-50 active:scale-95 rounded-3xl shadow-2xl border-4 border-yellow-300 transition-all p-5 sm:p-8 flex flex-col items-center gap-2 sm:gap-3"
                style={{ boxShadow: '0 8px 0 #d97706', minWidth: 140 }}
              >
                <span
                  className="text-purple-700 font-extrabold leading-none select-none text-6xl sm:text-[80px]"
                  style={{ fontFamily: '"Nunito", sans-serif' }}
                >
                  a
                </span>
                <span className="font-extrabold text-gray-700 text-sm sm:text-base">Huruf Kecil</span>
                <span className="text-xs text-gray-500 font-semibold">a - z</span>
                {savedLower > 0 && (
                  <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                    Lanjut huruf {allLetters[savedLower]?.letter ?? 'a'} ({savedLower + 1}/{allLetters.length})
                  </span>
                )}
                <div
                  className="mt-1 px-4 sm:px-5 py-2 rounded-full text-white font-extrabold text-xs sm:text-sm"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 3px 0 #4c1d95' }}
                >
                  {savedLower > 0 ? 'Lanjut!' : 'Pilih!'}
                </div>
              </button>

              {/* Uppercase */}
              <button
                onClick={() => startMode('upper')}
                className="group bg-white hover:bg-blue-50 active:scale-95 rounded-3xl shadow-2xl border-4 border-blue-300 transition-all p-5 sm:p-8 flex flex-col items-center gap-2 sm:gap-3"
                style={{ boxShadow: '0 8px 0 #2563eb', minWidth: 140 }}
              >
                <span
                  className="text-blue-700 font-extrabold leading-none select-none text-6xl sm:text-[80px]"
                  style={{ fontFamily: '"Nunito", sans-serif' }}
                >
                  A
                </span>
                <span className="font-extrabold text-gray-700 text-sm sm:text-base">Huruf Kapital</span>
                <span className="text-xs text-gray-500 font-semibold">A - Z</span>
                {savedUpper > 0 && (
                  <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
                    Lanjut huruf {allLetters[savedUpper]?.letter.toUpperCase() ?? 'A'} ({savedUpper + 1}/{allLetters.length})
                  </span>
                )}
                <div
                  className="mt-1 px-4 sm:px-5 py-2 rounded-full text-white font-extrabold text-xs sm:text-sm"
                  style={{ background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', boxShadow: '0 3px 0 #1e3a8a' }}
                >
                  {savedUpper > 0 ? 'Lanjut!' : 'Pilih!'}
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
  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      <div className="absolute inset-0 z-0">
        <video autoPlay loop muted playsInline className="w-full h-full object-cover object-bottom">
          <source src="/assets/vid/background_vid.mp4" type="video/mp4" />
        </video>
      </div>

      {/* ── Header ── */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-2 sm:pt-4 pb-1 sm:pb-2 flex-shrink-0">
        <button
          onClick={() => { setView('select'); setDrawState('idle'); }}
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg sm:text-xl shadow-xl transition-all active:scale-90 hover:brightness-110 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
        >
          ←
        </button>

        <div className="relative flex items-center justify-center">
          <div
            className="px-5 sm:px-10 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-2xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', boxShadow: '0 6px 0 #92400e', fontFamily: '"Nunito", sans-serif' }}
          >
            Menulis: <span className="text-2xl sm:text-3xl">{displayGlyph}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className="text-xs font-extrabold text-white bg-purple-600/70 px-2.5 py-0.5 rounded-full">
            {currentIndex + 1} / {totalItems}
          </span>
        </div>
      </div>

      {/* ── Main — responsive layout ── */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-3 sm:px-6 gap-4 sm:gap-6 pb-3 sm:pb-5 overflow-hidden">

        {/* LEFT: Owl — mengecil di medium, hilang di mobile kecil */}
        <div className="hidden md:flex flex-col items-center gap-3 flex-shrink-0">
          <div
            className={`relative bg-white rounded-3xl border-2 px-5 py-3 shadow-2xl font-extrabold text-base leading-snug text-center whitespace-pre-line transition-all ${bubbleColor}`}
            style={{ maxWidth: 180, fontFamily: '"Nunito", sans-serif' }}
          >
            {speechMsg}
          </div>
          <Image
            src={owlSrc}
            alt="owl"
            width={320}
            height={320}
            className="object-contain drop-shadow-2xl transition-all duration-300 w-[180px] h-[180px] lg:w-[320px] lg:h-[320px]"
            style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.22))' }}
            priority
          />
        </div>

        {/* CENTER: Canvas — dominan, di tengah */}
        <div className="flex flex-col items-center gap-2 sm:gap-3 w-full md:w-auto" style={{ maxWidth: '680px' }}>
          {/* Hint text */}
          <p
            className="text-gray-600 font-bold text-sm sm:text-base tracking-wide"
            style={{ fontFamily: '"Nunito", sans-serif' }}
          >
            Tulis huruf{' '}
            <span className="font-extrabold text-purple-700 text-lg sm:text-xl">
              {displayGlyph}
            </span>{' '}
            berikut!
          </p>

          {/* Canvas container — 4:3, responsive: full width di mobile, fixed height di desktop */}
          <div
            className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl relative w-full md:w-auto"
            style={{
              border: '4px solid #fbbf24',
              boxShadow: '0 8px 0 #d97706, 0 14px 36px rgba(0,0,0,0.18)',
              aspectRatio: '4/3',
            }}
          >
            <TracingCanvas
              ref={canvasRef}
              letter={currentGlyph}
              letterCase={isNumberMode ? 'upper' : letterCase}
              onComplete={handleSuccess}
              onError={handleError}
            />
          </div>

          {/* Buttons — muncul di bawah canvas pada layar kecil (< md) */}
          <div className="flex md:hidden gap-3 mt-2">
            <button
              onClick={handleClear}
              className="flex items-center gap-2 rounded-2xl text-white font-extrabold transition-all active:scale-95 hover:brightness-110 shadow-xl px-5 py-3"
              style={{
                background: 'linear-gradient(135deg,#92400e,#78350f)',
                boxShadow: '0 5px 0 #451a03',
                fontSize: 14,
                fontFamily: '"Nunito", sans-serif',
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
              </svg>
              Ulangi
            </button>

            <button
              onClick={handleCheck}
              disabled={drawState === 'success'}
              className="flex items-center gap-2 rounded-2xl text-white font-extrabold transition-all active:scale-95 hover:brightness-110 shadow-xl disabled:opacity-50 px-5 py-3"
              style={{
                background: 'linear-gradient(135deg,#166534,#15803d)',
                boxShadow: '0 5px 0 #14532d',
                fontSize: 14,
                fontFamily: '"Nunito", sans-serif',
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
              </svg>
              Cek
            </button>

            {drawState === 'success' && (
              <button
                onClick={goNext}
                className="flex items-center gap-2 rounded-2xl text-white font-extrabold transition-all active:scale-95 hover:brightness-110 shadow-xl px-5 py-3"
                style={{
                  background: 'linear-gradient(135deg,#7c3aed,#6d28d9)',
                  boxShadow: '0 5px 0 #4c1d95',
                  fontSize: 14,
                  fontFamily: '"Nunito", sans-serif',
                }}
              >
                <span className="text-lg">→</span>
                Lanjut
              </button>
            )}
          </div>

          {/* Mobile: feedback notification */}
          <div className="md:hidden">
            {drawState !== 'idle' && (
              <div
                className={`font-extrabold px-5 py-2.5 rounded-2xl text-center border-2 text-sm ${
                  drawState === 'success'
                    ? 'bg-green-100 text-green-700 border-green-300'
                    : 'bg-red-100 text-red-600 border-red-300'
                }`}
              >
                {drawState === 'success' ? '🎉 Luar biasa! Bagus sekali!' : `❌ ${errorMsg}`}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Buttons — muncul di desktop (md+) */}
        <div className="hidden md:flex flex-col gap-4 flex-shrink-0">
          {/* Ulangi */}
          <button
            onClick={handleClear}
            title="Hapus dan ulangi"
            className="flex flex-col items-center justify-center gap-2 rounded-2xl text-white font-extrabold transition-all active:scale-95 hover:brightness-110 shadow-2xl"
            style={{
              background: 'linear-gradient(135deg,#92400e,#78350f)',
              boxShadow: '0 6px 0 #451a03',
              width: 110, height: 110,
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
              width: 110, height: 110,
              fontSize: 14,
              fontFamily: '"Nunito", sans-serif',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
            </svg>
            Cek
          </button>

          {/* Lanjut — hanya muncul setelah success */}
          {drawState === 'success' && (
            <button
              onClick={goNext}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl text-white font-extrabold transition-all active:scale-95 hover:brightness-110 shadow-2xl"
              style={{
                background: 'linear-gradient(135deg,#7c3aed,#6d28d9)',
                boxShadow: '0 6px 0 #4c1d95',
                width: 110, height: 88,
                fontSize: 14,
                fontFamily: '"Nunito", sans-serif',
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
          <div className="text-[7rem] sm:text-[9rem] drop-shadow-2xl" style={{ animation: 'pop 0.3s ease-out' }}>⭐</div>
        </div>
      )}
    </div>
  );
}
