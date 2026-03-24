'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  getDishes,
  addDish,
  updateDish,
  deleteDish,
  setTodayMenu,
  getTodayMenu,
  getFamilyMembers,
  getTodayOrders,
  addMember,
  deleteMember,
} from '@/lib/firestore';
import { Dish, Member, Order } from '@/types';
import ShareButton from '@/components/ShareButton';
import Summary from '@/components/Summary';

export default function AdminDashboard() {
  const { familyId } = useParams();
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [todayMenuIds, setTodayMenuIds] = useState<string[]>([]);
  const [newDish, setNewDish] = useState({ name: '', description: '', icon: 'fa-utensils' });
  const [newMemberName, setNewMemberName] = useState('');
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'menu' | 'members'>('menu');

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (familyId) loadData();
  }, [familyId]);

  async function loadData() {
    setLoading(true);
    const [dishesData, membersData, todayIds, ordersData] = await Promise.all([
      getDishes(familyId as string),
      getFamilyMembers(familyId as string),
      getTodayMenu(familyId as string),
      getTodayOrders(familyId as string, today),
    ]);
    setDishes(dishesData);
    setMembers(membersData);
    setTodayMenuIds(todayIds);
    setOrders(ordersData);
    setLoading(false);
  }

  const handleAddDish = async () => {
    if (!newDish.name) return;
    await addDish(familyId as string, newDish);
    setNewDish({ name: '', description: '', icon: 'fa-utensils' });
    loadData();
  };

  const handleDeleteDish = async (dishId: string) => {
    if (confirm('确定删除这道菜吗？')) {
      await deleteDish(familyId as string, dishId);
      loadData();
    }
  };

  const handleToggleTodayMenu = (dishId: string) => {
    const newIds = todayMenuIds.includes(dishId)
      ? todayMenuIds.filter(id => id !== dishId)
      : [...todayMenuIds, dishId];
    setTodayMenuIds(newIds);
  };

  const handleSaveTodayMenu = async () => {
    await setTodayMenu(familyId as string, todayMenuIds);
    alert('今日菜单已更新');
  };

  const handleAddMember = async () => {
    if (!newMemberName.trim()) return;
    await addMember(familyId as string, newMemberName.trim());
    setNewMemberName('');
    loadData();
  };

  const handleDeleteMember = async (memberId: string) => {
    if (confirm('确定删除这位家庭成员吗？')) {
      await deleteMember(familyId as string, memberId);
      loadData();
    }
  };

  const shareLink = `${window.location.origin}/order/${familyId}`;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-amber-50">
      <div className="text-orange-600 text-lg animate-pulse">加载中...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-50 pb-24">
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* 头部 */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-orange-800 flex items-center gap-2">
              <i className="fas fa-utensils text-orange-600"></i>
              家宴便当 · 管理后台
            </h1>
            <p className="text-sm text-orange-600 mt-1">管理菜单、成员，查看今日订单</p>
          </div>
          <ShareButton familyId={familyId as string} />
        </div>

        {/* 点餐链接卡片 */}
        <div className="bg-white rounded-2xl shadow-md p-5 border border-orange-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <i className="fas fa-link text-orange-500"></i> 点餐链接
          </h2>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={shareLink}
              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 focus:outline-none"
            />
            <button
              onClick={() => navigator.clipboard.writeText(shareLink)}
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm transition shadow-sm"
            >
              <i className="fas fa-copy mr-1"></i> 复制
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">分享此链接给家人，他们即可点餐</p>
        </div>

        {/* 今日菜单卡片 */}
        <div className="bg-white rounded-2xl shadow-md p-5 border border-orange-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <i className="fas fa-calendar-day text-orange-500"></i> 今日菜单
            </h2>
            <button
              onClick={handleSaveTodayMenu}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-1.5 rounded-xl text-sm transition shadow-sm"
            >
              <i className="fas fa-save mr-1"></i> 保存
            </button>
          </div>
          <p className="text-sm text-gray-500 mb-3">已选 {todayMenuIds.length} 道菜</p>
          <div className="flex flex-wrap gap-2">
            {dishes.map(dish => (
              <button
                key={dish.id}
                onClick={() => handleToggleTodayMenu(dish.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
                  todayMenuIds.includes(dish.id)
                    ? 'bg-orange-500 text-white shadow'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {dish.name}
              </button>
            ))}
          </div>
        </div>

        {/* 选项卡 */}
        <div className="flex gap-2 border-b border-orange-200">
          <button
            onClick={() => setActiveTab('menu')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'menu'
                ? 'text-orange-600 border-b-2 border-orange-600'
                : 'text-gray-500 hover:text-orange-500'
            }`}
          >
            <i className="fas fa-utensils mr-1"></i> 菜品库
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`px-4 py-2 font-medium transition ${
              activeTab === 'members'
                ? 'text-orange-600 border-b-2 border-orange-600'
                : 'text-gray-500 hover:text-orange-500'
            }`}
          >
            <i className="fas fa-users mr-1"></i> 家庭成员
          </button>
        </div>

        {/* 菜品库内容 */}
        {activeTab === 'menu' && (
          <div className="bg-white rounded-2xl shadow-md p-5 border border-orange-100">
            <div className="flex flex-row gap-x-2 mb-4">
              <input
                type="text"
                placeholder="菜名"
                className=" bg-gray-50 w-2/6 border border-gray-200 rounded-xl py-2 px-2"
                value={newDish.name}
                onChange={e => setNewDish({ ...newDish, name: e.target.value })}
              />
              <input
                type="text"
                placeholder="描述"
                className=" bg-gray-50 w-3/6 border border-gray-200 rounded-xl py-2 px-2"
                value={newDish.description}
                onChange={e => setNewDish({ ...newDish, description: e.target.value })}
              />
              <button
                onClick={handleAddDish}
                className="bg-blue-500 hover:bg-blue-600 text-white px-8   rounded-xl  transition shadow-sm"
              >
                <i className="fas fa-plus mr-1"></i>
              </button>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {dishes.map(dish => (
                <div key={dish.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                  <div>
                    <span className="font-medium text-gray-800">{dish.name}</span>
                    <span className="text-xs text-gray-500 ml-2">{dish.description}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleTodayMenu(dish.id)}
                      className={`px-3 py-1 text-xs rounded-full transition ${
                        todayMenuIds.includes(dish.id)
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {todayMenuIds.includes(dish.id) ? '已选' : '加入今日'}
                    </button>
                    <button
                      onClick={() => handleDeleteDish(dish.id)}
                      className="text-red-500 hover:text-red-700 text-sm px-2"
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </div>
                </div>
              ))}
              {dishes.length === 0 && (
                <p className="text-center text-gray-500 py-4">暂无菜品，点击上方添加</p>
              )}
            </div>
          </div>
        )}

        {/* 家庭成员内容 */}
        {activeTab === 'members' && (
          <div className="bg-white rounded-2xl shadow-md p-5 border border-orange-100">
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="新成员名字（如：爷爷）"
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
              />
              <button
                onClick={handleAddMember}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm transition shadow-sm"
              >
                <i className="fas fa-user-plus mr-1"></i> 添加
              </button>
            </div>
            <div className="space-y-2">
              {members.map(m => (
                <div key={m.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition">
                  <span className="text-gray-800"><i className="fas fa-user-circle text-orange-500 mr-2"></i>{m.name}</span>
                  <button
                    onClick={() => handleDeleteMember(m.id)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
              ))}
              {members.length === 0 && (
                <p className="text-center text-gray-500 py-4">暂无家庭成员，请添加</p>
              )}
            </div>
          </div>
        )}

        {/* 今日订单汇总卡片 */}
        <div className="bg-white rounded-2xl shadow-md p-5 border border-orange-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <i className="fas fa-chart-simple text-orange-500"></i> 今日订单汇总
          </h2>
          <Summary menu={dishes} members={members} orders={orders} />
        </div>
      </div>
    </div>
  );
}