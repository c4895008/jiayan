'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function OrderEntryPage() {
  const [familyId, setFamilyId] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (familyId.trim()) {
      router.push(`/order/${familyId.trim()}`);
    } else {
      alert('请输入家宴 ID');
    }
  };

  return (
    <div className="min-h-screen bg-amber-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 space-y-6">
        <h1 className="text-2xl font-bold text-center text-orange-700">🍽️ 点餐</h1>
        <p className="text-center text-gray-600">请输入家宴 ID 开始点餐</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="例如：abc123"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-center"
            value={familyId}
            onChange={(e) => setFamilyId(e.target.value)}
          />
          <button
            type="submit"
            className="w-full bg-orange-600 text-white py-3 rounded-lg font-medium hover:bg-orange-700"
          >
            进入点餐
          </button>
        </form>

        <p className="text-xs text-center text-gray-500">
          家宴 ID 由做饭者创建后分享给您
        </p>
      </div>
    </div>
  );
}