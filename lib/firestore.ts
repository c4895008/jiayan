import { db } from './firebase';
import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  collection,
  addDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
  DocumentReference,
} from 'firebase/firestore';
import { Family, Dish, Member, CartItem, Order } from '@/types';

// 默认菜品库（系统预设）
export const DEFAULT_MENU: Dish[] = [
  { id: 'd1', name: '红烧肉', description: '软糯入味，下饭神器', icon: 'fa-bacon' },
  { id: 'd2', name: '清蒸鲈鱼', description: '鲜嫩少刺，原汁原味', icon: 'fa-fish' },
  { id: 'd3', name: '宫保鸡丁', description: '微辣鲜香，经典川味', icon: 'fa-drumstick-bite' },
  { id: 'd4', name: '西红柿炒蛋', description: '酸甜开胃，国民家常', icon: 'fa-egg' },
  { id: 'd5', name: '蒜蓉西兰花', description: '清脆解腻，营养均衡', icon: 'fa-leaf' },
  { id: 'd6', name: '玉米排骨汤', description: '清甜润口，暖胃汤品', icon: 'fa-carrot' },
];

// 预设家庭成员
const DEFAULT_MEMBERS = [
  { id: 'm1', name: '爸爸' },
  { id: 'm2', name: '妈妈' },
  { id: 'm3', name: '大宝' },
  { id: 'm4', name: '小宝' },
];

// 辅助函数：生成随机 ID
function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

// ========== 家庭管理 ==========
export async function createFamily(familyName: string): Promise<string> {
  const familyId = generateId();
  const familyRef = doc(db, 'families', familyId);

  // 创建家庭文档
  await setDoc(familyRef, {
    name: familyName,
    ownerId: '', // 后续会设置做饭者成员ID
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // 创建成员子集合，并添加预设成员
  for (const member of DEFAULT_MEMBERS) {
    const memberRef = doc(db, 'families', familyId, 'members', member.id);
    await setDoc(memberRef, {
      name: member.name,
      cart: [],
      joinedAt: serverTimestamp(),
    });
  }

  // 添加默认菜品到菜品库子集合
  for (const dish of DEFAULT_MENU) {
    const dishRef = doc(db, 'families', familyId, 'dishes', dish.id);
    await setDoc(dishRef, dish);
  }

  // 将第一个成员设置为做饭者（owner）
  const ownerId = DEFAULT_MEMBERS[0].id;
  await updateDoc(familyRef, { ownerId });

  return familyId;
}

// ========== 菜品管理 ==========
export async function getDishes(familyId: string): Promise<Dish[]> {
  const dishesRef = collection(db, 'families', familyId, 'dishes');
  const snapshot = await getDocs(dishesRef);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Dish));
}

export async function getDishByIds(familyId: string, dishIds: string[]): Promise<Dish[]> {
  if (dishIds.length === 0) return [];
  const dishesRef = collection(db, 'families', familyId, 'dishes');
  const q = query(dishesRef, where('id', 'in', dishIds));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Dish));
}

export async function addDish(familyId: string, dish: Omit<Dish, 'id'>): Promise<void> {
  const dishId = generateId();
  const dishRef = doc(db, 'families', familyId, 'dishes', dishId);
  await setDoc(dishRef, { id: dishId, ...dish });
}

export async function updateDish(familyId: string, dishId: string, data: Partial<Dish>): Promise<void> {
  const dishRef = doc(db, 'families', familyId, 'dishes', dishId);
  await updateDoc(dishRef, data);
}

export async function deleteDish(familyId: string, dishId: string): Promise<void> {
  const dishRef = doc(db, 'families', familyId, 'dishes', dishId);
  await deleteDoc(dishRef);
}

// ========== 成员管理 ==========
export async function getFamilyMembers(familyId: string): Promise<Member[]> {
  const membersRef = collection(db, 'families', familyId, 'members');
  const snapshot = await getDocs(membersRef);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Member));
}

export async function addMember(familyId: string, name: string): Promise<void> {
  const memberId = generateId();
  const memberRef = doc(db, 'families', familyId, 'members', memberId);
  await setDoc(memberRef, {
    name,
    cart: [],
    joinedAt: serverTimestamp(),
  });
}

export async function updateMember(familyId: string, memberId: string, data: Partial<Member>): Promise<void> {
  const memberRef = doc(db, 'families', familyId, 'members', memberId);
  await updateDoc(memberRef, data);
}

export async function deleteMember(familyId: string, memberId: string): Promise<void> {
  const memberRef = doc(db, 'families', familyId, 'members', memberId);
  await deleteDoc(memberRef);
}

// ========== 今日菜单 ==========
export async function setTodayMenu(familyId: string, dishIds: string[]): Promise<void> {
  const familyRef = doc(db, 'families', familyId);
  const today = new Date().toISOString().split('T')[0];
  await updateDoc(familyRef, {
    [`todayMenu.${today}`]: dishIds,
    updatedAt: serverTimestamp(),
  });
}

export async function getTodayMenu(familyId: string): Promise<string[]> {
  const familyRef = doc(db, 'families', familyId);
  const docSnap = await getDoc(familyRef);
  const today = new Date().toISOString().split('T')[0];
  return docSnap.data()?.todayMenu?.[today] || [];
}

// ========== 订单管理 ==========
export async function getOrCreateOrder(
  familyId: string,
  date: string,
  memberId: string
): Promise<Order> {
  const orderId = `${date}_${memberId}`;
  const orderRef = doc(db, 'families', familyId, 'orders', orderId);
  const orderSnap = await getDoc(orderRef);
  if (orderSnap.exists()) {
    return { id: orderSnap.id, ...orderSnap.data() } as Order;
  } else {
    const newOrder = {
      familyId,
      date,
      memberId,
      cart: [],
      submittedAt: serverTimestamp(),
    };
    await setDoc(orderRef, newOrder);
    return { id: orderId, ...newOrder };
  }
}

export async function updateOrderCart(
  familyId: string,
  date: string,
  memberId: string,
  newCart: CartItem[]
): Promise<void> {
  const orderId = `${date}_${memberId}`;
  const orderRef = doc(db, 'families', familyId, 'orders', orderId);
  await updateDoc(orderRef, { cart: newCart });
}

export async function getTodayOrders(familyId: string, date: string): Promise<Order[]> {
  const ordersRef = collection(db, 'families', familyId, 'orders');
  const q = query(ordersRef, where('date', '==', date));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
}