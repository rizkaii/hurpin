'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getProgress as getLocalProgress, resetProgress, mergeProgress, saveProgress } from '@/lib/progress';
import { GameProgress, Letter } from '@/lib/types';
import { isLoggedIn, getToken, getActiveChildId, logout, getUser, setUser } from '@/lib/auth';
import { getProgress as getRemoteProgress, syncProgress, getMe, ProgressData } from '@/lib/api';

export default function ParentPage() {
  const router = useRouter();
  const [progress, setProgress] = useState<GameProgress | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [userName, setUserName] = useState<string | null>(null);
  const [loadingRemote, setLoadingRemote] = useState(false);

  useEffect(() => {
    setProgress(getLocalProgress());
    setLoggedIn(isLoggedIn());

    // Load cached user name from localStorage
    const cachedUser = getUser();
    if (cachedUser) {
      setUserName(cachedUser.name);
    }

    // Refresh user profile from backend
    if (isLoggedIn()) {
      const token = getToken();
      if (token) {
        getMe(token)
          .then((data) => {
            setUser({ id: data.id, email: data.email, name: data.name });
            setUserName(data.name);
          })
          .catch((err: unknown) => {
            // Detect 401 errors by checking for token-related error messages from backend
            const message = err instanceof Error ? err.message.toLowerCase() : '';
            const isAuthError = message.includes('token') || message.includes('unauthorized');
            if (isAuthError) {
              logout();
              router.push('/parent/login');
            }
            // On other errors: retain existing local user data, continue displaying dashboard
          });

        // Bidirectional progress sync: fetch remote and merge with local
        const childId = getActiveChildId();
        if (childId) {
          setLoadingRemote(true);
          getRemoteProgress(token, childId)
            .then((remoteData) => {
              const localProgress = getLocalProgress();
              const merged = mergeProgress(localProgress, remoteData);
              // Check if merged differs from local
              const isDifferent =
                merged.quizCorrect !== localProgress.quizCorrect ||
                merged.quizTotal !== localProgress.quizTotal ||
                merged.stars !== localProgress.stars ||
                merged.lettersLearned.length !== localProgress.lettersLearned.length ||
                merged.lettersTraced.length !== localProgress.lettersTraced.length ||
                !merged.lettersLearned.every((l) => localProgress.lettersLearned.includes(l)) ||
                !merged.lettersTraced.every((l) => localProgress.lettersTraced.includes(l));

              if (isDifferent) {
                saveProgress(merged);
              }
              setProgress(merged);
            })
            .catch(() => {
              setSyncMessage('❌ Gagal mengambil progress dari server');
            })
            .finally(() => {
              setLoadingRemote(false);
            });
        }
      }
    }
  }, [router]);

  const handleSync = async () => {
    const token = getToken();
    const childId = getActiveChildId();
    if (!token || !childId || !progress) return;

    setSyncing(true);
    setSyncMessage('');
    try {
      const data: ProgressData = {
        letters_learned: progress.lettersLearned,
        letters_traced: progress.lettersTraced,
        quiz_correct: progress.quizCorrect,
        quiz_total: progress.quizTotal,
        stars: progress.stars,
      };
      await syncProgress(token, childId, data);
      setSyncMessage('✅ Progress berhasil disinkronkan!');
    } catch (err: unknown) {
      setSyncMessage(`❌ Gagal sync: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = () => {
    logout();
    setLoggedIn(false);
  };

  if (!progress) return null;

  if (loadingRemote) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-purple-300 border-t-purple-600 rounded-full mx-auto mb-3"></div>
          <p className="text-sm font-bold text-purple-600">Mengambil progress dari server...</p>
        </div>
      </div>
    );
  }

  const learnedPercent = Math.round((progress.lettersLearned.length / 26) * 100);
  const tracedPercent = Math.round((progress.lettersTraced.length / 26) * 100);
  const quizAccuracy = progress.quizTotal > 0
    ? Math.round((progress.quizCorrect / progress.quizTotal) * 100)
    : 0;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-5 pb-3 sm:px-6">
        <Link
          href="/"
          className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md border-2 border-purple-200 text-purple-600 font-bold hover:bg-purple-50 transition-all flex-shrink-0"
        >
          ←
        </Link>
        <div
          className="flex-1 text-center py-2 rounded-2xl font-extrabold text-white text-base shadow-lg"
          style={{ background: 'linear-gradient(90deg, #7C3AED, #A855F7)' }}
        >
          Portal Orang Tua
        </div>
        <div className="w-9 flex-shrink-0" />
      </div>

      {/* Hero banner */}
      <div className="mx-3 sm:mx-4 bg-gradient-to-r from-purple-600 to-purple-500 rounded-3xl px-5 py-4 mb-4 shadow-xl flex items-center justify-between">
        <div>
          <p className="text-white/80 text-xs font-bold">Dashboard</p>
          <h2 className="text-white font-extrabold text-xl">Hebat! Kamu semakin pintar!</h2>
        </div>
        <Image src="/assets/owl/owl_amazed.png" alt="owl" width={70} height={70} className="object-contain" />
      </div>

      <div className="px-3 sm:px-4 space-y-4">
        {/* Auth Section */}
        <div className="bg-white rounded-2xl p-4 border-2 border-purple-100 shadow-md">
          {loggedIn ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="text-sm font-bold text-gray-700">
                  {userName ? `Halo, ${userName}` : 'Terhubung ke server'}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSync}
                  disabled={syncing}
                  className="px-3 py-1.5 bg-purple-600 text-white rounded-full text-xs font-bold hover:bg-purple-700 disabled:bg-gray-300 transition-all border-b-2 border-purple-800"
                >
                  {syncing ? '⏳ Syncing...' : '🔄 Sync'}
                </button>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-bold hover:bg-gray-200 transition-all"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Login untuk sync progress ke cloud</span>
              <Link
                href="/parent/login"
                className="px-3 py-1.5 bg-purple-600 text-white rounded-full text-xs font-bold hover:bg-purple-700 transition-all border-b-2 border-purple-800"
              >
                Login
              </Link>
            </div>
          )}
          {syncMessage && (
            <p className="text-sm mt-2 font-bold text-center">{syncMessage}</p>
          )}
        </div>

        {/* Progress Belajar + Pencapaian */}
        <div className="grid grid-cols-2 gap-3">
          {/* Progress circle */}
          <div className="bg-white rounded-2xl p-4 border-2 border-purple-100 shadow-md flex flex-col items-center gap-2">
            <p className="text-xs font-bold text-gray-500">Progress Belajar</p>
            <div className="relative w-20 h-20">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="32" fill="none" stroke="#EDE9FE" strokeWidth="8" />
                <circle
                  cx="40" cy="40" r="32" fill="none"
                  stroke="#7C3AED" strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 32}`}
                  strokeDashoffset={`${2 * Math.PI * 32 * (1 - learnedPercent / 100)}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-extrabold text-purple-700">{learnedPercent}%</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 text-center">
              Kamu sudah belajar {progress.lettersLearned.length} dari 26 materi
            </p>
          </div>

          {/* Pencapaian */}
          <div className="bg-white rounded-2xl p-4 border-2 border-purple-100 shadow-md">
            <p className="text-xs font-bold text-gray-500 mb-3">Pencapaian</p>
            <div className="flex justify-around">
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center text-xl border-2 border-yellow-300">⭐</div>
                <span className="text-xs text-gray-500 text-center leading-tight">Rajin<br/>Belajar</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl border-2 border-blue-300">📖</div>
                <span className="text-xs text-gray-500 text-center leading-tight">Pintar<br/>Huruf</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-xl border-2 border-orange-300">🏆</div>
                <span className="text-xs text-gray-500 text-center leading-tight">Hebat</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 border-2 border-yellow-200 shadow-md">
            <p className="text-3xl font-extrabold text-yellow-500">⭐ {progress.stars}</p>
            <p className="text-xs text-gray-500 mt-1 font-bold">Total Bintang</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border-2 border-blue-200 shadow-md">
            <p className="text-3xl font-extrabold text-blue-500">{progress.lettersLearned.length}</p>
            <p className="text-xs text-gray-500 mt-1 font-bold">Huruf Dipelajari</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border-2 border-green-200 shadow-md">
            <p className="text-3xl font-extrabold text-green-500">{progress.lettersTraced.length}</p>
            <p className="text-xs text-gray-500 mt-1 font-bold">Huruf Ditulis</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border-2 border-purple-200 shadow-md">
            <p className="text-3xl font-extrabold text-purple-500">{quizAccuracy}%</p>
            <p className="text-xs text-gray-500 mt-1 font-bold">Akurasi Kuis</p>
          </div>
        </div>

        {/* Progress Bars */}
        <div className="bg-white rounded-2xl p-4 border-2 border-purple-100 shadow-md space-y-4">
          <h3 className="font-extrabold text-purple-800 text-sm">Detail Progress</h3>

          {[
            { label: 'Belajar Huruf', percent: learnedPercent, color: 'from-blue-400 to-blue-600' },
            { label: 'Menulis Huruf', percent: tracedPercent, color: 'from-green-400 to-green-600' },
            { label: 'Kuis Tebak Huruf', percent: quizAccuracy, color: 'from-purple-400 to-purple-600' },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-bold text-gray-700">{item.label}</span>
                <span className="text-xs font-bold text-gray-500">{item.percent}%</span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                <div
                  className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-700`}
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Koleksi Stiker */}
        <div className="bg-white rounded-2xl p-4 border-2 border-purple-100 shadow-md">
          <h3 className="font-extrabold text-purple-800 text-sm mb-3">Koleksi Stiker</h3>
          <div className="flex gap-3 flex-wrap">
            {['🦉', '⭐', '✏️', '🎓', '❓'].map((sticker, i) => (
              <div
                key={i}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border-2 ${
                  i < 3
                    ? 'bg-yellow-50 border-yellow-300 shadow-sm'
                    : 'bg-gray-100 border-gray-200 opacity-40'
                }`}
              >
                {sticker}
              </div>
            ))}
          </div>
        </div>

        {/* Letters learned */}
        <div className="bg-white rounded-2xl p-4 border-2 border-purple-100 shadow-md">
          <h3 className="font-extrabold text-purple-800 text-sm mb-3">Huruf yang sudah dipelajari</h3>
          <div className="flex flex-wrap gap-1.5">
            {'abcdefghijklmnopqrstuvwxyz'.split('').map((letter) => (
              <span
                key={letter}
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold uppercase
                  ${progress.lettersLearned.includes(letter as Letter)
                    ? 'bg-purple-100 text-purple-700 border-2 border-purple-300'
                    : 'bg-gray-100 text-gray-400 border-2 border-gray-200'
                  }
                `}
              >
                {letter}
              </span>
            ))}
          </div>
        </div>

        {/* Children management */}
        <Link
          href="/parent/children"
          className="flex items-center justify-between bg-white rounded-2xl px-4 py-3 border-2 border-purple-100 shadow-md hover:bg-purple-50 transition-all"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">👶</span>
            <span className="text-sm font-bold text-purple-700">Kelola Profil Anak</span>
          </div>
          <span className="text-purple-400 font-bold">→</span>
        </Link>

        {/* Reset button */}
        <button
          onClick={() => {
            if (confirm('Yakin ingin reset semua progress?')) {
              resetProgress();
              setProgress(getLocalProgress());
            }
          }}
          className="w-full py-3 bg-red-50 text-red-500 rounded-2xl font-bold hover:bg-red-100 transition-all border-2 border-red-200"
        >
          🗑️ Reset Progress
        </button>

        <div className="h-4" />
      </div>
    </div>
  );
}
