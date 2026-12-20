'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export function useSearchLimit() {
  const { data: session } = useSession();
  const [remaining, setRemaining] = useState(3);
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    if (!session) {
      setRemaining(3);
      setIsPro(false);
      return;
    }

    const fetchLimit = async () => {
      try {
        const res = await fetch('/api/user/search-limit');
        if (res.ok) {
          const data = await res.json();
          setRemaining(data.remaining);
          setIsPro(data.isPro);
        }
      } catch (error) {
        console.error('Failed to fetch search limit:', error);
      }
    };

    fetchLimit();
  }, [session]);

  return { remaining, isPro };
}