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

  if (menu.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-8 text-center text-gray-500 border border-orange-100">
        <i className="fas fa-utensils text-4xl text-gray-300 mb-2 block"></i>
        今日菜单暂无菜品，请等待做饭者设置。
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-5 border border-orange-100">
      <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <i className="fas fa-clipboard-list text-orange-500"></i>
        今日菜单
      </h2>
      <div className="grid grid-cols-2 gap-4">
        {menu.map(dish => (
          <div key={dish.id} className="border border-gray-100 rounded-xl p-4 hover:shadow-sm transition">
            <div className="text-3xl text-center text-orange-500 mb-2">
              <i className={`fas ${dish.icon}`}></i>
            </div>
            <h3 className="font-semibold text-center text-gray-800">{dish.name}</h3>
            <p className="text-xs text-gray-500 text-center mt-1">{dish.description}</p>
            <button
              onClick={() => addToCart(dish.id)}
              className="mt-3 w-full bg-orange-100 text-orange-700 py-1.5 rounded-full text-sm font-medium hover:bg-orange-200 transition"
            >
              + 点我 +1
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}