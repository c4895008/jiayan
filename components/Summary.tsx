'use client';

import { Dish, Member, SummaryItem } from '@/types';

interface Props {
  menu: Dish[];
  members: Member[];
}

export default function Summary({ menu, members }: Props) {
  // 计算汇总
  const summaryMap = new Map<string, SummaryItem>();
  menu.forEach(dish => {
    summaryMap.set(dish.id, { dish, totalQuantity: 0 });
  });

  members.forEach(member => {
    member.cart.forEach(item => {
      const entry = summaryMap.get(item.dishId);
      if (entry) {
        entry.totalQuantity += item.quantity;
      }
    });
  });

  const summary = Array.from(summaryMap.values())
    .filter(item => item.totalQuantity > 0)
    .sort((a, b) => b.totalQuantity - a.totalQuantity);

  if (summary.length === 0) {
    return (
      <div className="bg-orange-50 rounded-xl shadow p-4 text-center text-gray-600">
        <i className="fas fa-receipt text-2xl mb-2 block"></i>
        暂无点单，快让家人们点餐吧～
      </div>
    );
  }

  return (
    <div className="bg-orange-50 rounded-xl shadow p-4">
      <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
        <i className="fas fa-receipt"></i> 家庭总订单 · 做饭清单
      </h2>
      <div className="space-y-2">
        {summary.map(item => (
          <div key={item.dish.id} className="flex justify-between items-center bg-white p-2 rounded-lg">
            <span className="font-medium">{item.dish.name}</span>
            <span className="bg-orange-600 text-white px-3 py-1 rounded-full text-sm">
              {item.totalQuantity} 份
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}