'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getToken, isLoggedIn } from '@/lib/auth';
import { getChild, getQuizHistory, Child } from '@/lib/api';

export default function ChildDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [child, setChild] = useState<Child | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quizHistory, setQuizHistory] = useState<{ id: string; letter: string; is_correct: boolean; created_at: string }[]>([]);
  const [quizHistoryError, setQuizHistoryError] = useState('');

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

    getQuizHistory(token, id)
      .then((data) => {
        setQuizHistory(data);
      })
      .catch((err: unknown) => {
        setQuizHistoryError(err instanceof Error ? err.message : 'Gagal memuat riwayat kuis');
      });
  }, [id, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-purple-300 border-t-purple-600 rounded-full mx-auto mb-3"></div>
          <p className="text-sm font-bold text-purple-600">Memuat profil anak...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen px-4 pt-6">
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

  return (
    <div className="min-h-screen px-4 pt-6 pb-8">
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
            <p className="text-xs text-purple-600 font-bold">Kode Unik Anak</p>
            <p className="text-2xl font-extrabold text-purple-800 tracking-widest font-mono">{child.unique_code}</p>
            <p className="text-xs text-gray-400 mt-0.5">Gunakan kode ini + nama anak untuk masuk di halaman anak</p>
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

      {/* Quiz History Section */}
      {getToken() && (
        <div className="bg-white rounded-2xl p-5 border-2 border-purple-100 shadow-md">
          <h3 className="font-extrabold text-purple-800 text-lg mb-3">Riwayat Kuis</h3>
          {quizHistoryError ? (
            <p className="text-red-600 font-bold text-sm">{quizHistoryError}</p>
          ) : quizHistory.length === 0 ? (
            <p className="text-gray-500 font-bold text-sm">Belum ada riwayat kuis</p>
          ) : (
            <div className="space-y-2">
              {quizHistory.slice(0, 50).map((entry) => (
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
            </div>
          )}
        </div>
      )}
    </div>
  );
}
