'use client';

import { Dish, Member, Order, CartItem } from '@/types';

interface Props {
  menu: Dish[];
  members: Member[];
  orders: Order[];
}

export default function Summary({ menu, members, orders }: Props) {
  // 计算汇总
  const summaryMap = new Map<string, { dish: Dish; totalQuantity: number }>();
  menu.forEach(dish => {
    summaryMap.set(dish.id, { dish, totalQuantity: 0 });
  });

  orders.forEach(order => {
    order.cart.forEach(item => {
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
      <div className="text-center text-gray-500 py-4">
        暂无点单，快让家人们点餐吧～
      </div>
    );
  }

  return (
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
  );
}