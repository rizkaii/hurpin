'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getToken, isLoggedIn } from '@/lib/auth';
import { getChild, getQuizHistory, getGameStats, Child, QuizHistoryEntry, GameStat } from '@/lib/api';

// ── helpers ────────────────────────────────────────────────────────────────

function formatDuration(seconds: number): string {
  // Cap at 24 hours per day max — anything above 8 hours/day is suspicious
  // Clamp to max 30 days worth to guard against corrupt data
  const MAX_REASONABLE = 30 * 8 * 3600; // 30 days × 8h
  const clamped = Math.min(seconds, MAX_REASONABLE);
  if (clamped >= 3600) {
    const h = Math.floor(clamped / 3600);
    const m = Math.floor((clamped % 3600) / 60);
    return `${h}j ${m}m`;
  }
  if (clamped >= 60) return `${Math.floor(clamped / 60)} menit`;
  return `${clamped} detik`;
}

function calcLevel(stars: number): { level: number; title: string; emoji: string; next: number } {
  if (stars >= 100) return { level: 5, title: 'Ahli',       emoji: '🏆', next: 100 };
  if (stars >= 60)  return { level: 4, title: 'Mahir',      emoji: '💎', next: 100 };
  if (stars >= 30)  return { level: 3, title: 'Berkembang', emoji: '🌟', next: 60  };
  if (stars >= 10)  return { level: 2, title: 'Pemula',     emoji: '🌱', next: 30  };
  return              { level: 1, title: 'Baru Mulai',  emoji: '🐣', next: 10  };
}

interface Badge { id: string; emoji: string; label: string; desc: string; earned: boolean; }

function calcBadges(
  lettersTraced: number,
  stars: number,
  totalDuration: number,
  gamePlayed: number,
  quizCorrect: number,
  quizTotal: number,
): Badge[] {
  const accuracy = quizTotal > 0 ? quizCorrect / quizTotal : 0;
  return [
    { id: 'first-trace',   emoji: '✏️', label: 'Nulis Pertama', desc: 'Tulis 1 huruf',            earned: lettersTraced >= 1   },
    { id: 'writer5',       emoji: '📝', label: 'Rajin Nulis',   desc: 'Tulis 5 huruf',             earned: lettersTraced >= 5   },
    { id: 'alphabet',      emoji: '📚', label: 'Kuasai Alfabet',desc: 'Tulis semua huruf (26)',     earned: lettersTraced >= 26  },
    { id: 'star10',        emoji: '⭐', label: '10 Bintang',    desc: 'Kumpulkan 10 bintang',       earned: stars >= 10          },
    { id: 'star50',        emoji: '🌟', label: '50 Bintang',    desc: 'Kumpulkan 50 bintang',       earned: stars >= 50          },
    { id: 'gamer',         emoji: '🎮', label: 'Gamer Cilik',   desc: 'Main 5 game berbeda',        earned: gamePlayed >= 5      },
    { id: 'hour',          emoji: '⏰', label: '1 Jam Belajar', desc: 'Belajar total 1 jam',        earned: totalDuration >= 3600},
    { id: 'quiz-ace',      emoji: '🎯', label: 'Jago Kuis',     desc: 'Akurasi kuis ≥ 80%',         earned: quizTotal >= 5 && accuracy >= 0.8 },
  ];
}

// ── sub-components ────────────────────────────────────────────────────────

function StatCard({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className={`bg-white rounded-2xl p-3 border-2 ${color} shadow-sm flex flex-col items-center justify-center text-center`}>
      <p className="text-2xl font-extrabold text-gray-800 leading-none">{value}</p>
      <p className="text-[11px] text-gray-500 font-bold mt-1 leading-snug">{label}</p>
    </div>
  );
}

const TEMA_META: Record<string, { icon: string; label: string; color: string; border: string }> = {
  buah:           { icon: '🍎', label: 'Buah-buahan',  color: 'bg-red-50',    border: 'border-red-200'    },
  'tanaman-hias': { icon: '🌸', label: 'Tanaman Hias', color: 'bg-pink-50',   border: 'border-pink-200'   },
  'tanaman-sayur':{ icon: '🥦', label: 'Sayur-sayuran',color: 'bg-green-50',  border: 'border-green-200'  },
  'tanaman-pohon':{ icon: '🌳', label: 'Pohon-pohonan',color: 'bg-amber-50',  border: 'border-amber-200'  },
};

const MODE_META: Record<string, { icon: string; label: string }> = {
  mengenali: { icon: '👀', label: 'Mengenali' },
  memahami:  { icon: '🤔', label: 'Memahami'  },
  membaca:   { icon: '📖', label: 'Membaca'   },
};

const MINI_GAME_META: Record<string, { icon: string; label: string }> = {
  lengkapi:  { icon: '🧩', label: 'Lengkapi Kata'     },
  tebak:     { icon: '🔤', label: 'Tebak Huruf'       },
  gelembung: { icon: '🫧', label: 'Hitung Gelembung'  },
  kereta:    { icon: '🚂', label: 'Kereta Suku Kata'  },
};

function MiniGameRow({ g }: { g: GameStat }) {
  const meta = MINI_GAME_META[g.game_key];
  if (!meta) return null;
  const accuracy = g.total > 0 ? Math.round((g.correct / g.total) * 100) : 0;
  const played = g.total > 0;
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-gray-100 last:border-0">
      <span className="text-2xl w-8 text-center flex-shrink-0">{meta.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="font-extrabold text-sm text-gray-700 truncate">{meta.label}</span>
          <span className="text-xs font-bold text-yellow-600 flex-shrink-0 ml-2">⭐ {g.best_score}</span>
        </div>
        {played ? (
          <>
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-400 to-purple-600 rounded-full" style={{ width: `${accuracy}%` }} />
            </div>
            <p className="text-[10px] text-gray-400 font-bold mt-0.5">{g.correct}/{g.total} benar · {accuracy}%</p>
          </>
        ) : (
          <p className="text-[11px] text-gray-400 font-bold">Belum dimainkan</p>
        )}
      </div>
    </div>
  );
}

function TemaCard({ temaId, stats }: { temaId: string; stats: GameStat[] }) {
  const meta = TEMA_META[temaId];
  if (!meta) return null;
  const modes = ['mengenali', 'memahami', 'membaca'];
  const statMap = Object.fromEntries(stats.map(s => {
    const mode = s.game_key.replace(`tema-${temaId}-`, '');
    return [mode, s];
  }));
  const totalPlayed = stats.filter(s => s.total > 0).length;
  const totalBestScore = stats.reduce((sum, s) => sum + s.best_score, 0);

  return (
    <div className={`rounded-2xl border-2 ${meta.border} ${meta.color} p-4`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{meta.icon}</span>
          <span className="font-extrabold text-gray-800 text-sm">{meta.label}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs bg-white/60 rounded-full px-2 py-0.5 font-bold text-gray-600">{totalPlayed}/3 mode</span>
          {totalBestScore > 0 && <span className="text-xs font-bold text-yellow-600">⭐ {totalBestScore}</span>}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {modes.map(mode => {
          const g = statMap[mode];
          const modeMeta = MODE_META[mode];
          const played = g && g.total > 0;
          const accuracy = g && g.total > 0 ? Math.round((g.correct / g.total) * 100) : 0;
          return (
            <div key={mode} className={`rounded-xl p-2.5 text-center border ${played ? 'bg-white border-white/80 shadow-sm' : 'bg-white/40 border-transparent'}`}>
              <p className="text-lg">{modeMeta.icon}</p>
              <p className="text-[10px] font-extrabold text-gray-700 mt-0.5">{modeMeta.label}</p>
              {played ? (
                <>
                  <p className="text-sm font-extrabold text-yellow-600 mt-1">⭐ {g.best_score}</p>
                  <p className="text-[9px] text-gray-500 font-bold">{accuracy}%</p>
                </>
              ) : (
                <p className="text-[9px] text-gray-400 font-bold mt-1">Belum main</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── main page ─────────────────────────────────────────────────────────────

export default function ChildDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [child, setChild] = useState<Child | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quizHistory, setQuizHistory] = useState<QuizHistoryEntry[]>([]);
  const [quizHistoryTotal, setQuizHistoryTotal] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [gameStats, setGameStats] = useState<GameStat[]>([]);
  const [quizPage, setQuizPage] = useState(1);
  const QUIZ_LIMIT = 20;

  useEffect(() => {
    if (!isLoggedIn()) { router.push('/parent/login'); return; }
    const token = getToken()!;
    getChild(token, id).then(setChild).catch(e => setError(e instanceof Error ? e.message : 'Gagal')).finally(() => setLoading(false));
    getQuizHistory(token, id, 1, QUIZ_LIMIT).then(r => { setQuizHistory(r.data); setQuizHistoryTotal(r.total); }).catch(() => {});
    getGameStats(token, id).then(r => setGameStats(r.data)).catch(() => {});
  }, [id, router]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center"><div className="animate-spin w-10 h-10 border-4 border-purple-300 border-t-purple-600 rounded-full mx-auto mb-3" /><p className="text-sm font-bold text-purple-600">Memuat...</p></div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen px-4 pt-6">
      <div className="bg-white rounded-2xl p-6 border-2 border-red-200 shadow text-center">
        <p className="text-red-600 font-bold mb-4">{error}</p>
        <Link href="/parent/children" className="px-4 py-2 bg-purple-600 text-white rounded-2xl font-bold">← Kembali</Link>
      </div>
    </div>
  );

  if (!child) return null;

  const progress = child.progress;
  const lettersTraced  = progress?.letters_traced ?? [];
  const numbersTraced  = (progress as { numbers_traced?: string[] } & typeof progress)?.numbers_traced ?? [];
  const quizCorrect    = progress?.quiz_correct ?? 0;
  const quizTotal      = progress?.quiz_total ?? 0;
  const totalStars     = progress?.stars ?? 0;
  const lastActiveAt   = progress?.last_active_at;
  const totalDuration  = progress?.total_duration ?? 0;
  const lettersTracedCount = lettersTraced.length;
  const numbersTracedCount = numbersTraced.length;

  const { title: levelTitle, emoji: levelEmoji, next: levelNext } = calcLevel(totalStars);
  const levelPct = Math.min(Math.round((totalStars / levelNext) * 100), 100);

  // Kelompokkan game stats
  const miniGameStats = gameStats.filter(g => MINI_GAME_META[g.game_key]);
  const temaIds = ['buah', 'tanaman-hias', 'tanaman-sayur', 'tanaman-pohon'];
  const temaGroups = temaIds.map(tid => ({
    id: tid,
    stats: gameStats.filter(g => g.game_key.startsWith(`tema-${tid}-`)),
  })).filter(g => g.stats.some(s => s.total > 0));

  const uniqueGamesPlayed = gameStats.filter(g => g.total > 0).length;
  const badges = calcBadges(lettersTracedCount, totalStars, totalDuration, uniqueGamesPlayed, quizCorrect, quizTotal);
  const earnedBadges = badges.filter(b => b.earned);

  const loadMoreQuiz = async () => {
    const token = getToken(); if (!token) return;
    setLoadingMore(true);
    try {
      const r = await getQuizHistory(token, id, quizPage + 1, QUIZ_LIMIT);
      setQuizHistory(p => [...p, ...r.data]);
      setQuizPage(p => p + 1);
    } finally { setLoadingMore(false); }
  };

  return (
    <div className="min-h-screen bg-white relative z-10 shadow-none">
      <div className="max-w-lg mx-auto px-4 pt-5 pb-12 bg-gradient-to-b from-purple-50 to-white min-h-screen">

        {/* ── Header nav ── */}
        <div className="flex items-center justify-between mb-5">
          <Link href="/parent/children" className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow border-2 border-purple-200 text-purple-600 font-bold hover:bg-purple-50">←</Link>
          <h1 className="text-base font-extrabold text-purple-900">Laporan Anak</h1>
          <div className="w-9" />
        </div>

        {/* ── Hero card ── */}
        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl p-5 shadow-xl mb-5 text-white">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-4xl border-2 border-white/30 flex-shrink-0">
              {levelEmoji}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-extrabold text-xl leading-tight truncate">{child.name}</h2>
              <p className="text-purple-200 text-sm font-bold">{child.age} tahun · {levelTitle}</p>
              {lastActiveAt && (
                <p className="text-purple-300 text-[11px] font-bold mt-0.5">
                  Aktif {new Date(lastActiveAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                </p>
              )}
            </div>
          </div>
          {/* Level progress */}
          <div className="bg-white/20 rounded-full h-2.5 mb-1 overflow-hidden">
            <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${levelPct}%` }} />
          </div>
          <div className="flex justify-between text-[11px] font-bold text-purple-200">
            <span>⭐ {totalStars} bintang</span>
            <span>Target: {levelNext} bintang</span>
          </div>
        </div>

        {/* ── Stats grid 2×2 ── */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <StatCard value={`${lettersTracedCount}/26`} label="Huruf Ditulis"  color="border-green-200" />
          <StatCard value={`${numbersTracedCount}/10`} label="Angka Ditulis"  color="border-blue-200" />
          <StatCard
            value={quizTotal >= 5 ? `${Math.round(quizCorrect/quizTotal*100)}%` : quizTotal > 0 ? `${quizCorrect}/${quizTotal}` : '—'}
            label={quizTotal >= 5 ? "Akurasi Kuis" : "Jawaban Kuis"}
            color="border-purple-200"
          />
          <StatCard value={String(totalStars)} label="Total Bintang" color="border-yellow-200" />
        </div>

        {/* ── Detail huruf & angka ── */}
        {(lettersTracedCount > 0 || numbersTracedCount > 0) && (
          <div className="bg-white rounded-2xl p-4 border-2 border-green-100 shadow-sm mb-5">
            <h3 className="font-extrabold text-gray-800 text-sm mb-3">✏️ Yang Sudah Ditulis</h3>
            {numbersTracedCount > 0 && (
              <div className="mb-3">
                <p className="text-[11px] font-bold text-gray-500 mb-1.5">Angka ({numbersTracedCount}/10)</p>
                <div className="flex flex-wrap gap-1.5">
                  {['0','1','2','3','4','5','6','7','8','9'].map(d => (
                    <span key={d} className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-extrabold border-2 transition-all
                      ${numbersTraced.includes(d)
                        ? 'bg-blue-100 border-blue-400 text-blue-700'
                        : 'bg-gray-50 border-gray-200 text-gray-300'}`}>
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {lettersTracedCount > 0 && (
              <div>
                <p className="text-[11px] font-bold text-gray-500 mb-1.5">Huruf Kecil ({lettersTracedCount}/26)</p>
                <div className="flex flex-wrap gap-1">
                  {'abcdefghijklmnopqrstuvwxyz'.split('').map(l => (
                    <span key={l} className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-extrabold border
                      ${lettersTraced.includes(l)
                        ? 'bg-green-100 border-green-400 text-green-700'
                        : 'bg-gray-50 border-gray-200 text-gray-300'}`}>
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Badge pencapaian ── */}
        <div className="bg-white rounded-2xl p-4 border-2 border-yellow-100 shadow-sm mb-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-gray-800 text-sm">🏅 Pencapaian</h3>
            <span className="text-xs font-bold text-yellow-600 bg-yellow-50 rounded-full px-2 py-0.5">{earnedBadges.length}/{badges.length}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {badges.map(b => (
              <div key={b.id} className={`flex flex-col items-center text-center p-2 rounded-xl transition-all ${b.earned ? 'bg-yellow-50 border border-yellow-200' : 'opacity-30 grayscale'}`}>
                <span className="text-2xl">{b.emoji}</span>
                <p className="text-[9px] font-extrabold text-gray-700 mt-1 leading-tight">{b.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Mini games ── */}
        {miniGameStats.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border-2 border-purple-100 shadow-sm mb-5">
            <h3 className="font-extrabold text-gray-800 text-sm mb-1">🎮 Mini Games</h3>
            <p className="text-[11px] text-gray-400 font-bold mb-3">Lengkapi, Tebak, Gelembung, Kereta</p>
            {miniGameStats.map(g => <MiniGameRow key={g.game_key} g={g} />)}
          </div>
        )}

        {/* ── Permainan tema ── */}
        {temaGroups.length > 0 && (
          <div className="mb-5">
            <h3 className="font-extrabold text-gray-800 text-sm mb-3 px-1">🌿 Permainan Tema</h3>
            <div className="space-y-3">
              {temaGroups.map(g => <TemaCard key={g.id} temaId={g.id} stats={g.stats} />)}
            </div>
          </div>
        )}

        {/* ── Placeholder kalau belum ada game ── */}
        {miniGameStats.length === 0 && temaGroups.length === 0 && (
          <div className="bg-white rounded-2xl p-6 border-2 border-gray-100 shadow-sm mb-5 text-center">
            <p className="text-4xl mb-2">🎮</p>
            <p className="font-extrabold text-gray-600 text-sm">Belum ada data permainan</p>
            <p className="text-gray-400 text-xs mt-1">Ajak {child.name} untuk mulai bermain!</p>
          </div>
        )}

        {/* ── Riwayat kuis compact ── */}
        <div className="bg-white rounded-2xl p-4 border-2 border-purple-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-gray-800 text-sm">📝 Riwayat Kuis</h3>
            {quizHistoryTotal > 0 && <span className="text-xs font-bold text-gray-400">{quizHistoryTotal} total</span>}
          </div>
          {quizHistory.length === 0 ? (
            <p className="text-gray-400 text-xs font-bold text-center py-3">Belum ada riwayat kuis</p>
          ) : (
            <>
              {/* Summary bar — huruf paling sering salah */}
              {quizHistory.length > 0 && (() => {
                const wrongMap: Record<string, number> = {};
                quizHistory.forEach(e => { if (!e.is_correct) wrongMap[e.letter] = (wrongMap[e.letter] ?? 0) + 1; });
                const sorted = Object.entries(wrongMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
                if (sorted.length === 0) return null;
                return (
                  <div className="bg-red-50 rounded-xl p-3 border border-red-100 mb-3">
                    <p className="text-[11px] font-extrabold text-red-600 mb-2">⚠️ Huruf yang sering salah:</p>
                    <div className="flex gap-2 flex-wrap">
                      {sorted.map(([letter, count]) => (
                        <span key={letter} className="bg-white border border-red-200 rounded-lg px-2.5 py-1 text-sm font-extrabold text-red-700">
                          {letter.toUpperCase()} <span className="text-[10px] text-red-400">×{count}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })()}
              <div className="space-y-1.5">
                {quizHistory.map(e => (
                  <div key={e.id} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 bg-purple-100 rounded-lg flex items-center justify-center text-sm font-extrabold text-purple-700">{e.letter.toUpperCase()}</span>
                      <span className="text-sm">{e.is_correct ? '✅' : '❌'}</span>
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold">{new Date(e.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                  </div>
                ))}
              </div>
              {quizHistory.length < quizHistoryTotal && (
                <button onClick={loadMoreQuiz} disabled={loadingMore}
                  className="w-full py-2 mt-3 bg-purple-50 text-purple-600 rounded-xl font-bold text-xs hover:bg-purple-100 transition-all disabled:opacity-50">
                  {loadingMore ? '⏳ Memuat...' : `Lihat lebih banyak (${quizHistory.length}/${quizHistoryTotal})`}
                </button>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
}
