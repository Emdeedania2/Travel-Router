'use client';

import ResultCard from './ResultCard.jsx';

export default function ResultsList({ results }) {
  if (!results || results.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          No results found. Try adjusting your search criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {results.map((item, index) => (
        <ResultCard key={item.id || index} item={item} />
      ))}
    </div>
  );
}