'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

const SearchContext = createContext();

export function SearchProvider({ children }) {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState({
    origin: '',
    destination: '',
    date: '',
    time: 'any',
    class: 'economy',
    sort: 'best',
  });

  useEffect(() => {
    setFilters({
      origin: searchParams.get('origin') || '',
      destination: searchParams.get('destination') || '',
      date: searchParams.get('date') || '',
      time: searchParams.get('time') || 'any',
      class: searchParams.get('class') || 'economy',
      sort: searchParams.get('sort') || 'best',
    });
  }, [searchParams]);

  const updateFilters = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  return (
    <SearchContext.Provider value={{ filters, updateFilters }}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
}