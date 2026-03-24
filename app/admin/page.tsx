'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createFamily } from '@/lib/firestore';

export default function AdminEntryPage() {
  const [familyName, setFamilyName] = useState('');
  const [familyId, setFamilyId] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCreate = async () => {
    if (!familyName.trim()) {
      alert('请输入家庭名称');
      return;
    }
    setLoading(true);
    try {
      const newFamilyId = await createFamily(familyName.trim());
      router.push(`/admin/${newFamilyId}`);
    } catch (err) {
      alert('创建失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = () => {
    if (familyId.trim()) {
      router.push(`/admin/${familyId.trim()}`);
    } else {
      alert('请输入家宴 ID');
    }
  };

  return (
    <div className="min-h-screen bg-amber-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 space-y-6">
        <h1 className="text-2xl font-bold text-center text-orange-700">👨‍🍳 做饭者后台</h1>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">创建新家宴</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="家庭名称（如：幸福一家）"
                className="flex-1 border rounded-lg px-3 py-2"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
              />
              <button
                onClick={handleCreate}
                disabled={loading}
                className="bg-orange-600 text-white px-4 py-2 rounded-lg"
              >
                创建
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-2 text-gray-500">或者</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">加入已有家宴</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="家宴 ID"
                className="flex-1 border rounded-lg px-3 py-2"
                value={familyId}
                onChange={(e) => setFamilyId(e.target.value)}
              />
              <button
                onClick={handleJoin}
                className="bg-gray-800 text-white px-4 py-2 rounded-lg"
              >
                进入
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}