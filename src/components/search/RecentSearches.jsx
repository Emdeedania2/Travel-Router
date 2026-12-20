'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RecentSearches() {
  const router = useRouter();
  const [searches, setSearches] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem('recentSearches');
    if (stored) {
      try {
        setSearches(JSON.parse(stored));
      } catch (e) {
        setSearches([]);
      }
    }
  }, []);

  const handleClick = (search) => {
    const params = new URLSearchParams({
      origin: search.origin,
      destination: search.destination,
      date: search.date,
      time: search.time || 'any',
      class: search.class || 'economy',
    });
    router.push(`/search?${params.toString()}`);
  };

  if (!searches.length) return null;

  return (
    <div className="mt-6">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Recent Searches</p>
      <div className="flex flex-wrap gap-2">
        {searches.map((search, index) => (
          <button
            key={index}
            onClick={() => handleClick(search)}
            className="px-3 py-1.5 bg-gray-100 dark:bg-dark-surface rounded-full text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            {search.origin} → {search.destination}
            {search.date && (
              <span className="text-gray-400 dark:text-gray-500 ml-1">
                {new Date(search.date).toLocaleDateString()}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}