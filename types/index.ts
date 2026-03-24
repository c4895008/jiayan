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
  cart?: CartItem[]; // 不再使用，保留为兼容
  joinedAt?: string;
}

export interface Order {
  id: string;
  familyId: string;
  date: string;
  memberId: string;
  cart: CartItem[];
  submittedAt: any; // Timestamp
}

export interface Family {
  id: string;
  name: string;
  ownerId: string;
  menu?: Dish[];
  todayMenu?: { [date: string]: string[] };
  createdAt: any;
  updatedAt: any;
}