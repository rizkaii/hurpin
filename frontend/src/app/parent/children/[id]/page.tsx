'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getToken, isLoggedIn } from '@/lib/auth';
import { getChild, getQuizHistory, getGameStats, Child, QuizHistoryEntry, GameStat } from '@/lib/api';

export default function ChildDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [child, setChild] = useState<Child | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quizHistory, setQuizHistory] = useState<QuizHistoryEntry[]>([]);
  const [quizHistoryError, setQuizHistoryError] = useState('');
  const [quizPage, setQuizPage] = useState(1);
  const [quizHistoryTotal, setQuizHistoryTotal] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [gameStats, setGameStats] = useState<GameStat[]>([]);
  const QUIZ_LIMIT = 50;

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push('/parent/login');
      return;
    }

    const token = getToken()!;

    getChild(token, id)
      .then((data) => {
        setChild(data);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Gagal memuat data anak');
      })
      .finally(() => {
        setLoading(false);
      });

    getQuizHistory(token, id, 1, QUIZ_LIMIT)
      .then((response) => {
        setQuizHistory(response.data);
        setQuizHistoryTotal(response.total);
      })
      .catch((err: unknown) => {
        setQuizHistoryError(err instanceof Error ? err.message : 'Gagal memuat riwayat kuis');
      });

    getGameStats(token, id)
      .then((response) => {
        setGameStats(response.data);
      })
      .catch(() => {
        // Non-critical: dashboard still works without per-game stats
      });
  }, [id, router]);

  if (loading) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-purple-300 border-t-purple-600 rounded-full mx-auto mb-3"></div>
          <p className="text-sm font-bold text-purple-600">Memuat profil anak...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative z-10 min-h-screen px-4 pt-6">
        <div className="bg-white rounded-2xl p-6 border-2 border-red-200 shadow-md text-center">
          <p className="text-red-600 font-bold mb-4">{error}</p>
          <Link
            href="/parent/children"
            className="inline-block px-4 py-2 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-700 transition-all"
          >
            ← Kembali ke Daftar Anak
          </Link>
        </div>
      </div>
    );
  }

  if (!child) return null;

  const progress = child.progress;
  const lettersLearnedCount = progress?.letters_learned?.length ?? 0;
  const lettersTracedCount = progress?.letters_traced?.length ?? 0;
  const quizCorrect = progress?.quiz_correct ?? 0;
  const quizTotal = progress?.quiz_total ?? 0;
  const totalStars = progress?.stars ?? 0;
  const lastActiveAt = progress?.last_active_at;
  const totalDurationSec = progress?.total_duration ?? 0;

  const loadMoreQuiz = async () => {
    const token = getToken();
    if (!token) return;
    setLoadingMore(true);
    try {
      const nextPage = quizPage + 1;
      const response = await getQuizHistory(token, id, nextPage, QUIZ_LIMIT);
      setQuizHistory((prev) => [...prev, ...response.data]);
      setQuizPage(nextPage);
    } catch (err: unknown) {
      setQuizHistoryError(err instanceof Error ? err.message : 'Gagal memuat lebih banyak');
    } finally {
      setLoadingMore(false);
    }
  };

  const formatDuration = (seconds: number): string => {
    if (seconds >= 3600) {
      const hours = Math.floor(seconds / 3600);
      const mins = Math.floor((seconds % 3600) / 60);
      return `${hours} jam ${mins} menit`;
    }
    if (seconds >= 60) {
      return `${Math.floor(seconds / 60)} menit`;
    }
    return `${seconds} detik`;
  };

  return (
    <div className="relative z-10 h-screen px-4 pt-6 pb-8 overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <Link
          href="/parent/children"
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md border-2 border-purple-200 text-purple-600 font-bold hover:bg-purple-50 transition-all"
        >
          ←
        </Link>
        <h1 className="text-lg font-extrabold text-purple-900">Detail Anak</h1>
        <div className="w-10" />
      </div>

      {/* Child Profile Card */}
      <div className="bg-white rounded-2xl p-5 border-2 border-purple-100 shadow-md mb-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center text-3xl border-2 border-purple-300">
            👶
          </div>
          <div className="flex-1">
            <h2 className="font-extrabold text-purple-800 text-xl">{child.name}</h2>
            <p className="text-sm text-gray-500 font-bold">{child.age} tahun</p>
          </div>
        </div>
        {child.unique_code && (
          <div className="mt-3 bg-purple-50 rounded-xl px-4 py-2 border border-purple-200">
            <p className="text-xs text-purple-600 font-bold">Cara Masuk di Perangkat Anak</p>
            <p className="text-sm text-gray-600 mt-1">Gunakan nama <span className="font-extrabold text-purple-800">{child.name}</span> + kode orang tua di halaman &quot;Hubungkan&quot;</p>
          </div>
        )}
      </div>

      {/* Progress Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white rounded-2xl p-4 border-2 border-blue-200 shadow-md">
          <p className="text-3xl font-extrabold text-blue-500">{lettersLearnedCount}</p>
          <p className="text-xs text-gray-500 mt-1 font-bold">Huruf Dipelajari</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border-2 border-green-200 shadow-md">
          <p className="text-3xl font-extrabold text-green-500">{lettersTracedCount}</p>
          <p className="text-xs text-gray-500 mt-1 font-bold">Huruf Ditulis</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border-2 border-purple-200 shadow-md">
          <p className="text-3xl font-extrabold text-purple-500">{quizCorrect}/{quizTotal}</p>
          <p className="text-xs text-gray-500 mt-1 font-bold">Akurasi Kuis</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border-2 border-yellow-200 shadow-md">
          <p className="text-3xl font-extrabold text-yellow-500">⭐ {totalStars}</p>
          <p className="text-xs text-gray-500 mt-1 font-bold">Total Bintang</p>
        </div>
      </div>

      {/* Activity Tracking */}
      <div className="bg-white rounded-2xl p-5 border-2 border-purple-100 shadow-md mb-4">
        <h3 className="font-extrabold text-purple-800 text-lg mb-3">Aktivitas Belajar</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-purple-50 rounded-xl p-3 border border-purple-200">
            <p className="text-xs text-gray-500 font-bold">Terakhir Aktif</p>
            <p className="text-sm font-extrabold text-purple-700 mt-1">
              {lastActiveAt
                ? new Date(lastActiveAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'Belum ada data'}
            </p>
          </div>
          <div className="bg-blue-50 rounded-xl p-3 border border-blue-200">
            <p className="text-xs text-gray-500 font-bold">Total Waktu Belajar</p>
            <p className="text-sm font-extrabold text-blue-700 mt-1">
              {totalDurationSec > 0 ? formatDuration(totalDurationSec) : 'Belum ada data'}
            </p>
          </div>
        </div>
      </div>

      {/* Per-Game Stats Section */}
      <div className="bg-white rounded-2xl p-5 border-2 border-purple-100 shadow-md mb-4">
        <h3 className="font-extrabold text-purple-800 text-lg mb-3">Progres per Permainan</h3>
        {gameStats.length === 0 ? (
          <p className="text-gray-500 font-bold text-sm">Belum ada data permainan</p>
        ) : (
          <div className="space-y-3">
            {gameStats.map((g) => {
              const accuracy = g.total > 0 ? Math.round((g.correct / g.total) * 100) : 0;
              const icon =
                g.game_key === 'lengkapi' ? '🧩'
                : g.game_key === 'tebak' ? '🔤'
                : g.game_key === 'gelembung' ? '🫧'
                : g.game_key === 'kereta' ? '🚂'
                : g.game_key.includes('buah') ? '🍎'
                : g.game_key.includes('tanaman-hias') ? '🌸'
                : g.game_key.includes('tanaman-sayur') ? '🥦'
                : g.game_key.includes('tanaman-pohon') ? '🌳'
                : '🎮';
              // Group tema games under a section, skip unplayed ones to keep dashboard clean
              const isTema = g.game_key.startsWith('tema-');
              if (isTema && g.total === 0) return null;
              return (
                <div key={g.game_key} className={`rounded-xl p-3 border ${isTema ? 'bg-green-50 border-green-200' : 'bg-purple-50 border-purple-200'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{icon}</span>
                      <span className={`font-extrabold text-sm ${isTema ? 'text-green-800' : 'text-purple-800'}`}>{g.label}</span>
                    </div>
                    <span className="text-xs font-bold text-yellow-600">⭐ {g.best_score}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-gray-500 mb-1">
                    <span>Benar {g.correct}/{g.total}</span>
                    <span>{accuracy}%</span>
                  </div>
                  <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-gray-100">
                    <div
                      className={`h-full rounded-full transition-all ${isTema ? 'bg-gradient-to-r from-green-400 to-emerald-600' : 'bg-gradient-to-r from-purple-400 to-purple-600'}`}
                      style={{ width: `${accuracy}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quiz History Section */}
      {getToken() && (
        <div className="bg-white rounded-2xl p-5 border-2 border-purple-100 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-purple-800 text-lg">Riwayat Kuis</h3>
            {quizHistoryTotal > 0 && (
              <span className="text-xs font-bold text-gray-400">{quizHistoryTotal} total</span>
            )}
          </div>
          {quizHistoryError ? (
            <p className="text-red-600 font-bold text-sm">{quizHistoryError}</p>
          ) : quizHistory.length === 0 ? (
            <p className="text-gray-500 font-bold text-sm">Belum ada riwayat kuis</p>
          ) : (
            <div className="space-y-2">
              {quizHistory.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-lg font-extrabold text-purple-700">
                      {entry.letter.toUpperCase()}
                    </span>
                    <span className="text-lg">{entry.is_correct ? '✅' : '❌'}</span>
                  </div>
                  <span className="text-xs text-gray-400 font-bold">
                    {new Date(entry.created_at).toLocaleDateString('id-ID')}
                  </span>
                </div>
              ))}
              {/* Load more button */}
              {quizHistory.length < quizHistoryTotal && (
                <button
                  onClick={loadMoreQuiz}
                  disabled={loadingMore}
                  className="w-full py-2 mt-2 bg-purple-50 text-purple-600 rounded-xl font-bold text-sm hover:bg-purple-100 transition-all disabled:opacity-50"
                >
                  {loadingMore ? '⏳ Memuat...' : `Muat lebih banyak (${quizHistory.length}/${quizHistoryTotal})`}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
