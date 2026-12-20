'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { FiBell, FiInfo, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';

import ResultsList from '@/components/results/ResultsList.jsx';
import SortDropdown from '@/components/results/SortDropdown.jsx';
import FilterDropdown from '@/components/results/FilterDropdown.jsx';
import SearchLimitNotice from '@/components/results/SearchLimitNotice.jsx';
import LoadingSkeleton from '@/components/results/LoadingSkeleton.jsx';
import FlexibleDatesMatrix from '@/components/results/FlexibleDatesMatrix.jsx';
import PriceTrendCard from '@/components/results/PriceTrendCard.jsx';
import PriceAlertModal from '@/components/alerts/PriceAlertModal.jsx';

function SearchPageContent() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const origin = searchParams.get('origin') || '';
  const destination = searchParams.get('destination') || '';
  const date = searchParams.get('date') || '';
  const time = searchParams.get('time') || 'any';
  const classType = searchParams.get('class') || 'economy';
  const sort = searchParams.get('sort') || 'best';

  const [rawResults, setRawResults] = useState([]);
  const [flexibleDates, setFlexibleDates] = useState([]);
  const [weekAverage, setWeekAverage] = useState(null);
  const [displayedResults, setDisplayedResults] = useState([]);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);

  const [selectedStops, setSelectedStops] = useState([]);
  const [selectedProviders, setSelectedProviders] = useState([]);
  const [availableProviders, setAvailableProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [limitReached, setLimitReached] = useState(false);

  useEffect(() => {
    if (!origin || !destination || !date) {
      setError('Missing search parameters.');
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      setLimitReached(false);

      try {
        const params = new URLSearchParams({ origin, destination, date, time, class: classType, sort });
        const res = await fetch(`/api/aggregate/search?${params.toString()}`);
        const data = await res.json();

        if (res.status === 429) {
          setLimitReached(true);
          setRawResults([]);
          toast.error('Daily search limit reached. Upgrade to Pro.');
          return;
        }

        if (!res.ok) throw new Error(data.error || 'Failed to fetch results');
        setRawResults(data.flights || []);
        setFlexibleDates(data.flexibleDates || []);
        setWeekAverage(data.weekAverage || null);

        const providers = [
          ...new Set((data.flights || []).map((item) => item.provider || item.airlineCode).filter(Boolean)),
        ];
        setAvailableProviders(providers);
      } catch (err) {
        setError(err.message);
        toast.error('Something went wrong. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [origin, destination, date, time, classType, sort]);

  useEffect(() => {
    let filtered = [...rawResults];

    if (selectedStops.length > 0) {
      filtered = filtered.filter((item) => {
        const stops = item.stops || 0;
        if (stops === 0 && selectedStops.includes('0')) return true;
        if (stops === 1 && selectedStops.includes('1')) return true;
        if (stops > 1 && selectedStops.includes('2+')) return true;
        return false;
      });
    }

    if (selectedProviders.length > 0) {
      filtered = filtered.filter((item) => {
        const provider = item.provider || item.airlineCode;
        return selectedProviders.includes(provider);
      });
    }

    if (sort === 'best' || sort === 'price_asc') {
      filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sort === 'price_desc') {
      filtered.sort((a, b) => (b.price || 0) - (a.price || 0));
    }

    setDisplayedResults(filtered);
  }, [rawResults, selectedStops, selectedProviders, sort]);

  const handleStopToggle = (stopValue) => {
    setSelectedStops((prev) =>
      prev.includes(stopValue) ? prev.filter((s) => s !== stopValue) : [...prev, stopValue]
    );
  };

  const handleProviderToggle = (provider) => {
    setSelectedProviders((prev) =>
      prev.includes(provider) ? prev.filter((p) => p !== provider) : [...prev, provider]
    );
  };

  if (loading) return <LoadingSkeleton />;
  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-16 text-center">
        <p className="text-sm text-negative">{error}</p>
      </div>
    );
  }
  if (limitReached) return <SearchLimitNotice />;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      {/* Route Summary Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-ink-primary/[0.08]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-accent-400">
            <span>{origin.toUpperCase()}</span>
            <FiArrowRight size={13} strokeWidth={1.5} className="text-ink-muted" />
            <span>{destination.toUpperCase()}</span>
            <span className="text-ink-muted">·</span>
            <span className="text-ink-secondary tabular-nums">{date}</span>
            <span className="text-ink-muted">·</span>
            <span className="text-ink-secondary capitalize">{classType}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-ink-primary">
            Available flights
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsAlertModalOpen(true)}
            className="h-9 px-3.5 inline-flex items-center gap-2 bg-ink-card hover:bg-ink-raised text-ink-primary border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] rounded-lg text-sm font-medium transition-colors duration-150"
          >
            <FiBell size={15} strokeWidth={1.5} className="text-accent-400" />
            <span>Track prices</span>
          </button>

          <FilterDropdown
            selectedStops={selectedStops}
            handleStopToggle={handleStopToggle}
            availableProviders={availableProviders}
            selectedProviders={selectedProviders}
            handleProviderToggle={handleProviderToggle}
          />

          <SortDropdown currentSort={sort} />
        </div>
      </div>

      {flexibleDates && flexibleDates.length > 0 && (
        <FlexibleDatesMatrix dates={flexibleDates} origin={origin} destination={destination} />
      )}

      {displayedResults.length > 0 && weekAverage && (
        <PriceTrendCard
          cheapestPrice={displayedResults[0].price}
          averagePrice={weekAverage}
        />
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-secondary tabular-nums">
          {displayedResults.length} {displayedResults.length === 1 ? 'flight' : 'flights'} found
        </p>
      </div>

      <ResultsList results={displayedResults} />

      <div className="mt-8 p-4 bg-ink-card border border-ink-primary/[0.08] rounded-xl flex items-center justify-center gap-2 text-xs text-ink-muted">
        <FiInfo size={15} strokeWidth={1.5} className="shrink-0" />
        <span>Displayed currencies may differ from the currency charged on the airline booking site.</span>
      </div>

      <PriceAlertModal
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        origin={origin}
        destination={destination}
        date={date}
      />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-6 py-12 text-sm text-ink-muted">
          Loading flights
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
