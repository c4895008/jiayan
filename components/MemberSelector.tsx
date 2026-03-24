'use client';

import { Member } from '@/types';

interface Props {
  members: Member[];
  currentMemberId: string | null;
  onSelect: (memberId: string) => void;
}

export default function MemberSelector({ members, currentMemberId, onSelect }: Props) {
  return (
    <div className="overflow-x-auto whitespace-nowrap pb-2">
      <div className="inline-flex gap-2">
        {members.map(member => (
          <button
            key={member.id}
            onClick={() => onSelect(member.id)}
            className={`px-4 py-2 rounded-full transition ${
              currentMemberId === member.id
                ? 'bg-orange-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {member.name}
          </button>
        ))}
      </div>
    </div>
  );
}