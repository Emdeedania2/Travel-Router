'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiMapPin, FiNavigation, FiSearch, FiX, FiArrowLeft } from 'react-icons/fi';
import AutocompleteInput from '@/components/search/AutocompleteInput.jsx';

export default function VacationsClient({ spots }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [origin, setOrigin] = useState('');
  const [date, setDate] = useState('');

  const domesticCount = spots.filter((s) => s.state.toLowerCase().includes('nigeria')).length;
  const globalCount = spots.length - domesticCount;

  const filteredSpots = spots.filter((spot) => {
    const matchesQuery =
      spot.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      spot.state.toLowerCase().includes(searchTerm.toLowerCase()) ||
      spot.destCode.toLowerCase().includes(searchTerm.toLowerCase());

    const isNigeria = spot.state.toLowerCase().includes('nigeria');
    if (regionFilter === 'domestic' && !isNigeria) return false;
    if (regionFilter === 'global' && isNigeria) return false;
    return matchesQuery;
  });

  const handleBookFlight = (e) => {
    e.preventDefault();
    if (!origin || !date) return;
    const params = new URLSearchParams({
      origin,
      destination: selectedRoute.destCode,
      date,
      class: 'economy',
      mode: 'flights',
      type: 'one-way',
      passengers: '1',
    });
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-ink-primary">
            Vacations
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary max-w-2xl leading-relaxed">
            Fifty domestic Nigerian and global destinations. Choose a destination to check airlines flying there.
          </p>
        </div>
        <Link
          href="/"
          className="h-9 px-3.5 inline-flex items-center gap-2 bg-ink-card hover:bg-ink-raised text-ink-secondary hover:text-ink-primary rounded-lg border border-ink-primary/[0.08] text-sm font-medium transition-colors duration-150 w-fit"
        >
          <FiArrowLeft size={16} strokeWidth={1.5} />
          <span>Back to search</span>
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 bg-ink-card border border-ink-primary/[0.08] rounded-[10px] w-fit">
          {[
            { id: 'all', label: 'All', count: spots.length },
            { id: 'domestic', label: 'Nigeria', count: domesticCount },
            { id: 'global', label: 'Global', count: globalCount },
          ].map((tab) => {
            const active = regionFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegionFilter(tab.id)}
                className={`h-8 px-3 rounded-[6px] text-sm font-medium inline-flex items-center gap-1.5 transition-colors duration-150 ${
                  active
                    ? 'bg-ink-raised text-ink-primary'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-xs font-mono text-ink-muted tabular-nums">{tab.count}</span>
              </button>
            );
          })}
        </div>

        <div className="relative flex-1 sm:max-w-sm">
          <FiSearch
            size={16}
            strokeWidth={1.5}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
          />
          <input
            type="text"
            className="w-full h-10 pl-10 pr-3.5 bg-ink-raised border border-ink-primary/[0.08] focus:border-accent-500 rounded-[10px] text-sm text-ink-primary placeholder-ink-muted transition-colors duration-150"
            placeholder="Search destinations or airport codes"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredSpots.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSpots.map((spot) => (
            <article
              key={spot.id}
              className="bg-ink-card border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] rounded-2xl overflow-hidden transition-colors duration-150 flex flex-col"
            >
              <div className="aspect-[16/10] overflow-hidden relative bg-ink-deepest">
                <img
                  src={spot.image}
                  alt={spot.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-ink-bg/85 backdrop-blur-sm border border-ink-primary/[0.12] font-mono text-xs text-accent-400">
                  {spot.destCode}
                </span>
              </div>

              <div className="p-5 flex flex-col flex-1 justify-between gap-5">
                <div className="space-y-2">
                  <div>
                    <h2 className="text-lg font-medium text-ink-primary leading-snug">
                      {spot.name}
                    </h2>
                    <div className="flex items-center gap-1.5 text-xs text-ink-muted mt-1">
                      <FiMapPin size={13} strokeWidth={1.5} className="shrink-0" />
                      <span>{spot.state}</span>
                    </div>
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {spot.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRoute(spot)}
                  className="w-full h-10 px-4 inline-flex items-center justify-center gap-2 bg-ink-raised hover:bg-accent-500 text-ink-primary hover:text-ink-bg border border-ink-primary/[0.08] hover:border-accent-500 rounded-[10px] text-sm font-medium active:scale-[0.98] transition-[background-color,color,border-color,transform] duration-150 ease-out-expo"
                >
                  <FiNavigation size={15} strokeWidth={1.5} />
                  <span>Check airlines going</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-6 bg-ink-card border border-ink-primary/[0.08] rounded-2xl space-y-3">
          <FiSearch size={24} strokeWidth={1.5} className="mx-auto text-ink-muted" />
          <h2 className="text-lg font-medium text-ink-primary">No matching destinations</h2>
          <p className="text-sm text-ink-secondary">
            No vacation spots matched &ldquo;{searchTerm}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setRegionFilter('all');
            }}
            className="mt-2 h-9 px-4 bg-ink-raised hover:bg-ink-hover text-ink-primary text-sm font-medium rounded-lg border border-ink-primary/[0.08] transition-colors duration-150"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Booking Modal */}
      {selectedRoute && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setSelectedRoute(null)}
        >
          <div
            className="bg-ink-card border border-ink-primary/[0.1] rounded-2xl p-6 w-full max-w-md shadow-2xl relative space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-block font-mono text-xs text-accent-400">
                  Destination · {selectedRoute.destCode}
                </span>
                <h2 className="text-xl font-medium text-ink-primary">
                  Fly to {selectedRoute.name}
                </h2>
                <p className="text-sm text-ink-secondary">
                  Choose your departure city and travel date to compare airlines.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelectedRoute(null)}
                className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-ink-raised transition-colors duration-150"
              >
                <FiX size={18} strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleBookFlight} className="space-y-4">
              <AutocompleteInput
                label="From"
                placeholder="City or airport"
                value={origin}
                onChange={setOrigin}
                required
              />

              <div>
                <label className="block text-xs text-ink-muted mb-1.5">
                  Departure date
                </label>
                <input
                  type="date"
                  value={date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 px-3.5 bg-ink-raised border border-ink-primary/[0.08] focus:border-accent-500 text-ink-primary text-sm font-mono rounded-[10px] transition-colors duration-150 [color-scheme:dark]"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 px-5 bg-accent-500 hover:bg-accent-600 text-ink-bg font-medium rounded-[10px] text-sm active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out-expo"
              >
                Search flights
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
