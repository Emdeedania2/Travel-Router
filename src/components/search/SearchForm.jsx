'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiSearch, FiRepeat, FiChevronDown, FiPlus, FiX } from 'react-icons/fi';
import AutocompleteInput from './AutocompleteInput.jsx';
import CustomDatePicker from './CustomDatePicker.jsx';
import SharePopup from './SharePopup.jsx';
import { useSearchFilters } from '@/hooks/useSearchFilters.js';
import { useSearchLimit } from '@/hooks/useSearchLimit.js';
import toast from 'react-hot-toast';

export default function SearchForm() {
  const router = useRouter();
  const { filters } = useSearchFilters();
  const { remaining, isPro } = useSearchLimit();

  const [tripType, setTripType] = useState('one-way');
  const [classType, setClassType] = useState(filters.class || 'economy');
  const [passengers, setPassengers] = useState(1);

  const [origin, setOrigin] = useState(filters.origin || '');
  const [destination, setDestination] = useState(filters.destination || '');
  const [date, setDate] = useState(filters.date || '');
  const [returnDate, setReturnDate] = useState(filters.returnDate || '');

  const [segments, setSegments] = useState([
    { origin: '', destination: '', date: '' },
    { origin: '', destination: '', date: '' },
  ]);

  useEffect(() => {
    setOrigin(filters.origin || '');
    setDestination(filters.destination || '');
    setDate(filters.date || '');
    setClassType(filters.class || 'economy');
  }, [filters]);

  const handleSwap = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const updateSegment = (index, field, value) => {
    const newSegments = [...segments];
    newSegments[index][field] = value;
    setSegments(newSegments);
  };

  const addSegment = () => {
    if (segments.length >= 6) {
      toast.error('Maximum 6 segments allowed');
      return;
    }
    setSegments([...segments, { origin: '', destination: '', date: '' }]);
  };

  const removeSegment = (index) => {
    if (segments.length <= 2) return;
    setSegments(segments.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isPro && remaining <= 0) {
      toast.error('Free search limit reached. Upgrade to Pro for unlimited searches.');
      router.push('/settings/subscription');
      return;
    }

    if (tripType === 'multi-city') {
      const invalid = segments.some((s) => !s.origin || !s.destination || !s.date);
      if (invalid) {
        toast.error('Please fill in all segment details.');
        return;
      }
      const encoded = encodeURIComponent(JSON.stringify(segments));
      router.push(`/search?mode=flights&class=${classType}&multi=${encoded}`);
    } else {
      if (!origin || !destination || !date) {
        toast.error('Please fill in origin, destination, and departure date.');
        return;
      }
      if (tripType === 'round-trip' && !returnDate) {
        toast.error('Please select a return date for round trips.');
        return;
      }

      if (destination === 'ANY' || destination.toLowerCase() === 'anywhere') {
        const params = new URLSearchParams({
          origin,
          date,
          class: classType,
          passengers,
        });
        router.push(`/explore?${params.toString()}`);
        return;
      }

      const params = new URLSearchParams({
        origin,
        destination,
        date,
        class: classType,
        mode: 'flights',
        type: tripType,
        passengers,
      });

      if (tripType === 'round-trip') {
        params.append('returnDate', returnDate);
      }

      router.push(`/search?${params.toString()}`);
    }
  };

  const placeholderText = 'City or airport';

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="bg-ink-card/95 border border-ink-primary/[0.08] rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4">
        {/* Top Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-ink-primary/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            {/* Trip Type */}
            <div className="relative">
              <select
                aria-label="Trip type"
                value={tripType}
                onChange={(e) => setTripType(e.target.value)}
                className="appearance-none h-9 bg-ink-raised text-ink-primary pl-3 pr-8 rounded-lg text-sm font-normal border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] transition-colors duration-150 cursor-pointer"
              >
                <option className="bg-ink-card text-ink-primary" value="one-way">One-way</option>
                <option className="bg-ink-card text-ink-primary" value="round-trip">Round trip</option>
                <option className="bg-ink-card text-ink-primary" value="multi-city">Multi-city</option>
              </select>
              <FiChevronDown
                size={14}
                strokeWidth={1.5}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
            </div>

            {/* Passengers */}
            <div className="relative">
              <select
                aria-label="Passengers"
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value))}
                className="appearance-none h-9 bg-ink-raised text-ink-primary pl-3 pr-8 rounded-lg text-sm font-normal border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] transition-colors duration-150 cursor-pointer tabular-nums"
              >
                {[1, 2, 3, 4, 5, 6].map((num) => (
                  <option key={num} className="bg-ink-card text-ink-primary" value={num}>
                    {num} {num > 1 ? 'passengers' : 'passenger'}
                  </option>
                ))}
              </select>
              <FiChevronDown
                size={14}
                strokeWidth={1.5}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
            </div>

            {/* Cabin Class */}
            <div className="relative">
              <select
                aria-label="Cabin class"
                value={classType}
                onChange={(e) => setClassType(e.target.value)}
                className="appearance-none h-9 bg-ink-raised text-ink-primary pl-3 pr-8 rounded-lg text-sm font-normal border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] transition-colors duration-150 cursor-pointer"
              >
                <option className="bg-ink-card text-ink-primary" value="economy">Economy</option>
                <option className="bg-ink-card text-ink-primary" value="business">Business</option>
                <option className="bg-ink-card text-ink-primary" value="first">First class</option>
              </select>
              <FiChevronDown
                size={14}
                strokeWidth={1.5}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
            </div>
          </div>

          <SharePopup />
        </div>

        {/* Route Inputs */}
        {tripType !== 'multi-city' ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-3">
              <AutocompleteInput
                label="From"
                placeholder={placeholderText}
                value={origin}
                onChange={setOrigin}
                required
              />
            </div>

            <div className="flex justify-center md:col-span-1">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap origin and destination"
                className="h-11 w-11 inline-flex items-center justify-center rounded-[10px] bg-ink-raised hover:bg-ink-hover text-ink-secondary hover:text-ink-primary border border-ink-primary/[0.08] transition-colors duration-150 ease-out-expo active:scale-[0.98]"
              >
                <FiRepeat size={16} strokeWidth={1.5} />
              </button>
            </div>

            <div className="md:col-span-3">
              <AutocompleteInput
                label="To"
                placeholder={placeholderText}
                value={destination}
                onChange={setDestination}
                required
              />
            </div>

            <div className={tripType === 'round-trip' ? 'md:col-span-2' : 'md:col-span-3'}>
              <label className="block text-xs text-ink-muted mb-1.5">
                Departure
              </label>
              <CustomDatePicker
                value={date}
                onChange={setDate}
                required
              />
            </div>

            {tripType === 'round-trip' && (
              <div className="md:col-span-2">
                <label className="block text-xs text-ink-muted mb-1.5">
                  Return
                </label>
                <CustomDatePicker
                  value={returnDate}
                  onChange={setReturnDate}
                  required
                />
              </div>
            )}

            <div className={tripType === 'round-trip' ? 'md:col-span-12 lg:col-span-12 pt-1 flex justify-end' : 'md:col-span-2'}>
              <button
                type="submit"
                className="w-full h-11 px-5 bg-accent-500 hover:bg-accent-600 text-ink-bg font-medium rounded-[10px] text-sm inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out-expo"
              >
                <FiSearch size={16} strokeWidth={1.75} />
                <span>Search</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {segments.map((seg, i) => (
              <div
                key={i}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end p-3 bg-ink-bg/60 rounded-xl border border-ink-primary/[0.06]"
              >
                <div className="md:col-span-4">
                  <AutocompleteInput
                    label={i === 0 ? 'From' : undefined}
                    placeholder={`From (${placeholderText})`}
                    value={seg.origin}
                    onChange={(v) => updateSegment(i, 'origin', v)}
                    required
                  />
                </div>
                <div className="md:col-span-4">
                  <AutocompleteInput
                    label={i === 0 ? 'To' : undefined}
                    placeholder={`To (${placeholderText})`}
                    value={seg.destination}
                    onChange={(v) => updateSegment(i, 'destination', v)}
                    required
                  />
                </div>
                <div className={segments.length > 2 ? 'md:col-span-3' : 'md:col-span-4'}>
                  {i === 0 && (
                    <label className="block text-xs text-ink-muted mb-1.5">
                      Departure
                    </label>
                  )}
                  <CustomDatePicker
                    value={seg.date}
                    onChange={(val) => updateSegment(i, 'date', val)}
                    required
                  />
                </div>
                {segments.length > 2 && (
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeSegment(i)}
                      aria-label="Remove flight leg"
                      className="h-11 w-11 inline-flex items-center justify-center rounded-[10px] bg-ink-raised hover:bg-ink-hover text-ink-muted hover:text-negative border border-ink-primary/[0.08] transition-colors duration-150"
                    >
                      <FiX size={16} strokeWidth={1.5} />
                    </button>
                  </div>
                )}
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={addSegment}
                className="h-10 px-4 inline-flex items-center gap-2 bg-ink-raised hover:bg-ink-hover text-ink-primary text-sm font-medium rounded-[10px] border border-ink-primary/[0.08] transition-colors duration-150"
              >
                <FiPlus size={16} strokeWidth={1.5} />
                <span>Add flight</span>
              </button>

              <button
                type="submit"
                className="h-11 px-6 bg-accent-500 hover:bg-accent-600 text-ink-bg font-medium rounded-[10px] text-sm inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out-expo"
              >
                <FiSearch size={16} strokeWidth={1.75} />
                <span>Search flights</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
