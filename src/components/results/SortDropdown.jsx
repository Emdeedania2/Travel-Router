'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { FiChevronDown } from 'react-icons/fi';

export default function SortDropdown({ currentSort }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const options = [
    { value: 'best', label: 'Best value' },
    { value: 'price_asc', label: 'Lowest price' },
    { value: 'price_desc', label: 'Highest price' },
  ];

  const handleChange = (e) => {
    const value = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', value);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="relative">
      <select
        aria-label="Sort flights"
        value={currentSort || 'best'}
        onChange={handleChange}
        className="appearance-none h-9 pl-3.5 pr-8 border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] rounded-lg bg-ink-card hover:bg-ink-raised text-ink-primary text-sm font-medium transition-colors duration-150 cursor-pointer"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-ink-card text-ink-primary">
            {option.label}
          </option>
        ))}
      </select>
      <FiChevronDown
        size={14}
        strokeWidth={1.5}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
      />
    </div>
  );
}
