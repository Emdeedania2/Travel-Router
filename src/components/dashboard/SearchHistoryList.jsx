'use client';

import Link from 'next/link';

export default function SearchHistoryList({ searches }) {
  if (!searches || searches.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        No search history found
      </div>
    );
  }

  const formatQuery = (query) => {
    try {
      const parsed = typeof query === 'string' ? JSON.parse(query) : query;
      return `${parsed.origin || ''} → ${parsed.destination || ''}`;
    } catch {
      return 'Search';
    }
  };

  return (
    <div className="space-y-3">
      {searches.map((search) => {
        const queryStr = formatQuery(search.query);
        const params = new URLSearchParams(
          typeof search.query === 'string' ? JSON.parse(search.query) : search.query
        );
        return (
          <Link
            key={search.id}
            href={`/search?${params.toString()}`}
            className="block p-4 bg-white/5 backdrop-blur-md rounded-lg shadow-lg hover:shadow-xl hover:bg-white/10 transition-all border border-white/10"
          >
            <p className="font-medium text-white">{queryStr}</p>
            <p className="text-sm text-gray-400">
              {new Date(search.createdAt).toLocaleString()}
            </p>
          </Link>
        );
      })}
    </div>
  );
}