'use client';

import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useFamilyData } from '@/hooks/useFamilyData';
import { updateMemberCart, closeOrder } from '@/lib/firestore';
import { CartItem } from '@/types';
import MenuGrid from '@/components/MenuGrid';
import Cart from '@/components/Cart';
import Summary from '@/components/Summary';
import MemberSelector from '@/components/MemberSelector';
import ShareButton from '@/components/ShareButton';

export default function FamilyPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const familyId = params.id as string;

  const [currentMemberId, setCurrentMemberId] = useState<string | null>(null);
  const [memberName, setMemberName] = useState<string>('');

  // 从 URL 参数获取初始成员信息（首次加入时传入）
  useEffect(() => {
    const memberId = searchParams.get('memberId');
    const name = searchParams.get('memberName');
    if (memberId) setCurrentMemberId(memberId);
    if (name) setMemberName(name);
  }, [searchParams]);

  const { family, members, loading, error } = useFamilyData(familyId);

  // 如果当前没有选定成员，显示选择成员表单（适用于已有成员的情况）
  const handleSelectMember = (memberId: string) => {
    setCurrentMemberId(memberId);
  };

  // 更新购物车
  const handleUpdateCart = async (newCart: CartItem[]) => {
    if (!familyId || !currentMemberId) return;
    await updateMemberCart(familyId, currentMemberId, newCart);
  };

  // 结束点餐
  const handleCloseOrder = async () => {
    if (!familyId) return;
    await closeOrder(familyId);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">加载中...</div>
      </div>
    );
  }

  if (error || !family) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600">家宴不存在或加载失败</div>
      </div>
    );
  }

  const currentMember = members.find(m => m.id === currentMemberId);
  const isOwner = currentMemberId === family.ownerId;

  return (
    <main className="min-h-screen bg-amber-50 pb-20">
      <div className="max-w-md mx-auto px-4 py-4 space-y-4">
        {/* 头部 */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-orange-700">🍱 家宴便当</h1>
          <ShareButton familyId={familyId} />
        </div>

        {/* 成员选择器 */}
        {members.length > 0 && (
          <MemberSelector
            members={members}
            currentMemberId={currentMemberId}
            onSelect={handleSelectMember}
          />
        )}

        {/* 如果当前成员为空，显示加入表单 */}
        {!currentMember && (
          <div className="bg-white rounded-xl p-4 shadow">
            <p className="text-gray-600 mb-2">请选择您的身份或加入家宴</p>
            {/* 这里可以添加简单的加入表单，但通常首次进入时已通过 URL 参数指定，暂略 */}
          </div>
        )}

        {/* 点餐界面（仅当状态为 open 且当前成员存在） */}
        {family.status === 'open' && currentMember && (
          <>
            <MenuGrid
              menu={family.menu}
              currentCart={currentMember.cart}
              onUpdateCart={handleUpdateCart}
            />
            <Cart
              cart={currentMember.cart}
              menu={family.menu}
              onUpdateCart={handleUpdateCart}
            />
          </>
        )}

        {/* 家庭汇总（始终显示） */}
        <Summary menu={family.menu} members={members} />

        {/* 做饭者管理面板 */}
        {isOwner && family.status === 'open' && (
          <button
            onClick={handleCloseOrder}
            className="w-full bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition"
          >
            ✅ 结束点餐，生成最终清单
          </button>
        )}

        {family.status === 'closed' && (
          <div className="bg-orange-100 border border-orange-300 text-orange-800 p-4 rounded-xl text-center">
            🎉 点餐已结束！请根据下方总清单备餐。
          </div>
        )}
      </div>
    </main>
  );
}