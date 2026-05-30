'use client';

import { RefObject } from 'react';
import Image from 'next/image';
import TracingCanvas, { TracingCanvasHandle } from '@/components/TracingCanvas';
import { DrawState, LCase } from './_storage';
import { TracingToolbar } from './_TracingToolbar';

interface TracingViewProps {
  canvasRef: RefObject<TracingCanvasHandle | null>;
  letterCase: LCase;
  isNumberMode: boolean;
  currentGlyph: string;
  currentIndex: number;
  totalItems: number;
  drawState: DrawState;
  errorMsg: string;
  showStar: boolean;
  onBack: () => void;
  onSuccess: () => void;
  onError: (msg: string) => void;
  onClear: () => void;
  onCheck: () => void;
  onNext: () => void;
}

/** PANEL B — the actual letter-tracing screen. Composed of header, owl
 * speech bubble (desktop only), the canvas, and the action toolbar. */
export function TracingView({
  canvasRef,
  letterCase,
  isNumberMode,
  currentGlyph,
  currentIndex,
  totalItems,
  drawState,
  errorMsg,
  showStar,
  onBack,
  onSuccess,
  onError,
  onClear,
  onCheck,
  onNext,
}: TracingViewProps) {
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

  return (
    <div className="fixed inset-0 overflow-hidden flex flex-col select-none">
      {/* ── Header ── */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-2 sm:pt-4 pb-1 sm:pb-2 flex-shrink-0">
        <button
          onClick={onBack}
          className="flex items-center justify-center rounded-2xl text-white font-extrabold text-lg sm:text-xl shadow-xl transition-all active:scale-90 hover:brightness-110 w-10 h-10 sm:w-[52px] sm:h-[52px]"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
        >
          ←
        </button>

        <div className="relative flex items-center justify-center">
          <div
            className="px-5 sm:px-10 py-2 sm:py-3 rounded-2xl font-extrabold text-white text-base sm:text-2xl shadow-xl"
            style={{ background: 'linear-gradient(135deg,#fbbf24,#f59e0b)', boxShadow: '0 6px 0 #92400e', fontFamily: '"Fredoka", sans-serif' }}
          >
            Menulis: <span className="text-2xl sm:text-3xl">{currentGlyph}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className="text-xs font-extrabold text-white bg-purple-600/70 px-2.5 py-0.5 rounded-full">
            {currentIndex + 1} / {totalItems}
          </span>
        </div>
      </div>

      {/* ── Main ── */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-3 sm:px-6 gap-4 sm:gap-6 pb-3 sm:pb-5 overflow-hidden">
        {/* LEFT: Owl + speech bubble (desktop only) */}
        <div className="hidden md:flex flex-col items-center gap-3 flex-shrink-0">
          <div
            className={`relative bg-white rounded-3xl border-2 px-5 py-3 shadow-2xl font-extrabold text-base leading-snug text-center whitespace-pre-line transition-all ${bubbleColor}`}
            style={{ maxWidth: 180, fontFamily: '"Fredoka", sans-serif' }}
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

        {/* CENTER: hint + canvas + mobile toolbar */}
        <div className="flex flex-col items-center gap-2 sm:gap-3 w-full md:w-auto" style={{ maxWidth: '680px' }}>
          <p
            className="text-gray-600 font-bold text-sm sm:text-base tracking-wide"
            style={{ fontFamily: '"Fredoka", sans-serif' }}
          >
            Tulis huruf{' '}
            <span className="font-extrabold text-purple-700 text-lg sm:text-xl">{currentGlyph}</span>{' '}
            berikut!
          </p>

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
              letterCase={isNumberMode || letterCase === 'number' ? 'upper' : letterCase}
              onComplete={onSuccess}
              onError={onError}
            />
          </div>

          <TracingToolbar
            drawState={drawState}
            variant="mobile"
            onClear={onClear}
            onCheck={onCheck}
            onNext={onNext}
          />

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

        {/* RIGHT: desktop toolbar */}
        <TracingToolbar
          drawState={drawState}
          variant="desktop"
          onClear={onClear}
          onCheck={onCheck}
          onNext={onNext}
        />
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
