'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { childLogin } from '@/lib/api';
import { setChildSession, setToken, clearAllChildData } from '@/lib/auth';
import { initChildAutoSync, restoreProgressFromServer } from '@/lib/sync';
import { startSession } from '@/lib/progress';

export default function LinkChildPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await childLogin(name, code);
      // Wipe any leftover local data from a previous child/session before
      // establishing the new session, so progress never carries over.
      clearAllChildData();
      // Save token for auto-sync to work
      setToken(res.token);
      setChildSession({
        id: res.child.id,
        name: res.child.name,
        age: res.child.age,
      });
      // Restore this child's saved progress from the server FIRST, so the
      // child resumes where they left off. This must happen before auto-sync
      // starts, otherwise the first sync would overwrite the server with the
      // empty local state we just wiped.
      await restoreProgressFromServer();
      // Start session tracking and auto-sync
      startSession();
      initChildAutoSync();
      setSuccess(true);
      setTimeout(() => router.push('/'), 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Nama atau kode salah');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-purple-100 via-blue-50 to-yellow-50 -z-10" />

      {/* Owl mascot */}
      <div className="mb-4">
        <Image
          src="/assets/owl/owl_looking.png"
          alt="Hurpin Owl"
          width={120}
          height={120}
          className="object-contain drop-shadow-lg"
        />
      </div>

      {/* Card */}
      <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-purple-100 w-full max-w-sm">
        <h1 className="text-xl font-extrabold text-purple-800 text-center mb-1">
          🔗 Hubungkan ke Orang Tua
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          Masukkan nama kamu dan kode dari orang tua untuk mulai belajar
        </p>

        {success ? (
          <div className="text-center py-4">
            <p className="text-4xl mb-2">✅</p>
            <p className="font-extrabold text-green-600">Berhasil terhubung!</p>
            <p className="text-sm text-gray-500 mt-1">Progress akan disimpan ke akun orang tua</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-extrabold text-purple-700 mb-1">Nama Anak</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama kamu"
                className="w-full px-4 py-3 rounded-2xl border-2 border-purple-200 focus:border-purple-500 focus:outline-none transition-colors font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-extrabold text-purple-700 mb-1">Kode Orang Tua</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="6 digit kode dari orang tua"
                className="w-full px-4 py-3 rounded-2xl border-2 border-purple-200 focus:border-purple-500 focus:outline-none transition-colors font-bold text-lg tracking-widest text-center"
                required
                maxLength={6}
                inputMode="numeric"
                pattern="[0-9]*"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-2xl border-2 border-red-200 font-bold text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-2xl font-extrabold transition-all active:scale-95 border-b-4 border-purple-800 shadow-lg disabled:border-gray-500"
            >
              {loading ? '⏳ Menghubungkan...' : '🔗 Hubungkan'}
            </button>
          </form>
        )}

        <div className="mt-4 text-center">
          <Link
            href="/"
            className="text-sm text-purple-500 hover:text-purple-700 font-bold"
          >
            ← Kembali Belajar
          </Link>
        </div>
      </div>

      {/* Info */}
      <div className="mt-6 bg-yellow-50 rounded-2xl px-4 py-3 border-2 border-yellow-200 max-w-sm w-full">
        <p className="text-xs text-yellow-700 font-bold text-center">
          💡 Ini opsional! Kamu tetap bisa belajar tanpa menghubungkan. Hubungkan kalau orang tua ingin melihat progressmu.
        </p>
      </div>
    </div>
  );
}
