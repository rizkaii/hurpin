'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken, isLoggedIn, setActiveChildId, getActiveChildId } from '@/lib/auth';
import { getChildren, createChild, deleteChild, Child } from '@/lib/api';
import Link from 'next/link';

export default function ChildrenPage() {
  const router = useRouter();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState(5);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Child | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push('/parent/login');
      return;
    }
    loadChildren();
  }, [router]);

  const loadChildren = async () => {
    try {
      const token = getToken()!;
      const data = await getChildren(token);
      setChildren(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const token = getToken()!;
      await createChild(token, childName, childAge);
      setChildName('');
      setChildAge(5);
      setShowForm(false);
      loadChildren();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menambah anak');
    }
  };

  const selectChild = (childId: string) => {
    setActiveChildId(childId);
    router.push(`/parent/children/${childId}`);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const token = getToken()!;
      await deleteChild(token, deleteTarget.id);
      setChildren((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      if (getActiveChildId() === deleteTarget.id) {
        localStorage.removeItem('hurpin_active_child');
      }
      setDeleteTarget(null);
    } catch (err: unknown) {
      setDeleteTarget(null);
      setError(err instanceof Error ? err.message : 'Gagal menghapus');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="relative z-10 min-h-screen flex items-center justify-center">
        <div className="bg-white rounded-2xl px-6 py-4 shadow-lg border-2 border-purple-100">
          <p className="text-purple-600 font-bold">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 w-full h-[100dvh] overflow-y-auto bg-white scrollbar-none">
      <div className="mx-auto px-4 pt-6 pb-12 bg-gradient-to-b from-purple-50 to-white min-h-[100dvh] max-w-lg md:max-w-3xl lg:max-w-5xl">
        <div className="flex items-center justify-between mb-5">
        <Link
          href="/parent"
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md border-2 border-purple-200 text-purple-600 font-bold hover:bg-purple-50 transition-all"
        >
          ←
        </Link>
        <h1 className="text-lg font-extrabold text-purple-900">Profil Anak</h1>
        <div className="w-10" />
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-2xl border-2 border-red-200 font-bold mb-4">{error}</p>
      )}

      {/* Children list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
        {children.length === 0 ? (
          <div className="bg-white/70 rounded-2xl p-6 text-center border-2 border-purple-100 shadow-md">
            <p className="text-gray-500 font-bold">Belum ada profil anak.</p>
            <p className="text-sm text-gray-400 mt-1">Tambahkan profil anak untuk mulai tracking progress.</p>
          </div>
        ) : (
          children.map((child) => (
            <div
              key={child.id}
              className="w-full bg-white rounded-2xl p-4 border-2 border-purple-100 shadow-md flex items-center gap-4 transition-all"
            >
              <button
                onClick={() => selectChild(child.id)}
                className="flex-1 flex items-center gap-4 text-left hover:scale-[1.02] transition-all"
              >
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-2xl border-2 border-purple-300">
                  👶
                </div>
                <div className="flex-1">
                  <p className="font-extrabold text-purple-800">{child.name}</p>
                  <p className="text-sm text-gray-500">{child.age} tahun</p>
                </div>
                <div className="bg-yellow-400 text-white text-xs font-extrabold px-3 py-1.5 rounded-full border-b-2 border-yellow-600">
                  ⭐ {child.progress?.stars || 0}
                </div>
              </button>
              <button
                onClick={() => setDeleteTarget(child)}
                className="w-10 h-10 flex items-center justify-center rounded-full text-red-400 hover:bg-red-50 hover:text-red-600 transition-all"
                aria-label={`Hapus ${child.name}`}
              >
                🗑️
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add child form */}
      {showForm ? (
        <form onSubmit={handleCreateChild} className="bg-white rounded-2xl p-5 border-2 border-purple-200 shadow-lg space-y-3">
          <h3 className="font-extrabold text-purple-800">Tambah Anak</h3>
          <input
            type="text"
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            placeholder="Nama anak"
            className="w-full px-4 py-3 rounded-2xl border-2 border-purple-200 focus:border-purple-500 focus:outline-none font-bold"
            required
          />
          <div className="flex items-center gap-3">
            <label className="text-sm font-extrabold text-purple-700">Usia:</label>
            <input
              type="number"
              value={childAge}
              onChange={(e) => setChildAge(Number(e.target.value))}
              min={3}
              max={10}
              className="w-20 px-3 py-2 rounded-2xl border-2 border-purple-200 focus:border-purple-500 focus:outline-none font-bold"
            />
            <span className="text-sm text-gray-500 font-bold">tahun</span>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-3 bg-purple-600 text-white rounded-2xl font-extrabold hover:bg-purple-700 transition-all border-b-4 border-purple-800"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-3 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all"
            >
              Batal
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full py-3 bg-purple-100 text-purple-700 rounded-2xl font-extrabold hover:bg-purple-200 transition-all border-2 border-purple-200 border-b-4 border-b-purple-400"
        >
          ➕ Tambah Anak
        </button>
      )}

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
    </div>
  );
}
