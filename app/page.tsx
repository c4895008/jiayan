'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createFamily, joinFamily } from '@/lib/firestore';

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [familyId, setFamilyId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('请输入您的称呼');
      return;
    }
    setLoading(true);
    try {
      const newFamilyId = await createFamily(name.trim());
      router.push(`/family/${newFamilyId}?memberName=${encodeURIComponent(name.trim())}`);
    } catch (err) {
      setError('创建失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!name.trim() || !familyId.trim()) {
      setError('请输入称呼和家宴 ID');
      return;
    }
    setLoading(true);
    try {
      const memberId = await joinFamily(familyId.trim(), name.trim());
      router.push(`/family/${familyId.trim()}?memberId=${memberId}&memberName=${encodeURIComponent(name.trim())}`);
    } catch (err) {
      setError('加入失败，请检查家宴 ID');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-amber-50 p-6 flex flex-col items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-orange-700">🍱 家宴便当</h1>
          <p className="text-gray-600 mt-2">发起家宴 · 家人点餐 · 自动汇总</p>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">您的称呼</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="例如：爸爸、妈妈"
            />
          </div>

          <button
            onClick={handleCreate}
            disabled={loading}
            className="w-full bg-orange-600 text-white py-3 rounded-lg font-medium hover:bg-orange-700 transition disabled:opacity-50"
          >
            {loading ? '创建中...' : '✨ 创建新家宴'}
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-2 text-gray-500">或者</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">家宴 ID</label>
            <input
              type="text"
              value={familyId}
              onChange={(e) => setFamilyId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-orange-500 focus:border-orange-500"
              placeholder="例如：abc123"
            />
          </div>

          <button
            onClick={handleJoin}
            disabled={loading}
            className="w-full bg-gray-800 text-white py-3 rounded-lg font-medium hover:bg-gray-900 transition disabled:opacity-50"
          >
            🔗 加入已有家宴
          </button>
        </div>
      </div>
    </main>
  );
}