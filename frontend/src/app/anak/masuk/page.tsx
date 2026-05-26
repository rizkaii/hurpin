'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { childLogin } from '@/lib/api';
import { setChildSession } from '@/lib/auth';

export default function ChildLoginPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await childLogin(name, code);
      setChildSession({
        id: res.child.id,
        name: res.child.name,
        age: res.child.age,
      });
      router.push('/');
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
        <h1 className="text-2xl font-extrabold text-purple-800 text-center mb-1">
          Halo, Adik! 👋
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          Masukkan nama dan kode unikmu untuk mulai belajar
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-extrabold text-purple-700 mb-1">Nama</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ketik namamu di sini"
              className="w-full px-4 py-3 rounded-2xl border-2 border-purple-200 focus:border-purple-500 focus:outline-none transition-colors font-bold text-lg"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold text-purple-700 mb-1">Kode Unik</label>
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
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-purple-700 hover:from-purple-600 hover:to-purple-800 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-2xl font-extrabold text-lg transition-all active:scale-95 border-b-4 border-purple-800 shadow-lg disabled:border-gray-500"
          >
            {loading ? '⏳ Tunggu ya...' : '🚀 Mulai Belajar!'}
          </button>
        </form>

        <div className="mt-4 text-center space-y-2">
          <Link
            href="/parent/login"
            className="block text-sm text-gray-400 hover:text-purple-600 font-bold"
          >
            👨‍👩‍👧 Saya Orang Tua
          </Link>
        </div>
      </div>

      {/* Info for parents */}
      <div className="mt-6 bg-yellow-50 rounded-2xl px-4 py-3 border-2 border-yellow-200 max-w-sm w-full">
        <p className="text-xs text-yellow-700 font-bold text-center">
          💡 Orang tua: Kode unik bisa dilihat di halaman &quot;Kelola Profil Anak&quot; setelah login
        </p>
      </div>
    </div>
  );
}
