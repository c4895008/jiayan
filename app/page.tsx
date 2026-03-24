'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-amber-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-orange-700">🍱 家宴便当</h1>
          <p className="text-gray-600 mt-2">家庭点餐协作工具</p>
        </div>

        <div className="space-y-4">
          <Link
            href="/admin"
            className="block w-full bg-orange-600 text-white text-center py-4 rounded-xl font-medium text-lg hover:bg-orange-700 transition"
          >
            👨‍🍳 我是料理人
          </Link>

          <Link
            href="/order"
            className="block w-full bg-gray-800 text-white text-center py-4 rounded-xl font-medium text-lg hover:bg-gray-900 transition"
          >
            🍽️ 我要干饭人
          </Link>
        </div>

        <p className="text-xs text-center text-gray-500">
          做饭者创建家宴并生成链接分享给家人点餐
        </p>
      </div>
    </div>
  );
}