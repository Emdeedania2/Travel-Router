'use client';

import { FiTrendingDown, FiTrendingUp } from 'react-icons/fi';

export default function PriceTrendCard({ cheapestPrice, averagePrice }) {
  if (!cheapestPrice || !averagePrice) return null;

  const isLow = cheapestPrice < averagePrice;
  const difference = Math.abs(averagePrice - cheapestPrice);
  const percentDiff = Math.round((difference / averagePrice) * 100);

  return (
    <div className="w-full bg-ink-card border border-ink-primary/[0.08] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-3.5">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
            isLow
              ? 'bg-positive/10 border-positive/25 text-positive'
              : 'bg-accent-500/10 border-accent-500/25 text-accent-400'
          }`}
        >
          {isLow ? <FiTrendingDown size={18} strokeWidth={1.5} /> : <FiTrendingUp size={18} strokeWidth={1.5} />}
        </div>
        <div className="space-y-0.5">
          <h3 className="text-sm font-medium text-ink-primary">
            {isLow ? 'Fares are below the 7-day average' : 'Fares are above the 7-day average'}
          </h3>
          <p className="text-xs text-ink-secondary tabular-nums">
            {isLow
              ? `Lowest fare today is ${percentDiff}% cheaper than the weekly average.`
              : `Lowest fare today is ${percentDiff}% higher than the weekly average.`}
          </p>
        </div>
      </div>

      <span
        className={`px-3 py-1.5 rounded-lg text-xs font-medium border w-fit shrink-0 ${
          isLow
            ? 'bg-positive/10 border-positive/25 text-positive'
            : 'bg-ink-raised border-ink-primary/[0.1] text-ink-secondary'
        }`}
      >
        {isLow ? 'Good time to book' : 'Consider flexible dates'}
      </span>
    </div>
  );
}
