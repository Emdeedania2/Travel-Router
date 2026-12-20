'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export function useSearchFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [filters, setFilters] = useState({
    origin: searchParams.get('origin') || '',
    destination: searchParams.get('destination') || '',
    date: searchParams.get('date') || '',
    time: searchParams.get('time') || 'any',
    class: searchParams.get('class') || 'economy',
    sort: searchParams.get('sort') || 'best',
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
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
    router.push(`/search?${params.toString()}`);
  };

  const resetFilters = () => {
    router.push('/search');
  };

  return { filters, setFilters: updateFilters, resetFilters };
}