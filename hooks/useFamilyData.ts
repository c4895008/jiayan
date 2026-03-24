import { useEffect, useState } from 'react';
import { doc, onSnapshot, collection, onSnapshot as onCollectionSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Family, Member } from '@/types';

export function useFamilyData(familyId: string | null) {
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!familyId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const familyRef = doc(db, 'families', familyId);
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

    const membersRef = collection(db, 'families', familyId, 'members');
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