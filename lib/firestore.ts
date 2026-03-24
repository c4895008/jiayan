import { db } from './firebase';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  collection,
  addDoc,
  serverTimestamp,
  Timestamp,
  DocumentReference,
} from 'firebase/firestore';
import { Family, Member, Dish, CartItem } from '@/types';

// 默认菜单
export const DEFAULT_MENU: Dish[] = [
  { id: 'd1', name: '红烧肉', description: '软糯入味，下饭神器', icon: 'fa-bacon' },
  { id: 'd2', name: '清蒸鲈鱼', description: '鲜嫩少刺，原汁原味', icon: 'fa-fish' },
  { id: 'd3', name: '宫保鸡丁', description: '微辣鲜香，经典川味', icon: 'fa-drumstick-bite' },
  { id: 'd4', name: '西红柿炒蛋', description: '酸甜开胃，国民家常', icon: 'fa-egg' },
  { id: 'd5', name: '蒜蓉西兰花', description: '清脆解腻，营养均衡', icon: 'fa-leaf' },
  { id: 'd6', name: '玉米排骨汤', description: '清甜润口，暖胃汤品', icon: 'fa-carrot' },
];

/**
 * 创建新家宴，返回家庭 ID
 */
export async function createFamily(ownerName: string): Promise<string> {
  const familyId = generateId(); // 简单的随机ID生成函数，见下方
  const familyRef = doc(db, 'families', familyId);
  const memberId = generateId();

  const familyData: Omit<Family, 'id'> = {
    menu: DEFAULT_MENU,
    status: 'open',
    ownerId: memberId,
    createdAt: new Date().toISOString(),
  };

  await setDoc(familyRef, familyData);

  // 添加做饭者成员
  const memberRef = doc(db, 'families', familyId, 'members', memberId);
  await setDoc(memberRef, {
    name: ownerName,
    cart: [],
    joinedAt: serverTimestamp(),
  });

  return familyId;
}

/**
 * 加入家宴，返回成员 ID
 */
export async function joinFamily(familyId: string, memberName: string): Promise<string> {
  const memberId = generateId();
  const memberRef = doc(db, 'families', familyId, 'members', memberId);
  await setDoc(memberRef, {
    name: memberName,
    cart: [],
    joinedAt: serverTimestamp(),
  });
  return memberId;
}

/**
 * 获取家庭文档引用（用于实时订阅）
 */
export function getFamilyRef(familyId: string) {
  return doc(db, 'families', familyId);
}

/**
 * 获取家庭成员集合引用
 */
export function getMembersCollectionRef(familyId: string) {
  return collection(db, 'families', familyId, 'members');
}

/**
 * 获取单个成员文档引用
 */
export function getMemberRef(familyId: string, memberId: string) {
  return doc(db, 'families', familyId, 'members', memberId);
}

/**
 * 更新成员购物车（完全替换）
 */
export async function updateMemberCart(
  familyId: string,
  memberId: string,
  newCart: CartItem[]
) {
  const memberRef = getMemberRef(familyId, memberId);
  await updateDoc(memberRef, { cart: newCart });
}

/**
 * 结束点餐，将家庭状态改为 closed
 */
export async function closeOrder(familyId: string) {
  const familyRef = getFamilyRef(familyId);
  await updateDoc(familyRef, { status: 'closed' });
}

/**
 * 生成随机ID（简化版）
 */
function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}