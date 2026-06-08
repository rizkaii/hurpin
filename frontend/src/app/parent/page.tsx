'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { isLoggedIn, getToken, logout, getUser, setUser } from '@/lib/auth';
import { getMe, getChildren, deleteChild, Child } from '@/lib/api';

export default function ParentPage() {
  const router = useRouter();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState<string | null>(null);
  const [parentCode, setParentCode] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Child | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push('/parent/login');
      return;
    }

    const cachedUser = getUser();
    if (cachedUser) {
      setUserName(cachedUser.name);
    }

    const token = getToken()!;

    // Fetch user profile (includes parent_code)
    getMe(token)
      .then((data) => {
        setUser({ id: data.id, email: data.email, name: data.name });
        setUserName(data.name);
        setParentCode(data.parent_code);
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message.toLowerCase() : '';
        const isAuthError = message.includes('token') || message.includes('unauthorized');
        if (isAuthError) {
          logout();
          router.push('/parent/login');
        }
      });

    // Fetch children
    loadChildren(token);
  }, [router]);

  useEffect(() => {
    document.documentElement.classList.add('allow-scroll');
    document.body.classList.add('allow-scroll');
    return () => {
      document.documentElement.classList.remove('allow-scroll');
      document.body.classList.remove('allow-scroll');
    };
  }, []);

  const loadChildren = async (token?: string) => {
    const t = token || getToken()!;
    try {
      const data = await getChildren(t);
      setChildren(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const token = getToken()!;
      await deleteChild(token, deleteTarget.id);
      setChildren((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: unknown) {
      setDeleteTarget(null);
      setError(err instanceof Error ? err.message : 'Gagal menghapus');
    } finally {
      setDeleting(false);
    }
  };

  const copyCode = () => {
    if (parentCode) {
      navigator.clipboard.writeText(parentCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-purple-300 border-t-purple-600 rounded-full mx-auto mb-3"></div>
          <p className="text-sm font-bold text-purple-600">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 min-h-screen pb-10">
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
        <button
          onClick={() => { logout(); router.push('/parent/login'); }}
          className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md border-2 border-gray-200 text-gray-500 font-bold hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all flex-shrink-0"
          title="Logout"
        >
          ⏻
        </button>
      </div>

      {/* Welcome banner */}
      <div className="mx-3 sm:mx-4 bg-gradient-to-r from-purple-600 to-purple-500 rounded-3xl px-5 py-4 mb-4 shadow-xl flex items-center justify-between">
        <div>
          <p className="text-white/80 text-xs font-bold">Selamat datang,</p>
          <h2 className="text-white font-extrabold text-xl">{userName || 'Orang Tua'}</h2>
        </div>
        <Image src="/assets/owl/owl_amazed.png" alt="owl" width={70} height={70} className="object-contain" />
      </div>

      <div className="px-3 sm:px-4 space-y-4">
        {/* Parent Code Card */}
        <div className="bg-white rounded-2xl p-5 border-2 border-purple-100 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-extrabold text-purple-800 text-sm">Kode Orang Tua</h3>
            <button
              onClick={copyCode}
              className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-bold hover:bg-purple-200 transition-all"
            >
              {codeCopied ? '✅ Tersalin!' : '📋 Salin'}
            </button>
          </div>
          <div className="bg-purple-50 rounded-xl px-4 py-3 border border-purple-200 text-center">
            <p className="text-3xl font-extrabold text-purple-800 tracking-[0.3em] font-mono">
              {parentCode || '------'}
            </p>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Berikan kode ini ke anak. Anak cukup masukkan nama + kode ini untuk mulai belajar.
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-2xl border-2 border-red-200 font-bold">{error}</p>
        )}

        {/* Children List */}
        <div>
          <h3 className="font-extrabold text-purple-800 text-sm mb-3 px-1">
            Daftar Anak ({children.length})
          </h3>

          {children.length === 0 ? (
            <div className="bg-white/70 rounded-2xl p-6 text-center border-2 border-purple-100 shadow-md">
              <p className="text-3xl mb-2">👶</p>
              <p className="text-gray-500 font-bold">Belum ada anak terdaftar.</p>
              <p className="text-sm text-gray-400 mt-1">Anak akan otomatis muncul di sini setelah mereka memasukkan nama + kode orang tua di halaman &quot;Hubungkan&quot;.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {children.map((child) => (
                <div
                  key={child.id}
                  className="bg-white rounded-2xl p-4 border-2 border-purple-100 shadow-md flex items-center gap-4 transition-all"
                >
                  <Link
                    href={`/parent/children/${child.id}`}
                    className="flex-1 flex items-center gap-4 hover:scale-[1.01] transition-all"
                  >
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-2xl border-2 border-purple-300">
                      👶
                    </div>
                    <div className="flex-1">
                      <p className="font-extrabold text-purple-800">{child.name}</p>
                      <p className="text-sm text-gray-500">{child.age ? `${child.age} tahun` : 'Usia belum diisi'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="bg-yellow-400 text-white text-xs font-extrabold px-3 py-1.5 rounded-full border-b-2 border-yellow-600">
                        ⭐ {child.progress?.stars || 0}
                      </div>
                    </div>
                  </Link>
                  <button
                    onClick={() => setDeleteTarget(child)}
                    className="w-10 h-10 flex items-center justify-center rounded-full text-red-400 hover:bg-red-50 hover:text-red-600 transition-all"
                    aria-label={`Hapus ${child.name}`}
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info box */}
        <div className="bg-yellow-50 rounded-2xl px-4 py-3 border-2 border-yellow-200">
          <p className="text-xs text-yellow-700 font-bold text-center">
            💡 Anak otomatis terdaftar saat pertama kali memasukkan nama + kode orang tua di halaman &quot;Hubungkan&quot;. Tidak perlu menambahkan manual.
          </p>
        </div>

        <div className="h-4" />
      </div>

      {/* Delete confirmation dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl border-2 border-red-100">
            <p className="text-center font-bold text-gray-800 mb-4">
              Yakin ingin menghapus profil {deleteTarget.name}?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="flex-1 py-3 bg-red-500 text-white rounded-2xl font-extrabold hover:bg-red-600 transition-all border-b-4 border-red-700 disabled:opacity-50"
              >
                {deleting ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
