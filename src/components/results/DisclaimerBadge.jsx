'use client';

import { useState, useEffect } from 'react';
import { prisma } from '@/lib/db/prisma.js';

export default function DisclaimerBadge() {
  const [content, setContent] = useState(null);

  useEffect(() => {
    const fetchDisclaimer = async () => {
      try {
        const res = await fetch('/api/admin/disclaimer');
        if (res.ok) {
          const data = await res.json();
          if (data.active) {
            setContent(data.content);
          }
        }
      } catch (error) {
        console.error('Failed to fetch disclaimer:', error);
      }
    };
    fetchDisclaimer();
  }, []);

  if (!content) return null;

  return (
    <div className="mt-3 p-3 bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-white/30 dark:border-white/10 rounded-xl shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
      <p className="text-xs font-medium text-gray-900 dark:text-gray-100 text-center drop-shadow-sm">
        {content}
      </p>
    </div>
  );
}