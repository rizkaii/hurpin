'use client';

import { DrawState } from './_storage';

interface TracingToolbarProps {
  drawState: DrawState;
  variant: 'mobile' | 'desktop';
  onClear: () => void;
  onCheck: () => void;
  onNext: () => void;
}

/** Three-action toolbar (clear, check, next). Layout differs between mobile
 * (horizontal pills under the canvas) and desktop (vertical column to the
 * right of the canvas). */
export function TracingToolbar({ drawState, variant, onClear, onCheck, onNext }: TracingToolbarProps) {
  const isDesktop = variant === 'desktop';

  const sharedSvg = (path: string) => (
    <svg width={isDesktop ? 32 : 22} height={isDesktop ? 32 : 22} viewBox="0 0 24 24" fill="white">
      <path d={path} />
    </svg>
  );

  const baseClass = isDesktop
    ? 'flex flex-col items-center justify-center gap-2 rounded-2xl text-white font-extrabold transition-all active:scale-95 hover:brightness-110 shadow-2xl'
    : 'flex items-center gap-2 rounded-2xl text-white font-extrabold transition-all active:scale-95 hover:brightness-110 shadow-xl px-5 py-3';

  const desktopButtonStyle = (gradient: string, shadow: string, height = 110): React.CSSProperties => ({
    background: gradient,
    boxShadow: shadow,
    width: 110,
    height,
    fontSize: 16,
    fontFamily: '"Fredoka", sans-serif',
  });

  const mobileButtonStyle = (gradient: string, shadow: string): React.CSSProperties => ({
    background: gradient,
    boxShadow: shadow,
    fontSize: 16,
    fontFamily: '"Fredoka", sans-serif',
  });

  return (
    <div className={isDesktop ? 'hidden md:flex flex-col gap-4 flex-shrink-0' : 'flex md:hidden gap-3 mt-2'}>
      <button
        onClick={onClear}
        title="hapus dan ulangi"
        className={baseClass}
        style={isDesktop
          ? desktopButtonStyle('linear-gradient(135deg,#92400e,#78350f)', '0 6px 0 #451a03')
          : mobileButtonStyle('linear-gradient(135deg,#92400e,#78350f)', '0 5px 0 #451a03')
        }
      >
        {sharedSvg('M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z')}
        ulangi
      </button>

      <button
        onClick={onCheck}
        disabled={drawState === 'success'}
        title="cek hasil tulisanmu"
        className={`${baseClass} disabled:opacity-50`}
        style={isDesktop
          ? desktopButtonStyle('linear-gradient(135deg,#166534,#15803d)', '0 6px 0 #14532d')
          : mobileButtonStyle('linear-gradient(135deg,#166534,#15803d)', '0 5px 0 #14532d')
        }
      >
        {sharedSvg('M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z')}
        cek
      </button>

      {drawState === 'success' && (
        <button
          onClick={onNext}
          className={baseClass}
          style={isDesktop
            ? desktopButtonStyle('linear-gradient(135deg,#7c3aed,#6d28d9)', '0 6px 0 #4c1d95', 88)
            : mobileButtonStyle('linear-gradient(135deg,#7c3aed,#6d28d9)', '0 5px 0 #4c1d95')
          }
        >
          <span className={isDesktop ? 'text-2xl' : 'text-lg'}>→</span>
          lanjut
        </button>
      )}
    </div>
  );
}
