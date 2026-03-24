'use client';

import { useState } from 'react';

interface Props {
  familyId: string;
}

export default function ShareButton({ familyId }: Props) {
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/family/${familyId}`
    : '';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="bg-white text-orange-600 px-3 py-1 rounded-full text-sm shadow hover:bg-orange-50 transition"
    >
      {copied ? '✅ 已复制' : '📋 分享链接'}
    </button>
  );
}