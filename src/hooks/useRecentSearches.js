'use client';

import { useState, useEffect } from 'react';
import { MAX_RECENT_SEARCHES } from '@/lib/constants.js';

export function useRecentSearches() {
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

  const addSearch = (search) => {
    const updated = [search, ...searches.filter(s =>
      !(s.origin === search.origin && s.destination === search.destination && s.date === search.date)
    )].slice(0, MAX_RECENT_SEARCHES);
    setSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  const clearSearches = () => {
    setSearches([]);
    localStorage.removeItem('recentSearches');
  };

  return { searches, addSearch, clearSearches };
}