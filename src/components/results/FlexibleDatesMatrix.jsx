'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { FiCalendar } from 'react-icons/fi';

export default function FlexibleDatesMatrix({ dates }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  if (!dates || dates.length === 0) return null;

  const validPrices = dates.filter((d) => d.price !== null).map((d) => d.price);
  const cheapestPrice = validPrices.length > 0 ? Math.min(...validPrices) : null;

  const handleDateClick = (newDate) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('date', newDate);
    router.push(`/search?${params.toString()}`);
  };

  const formatShortDate = (dateString) => {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(d);
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-medium text-ink-primary">
          <FiCalendar size={16} strokeWidth={1.5} className="text-ink-muted" />
          <span>Flexible dates</span>
        </div>
        <span className="text-xs text-ink-muted">7-day fare window</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
        {dates.map((item, idx) => {
          const isCheapest = item.price !== null && item.price === cheapestPrice;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleDateClick(item.date)}
              className={`flex flex-col items-start justify-between p-3 rounded-xl border text-left transition-colors duration-150 ${
                item.isTarget
                  ? 'bg-ink-raised border-accent-500'
                  : 'bg-ink-card border-ink-primary/[0.08] hover:border-ink-primary/[0.16] hover:bg-ink-raised'
              }`}
            >
              <span className="text-xs text-ink-secondary">{formatShortDate(item.date)}</span>
              <span
                className={`font-mono text-sm font-medium tabular-nums mt-1.5 ${
                  isCheapest ? 'text-positive' : item.isTarget ? 'text-accent-400' : 'text-ink-primary'
                }`}
              >
                {item.price ? formatPrice(item.price) : '—'}
              </span>
              <span className="text-[11px] text-ink-muted mt-0.5 h-4">
                {isCheapest ? 'Lowest' : item.isTarget ? 'Selected' : ''}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
