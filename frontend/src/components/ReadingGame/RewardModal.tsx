'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface RewardModalProps {
  show: boolean;
  stars: number;
  totalWords: number;
  onNext: () => void;
  onFinish: () => void;
  isLast: boolean;
}

export default function RewardModal({ show, stars, totalWords, onNext, onFinish, isLast }: RewardModalProps) {
  if (!show) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
        onClick={isLast ? onFinish : onNext}
      >
        {/* Confetti particles */}
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl pointer-events-none"
            initial={{ x: `${30 + Math.random() * 40}%`, y: '50%', scale: 0 }}
            animate={{
              x: `${Math.random() * 100}%`,
              y: `${Math.random() * 100}%`,
              scale: [0, 1.5, 0],
              rotate: Math.random() * 360,
            }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          >
            {['⭐', '🎉', '✨', '🌟', '💫'][i % 5]}
          </motion.div>
        ))}

        <motion.div
          initial={{ scale: 0.5, rotate: -5 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="bg-white rounded-3xl shadow-2xl border-4 border-yellow-300 px-8 py-8 text-center max-w-xs mx-4"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-5xl mb-3">🎊</p>
          <p className="font-extrabold text-2xl text-gray-800 mb-2">Kamu Hebat!</p>
          <p className="font-bold text-gray-500 text-sm mb-4">
            {totalWords} kata berhasil dibaca!
          </p>

          {/* Stars earned */}
          <div className="flex justify-center gap-2 mb-6">
            {Array.from({ length: stars }).map((_, i) => (
              <motion.span
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.15 + 0.3, type: 'spring', stiffness: 300 }}
                className="text-4xl"
              >
                ⭐
              </motion.span>
            ))}
          </div>

          <div className="flex gap-3 justify-center">
            {!isLast && (
              <button
                onClick={onNext}
                className="px-6 py-3 rounded-2xl text-white font-extrabold text-base shadow-xl active:scale-95 transition-all"
                style={{ background: 'linear-gradient(135deg,#22c55e,#16a34a)', boxShadow: '0 5px 0 #14532d' }}
              >
                Lanjut! →
              </button>
            )}
            <button
              onClick={onFinish}
              className="px-6 py-3 rounded-2xl text-white font-extrabold text-base shadow-xl active:scale-95 transition-all"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', boxShadow: '0 5px 0 #4c1d95' }}
            >
              {isLast ? 'Selesai! 🏆' : 'Menu'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
