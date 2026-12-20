'use client';

import { useState, useEffect } from 'react';
import { FiArrowUpRight } from 'react-icons/fi';

export default function SeasonalDeals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const res = await fetch('/api/admin/deals');
        if (res.ok) {
          const data = await res.json();
          setDeals(Array.isArray(data) ? data.filter((d) => d.active) : []);
        }
      } catch (error) {
        console.error('Failed to fetch deals:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDeals();
  }, []);

  if (loading || !deals || deals.length === 0) return null;

  return (
    <section className="space-y-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-medium tracking-tight text-ink-primary">
          Seasonal fares
        </h2>
        <span className="text-xs font-mono text-ink-muted tabular-nums">
          {deals.length} active
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {deals.map((deal) => (
          <a
            key={deal.id}
            href={deal.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group bg-ink-card hover:bg-ink-raised border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] rounded-xl p-5 transition-colors duration-150 ease-out-expo flex flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-medium text-ink-primary group-hover:text-accent-400 transition-colors duration-150">
                  {deal.title}
                </h3>
                <FiArrowUpRight
                  size={16}
                  strokeWidth={1.5}
                  className="text-ink-muted group-hover:text-ink-primary shrink-0 mt-0.5 transition-colors duration-150"
                />
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {deal.description}
              </p>
            </div>
            {deal.expiryDate && (
              <p className="text-xs font-mono text-ink-muted tabular-nums">
                Until {new Date(deal.expiryDate).toLocaleDateString()}
              </p>
            )}
          </a>
        ))}
      </div>
    </section>
  );
}
