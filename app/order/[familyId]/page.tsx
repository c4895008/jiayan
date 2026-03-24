'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  getTodayMenu,
  getFamilyMembers,
  getOrCreateOrder,
  updateOrderCart,
  getDishByIds,
} from '@/lib/firestore';
import { Dish, Member, CartItem } from '@/types';
import MenuGrid from '@/components/MenuGrid';
import Cart from '@/components/Cart';

export default function OrderDetailPage() {
  const { familyId } = useParams();
  const today = new Date().toISOString().split('T')[0];

  const [menuDishes, setMenuDishes] = useState<Dish[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!familyId) return;
    loadData();
  }, [familyId]);

  async function loadData() {
    setLoading(true);
    const dishIds = await getTodayMenu(familyId as string);
    const dishesData = await getDishByIds(familyId as string, dishIds);
    setMenuDishes(dishesData);
    const membersData = await getFamilyMembers(familyId as string);
    setMembers(membersData);
    if (membersData.length > 0) {
      setSelectedMemberId(membersData[0].id);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (selectedMemberId && familyId) {
      loadOrder();
    }
  }, [selectedMemberId, familyId]);

  async function loadOrder() {
    const order = await getOrCreateOrder(familyId as string, today, selectedMemberId);
    setCart(order.cart);
  }

  const handleUpdateCart = async (newCart: CartItem[]) => {
    setCart(newCart);
    if (selectedMemberId) {
      await updateOrderCart(familyId as string, today, selectedMemberId, newCart);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-amber-50 to-orange-50">
        <div className="text-orange-600 text-lg animate-pulse">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-50 pb-24">
      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* 头部 */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-orange-800 flex items-center gap-2">
              <i className="fas fa-utensils text-orange-600"></i>
              家宴便当 · 点餐
            </h1>
            <p className="text-sm text-orange-600 mt-1">选择身份，点您爱吃的菜</p>
          </div>
        </div>

        {/* 身份选择卡片 */}
        <div className="bg-white rounded-2xl shadow-md p-5 border border-orange-100">
          <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <i className="fas fa-user-circle text-orange-500"></i>
            点餐人：
          </label>
          <select
            value={selectedMemberId}
            onChange={(e) => setSelectedMemberId(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            {members.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        {/* 菜单区域 */}
        <MenuGrid
          menu={menuDishes}
          currentCart={cart}
          onUpdateCart={handleUpdateCart}
        />

        {/* 购物车区域 */}
        <Cart
          cart={cart}
          menu={menuDishes}
          onUpdateCart={handleUpdateCart}
        />

        {/* 提示文字 */}
        <div className="text-center text-xs text-orange-500 py-2">
          <i className="fas fa-check-circle mr-1"></i>
          您的点餐已实时保存，做饭者将看到汇总清单
        </div>
      </div>
    </div>
  );
}