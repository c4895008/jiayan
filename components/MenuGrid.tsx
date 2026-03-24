'use client';

import { Dish, CartItem } from '@/types';

interface Props {
  menu: Dish[];
  currentCart: CartItem[];
  onUpdateCart: (newCart: CartItem[]) => void;
}

export default function MenuGrid({ menu, currentCart, onUpdateCart }: Props) {
  const addToCart = (dishId: string) => {
    const existing = currentCart.find(item => item.dishId === dishId);
    let newCart: CartItem[];
    if (existing) {
      newCart = currentCart.map(item =>
        item.dishId === dishId ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      newCart = [...currentCart, { dishId, quantity: 1 }];
    }
    onUpdateCart(newCart);
  };

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
        <i className="fas fa-clipboard-list"></i> 今日菜单
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {menu.map(dish => (
          <div key={dish.id} className="border border-gray-200 rounded-lg p-3">
            <div className="text-3xl text-center text-orange-600 mb-1">
              <i className={`fas ${dish.icon}`}></i>
            </div>
            <h3 className="font-bold text-center">{dish.name}</h3>
            <p className="text-xs text-gray-500 text-center mt-1">{dish.description}</p>
            <button
              onClick={() => addToCart(dish.id)}
              className="mt-2 w-full bg-orange-100 text-orange-700 py-1 rounded-full text-sm font-medium hover:bg-orange-200 transition"
            >
              + 点我 +1
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}