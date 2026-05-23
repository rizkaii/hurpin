'use client';

import { useEffect, useState } from 'react';
import { getProgress } from '@/lib/progress';

export default function StarCounter() {
  const [stars, setStars] = useState(0);

  useEffect(() => {
    const progress = getProgress();
    setStars(progress.stars);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex items-center gap-1.5 bg-yellow-400 px-4 py-2 rounded-full shadow-md border-b-4 border-yellow-600">
      <span className="text-lg">⭐</span>
      <span className="font-extrabold text-white text-sm">{stars}</span>
    </div>
  );
}
