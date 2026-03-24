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
      <div className="bg-white rounded-xl shadow p-4 text-center text-gray-500">
        <i className="fas fa-shopping-cart text-2xl mb-2 block"></i>
        点餐车空空，快加几道爱吃的菜吧～
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
        <i className="fas fa-shopping-cart"></i> 我的点餐车
      </h2>
      <div className="space-y-2">
        {cart.map(item => (
          <div key={item.dishId} className="flex justify-between items-center border-b pb-2">
            <span className="font-medium">{getDishName(item.dishId)}</span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => updateQuantity(item.dishId, -1)}
                className="w-8 h-8 bg-gray-100 rounded-full hover:bg-gray-200"
              >
                -
              </button>
              <span className="w-6 text-center">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.dishId, 1)}
                className="w-8 h-8 bg-gray-100 rounded-full hover:bg-gray-200"
              >
                +
              </button>
              <button
                onClick={() => removeItem(item.dishId)}
                className="text-red-500 hover:text-red-700"
              >
                <i className="fas fa-trash-alt"></i>
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={() => onUpdateCart([])}
        className="mt-3 text-sm text-gray-500 hover:text-gray-700"
      >
        清空点餐车
      </button>
    </div>
  );
}