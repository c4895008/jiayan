export interface Dish {
  id: string;
  name: string;
  description: string;
  icon: string;
  category?: string;
}

export interface CartItem {
  dishId: string;
  quantity: number;
}

export interface Member {
  id: string;
  name: string;
  cart: CartItem[];
  joinedAt?: string;
}

export interface Family {
  id: string;
  menu: Dish[];
  status: 'open' | 'closed';
  ownerId: string;
  createdAt: string;
}

export interface SummaryItem {
  dish: Dish;
  totalQuantity: number;
}