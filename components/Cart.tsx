'use client';

import { Dish, CartItem } from '@/types';

interface Props {
  cart: CartItem[];
  menu: Dish[];
  onUpdateCart: (newCart: CartItem[]) => void;
}

export default function Cart({ cart, menu, onUpdateCart }: Props) {
  const updateQuantity = (dishId: string, delta: number) => {
    const existing = cart.find(item => item.dishId === dishId);
    if (!existing) return;
    const newQuantity = existing.quantity + delta;
    let newCart: CartItem[];
    if (newQuantity <= 0) {
      newCart = cart.filter(item => item.dishId !== dishId);
    } else {
      newCart = cart.map(item =>
        item.dishId === dishId ? { ...item, quantity: newQuantity } : item
      );
    }
    onUpdateCart(newCart);
  };

  const removeItem = (dishId: string) => {
    onUpdateCart(cart.filter(item => item.dishId !== dishId));
  };

  const getDishName = (dishId: string) => {
    const dish = menu.find(d => d.id === dishId);
    return dish ? dish.name : '未知';
  };

  if (cart.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-8 text-center text-gray-500 border border-orange-100">
        <i className="fas fa-shopping-cart text-4xl text-gray-300 mb-2 block"></i>
        点餐车空空，快加几道爱吃的菜吧～
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-5 border border-orange-100">
      <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <i className="fas fa-shopping-cart text-orange-500"></i>
        我的点餐车
      </h2>
      <div className="space-y-3">
        {cart.map(item => (
          <div key={item.dishId} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
            <span className="font-medium text-gray-800">{getDishName(item.dishId)}</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => updateQuantity(item.dishId, -1)}
                className="w-8 h-8 bg-white border border-gray-200 rounded-full hover:bg-gray-100 transition"
              >
                -
              </button>
              <span className="w-6 text-center font-semibold text-gray-700">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.dishId, 1)}
                className="w-8 h-8 bg-white border border-gray-200 rounded-full hover:bg-gray-100 transition"
              >
                +
              </button>
              <button
                onClick={() => removeItem(item.dishId)}
                className="text-red-500 hover:text-red-700 transition"
              >
                <i className="fas fa-trash-alt"></i>
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={() => onUpdateCart([])}
        className="mt-4 text-sm text-gray-500 hover:text-gray-700 transition flex items-center gap-1"
      >
        <i className="fas fa-trash-alt"></i> 清空点餐车
      </button>
    </div>
  );
}