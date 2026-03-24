import { useEffect, useState } from 'react';
import { doc, onSnapshot, collection, onSnapshot as onCollectionSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Family, Member } from '@/types';
import { getFamilyRef, getMembersCollectionRef } from '@/lib/firestore';

export function useFamilyData(familyId: string | null) {
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!familyId) {
      return;
    }

    setLoading(true);
    // 订阅家庭文档
    const familyRef = getFamilyRef(familyId);
    const unsubscribeFamily = onSnapshot(
      familyRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setFamily({ id: docSnap.id, ...docSnap.data() } as Family);
        } else {
          setError(new Error('家庭不存在'));
        }
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    // 订阅成员集合
    const membersRef = getMembersCollectionRef(familyId);
    const unsubscribeMembers = onCollectionSnapshot(
      membersRef,
      (snapshot) => {
        const membersList: Member[] = [];
        snapshot.forEach((doc) => {
          membersList.push({ id: doc.id, ...doc.data() } as Member);
        });
        setMembers(membersList);
      },
      (err) => {
        setError(err);
      }
    );

    return () => {
      unsubscribeFamily();
      unsubscribeMembers();
    };
  }, [familyId]);

  return { family, members, loading, error };
}