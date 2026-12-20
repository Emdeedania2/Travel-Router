'use client';

import { useState, useEffect, useRef } from 'react';
import { useDebounce } from '@/hooks/useDebounce.js';
import { FiNavigation, FiGlobe } from 'react-icons/fi';

export default function AutocompleteInput({ label, placeholder, value, onChange, required, className = '' }) {
  const [suggestions, setSuggestions] = useState([]);

  const topLocations = [
    ...(label === 'To'
      ? [{ code: 'ANY', city: 'Anywhere', name: 'Explore destinations', country: 'Nigeria', isGlobal: true }]
      : []),
    { code: 'LOS', city: 'Lagos', name: 'Murtala Muhammed Airport', country: 'Nigeria' },
    { code: 'ABV', city: 'Abuja', name: 'Nnamdi Azikiwe International', country: 'Nigeria' },
    { code: 'PHC', city: 'Port Harcourt', name: 'Port Harcourt International', country: 'Nigeria' },
    { code: 'ENU', city: 'Enugu', name: 'Akanu Ibiam International', country: 'Nigeria' },
    { code: 'KAN', city: 'Kano', name: 'Mallam Aminu Kano International', country: 'Nigeria' },
    { code: 'CBQ', city: 'Calabar', name: 'Margaret Ekpo International', country: 'Nigeria' },
  ];

  const [inputValue, setInputValue] = useState(value || '');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(inputValue, 300);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (value && value !== inputValue && !showSuggestions) {
      setInputValue(value);
    }
  }, [value]);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setSuggestions(topLocations);
      return;
    }

    const searchAirports = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/airports/search?q=${encodeURIComponent(debouncedQuery)}`);
        const data = await res.json();
        setSuggestions(Array.isArray(data) && data.length > 0 ? data : topLocations);
      } catch (err) {
        setSuggestions(topLocations);
      } finally {
        setLoading(false);
      }
    };

    searchAirports();
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (suggestion) => {
    if (suggestion.code === 'ANY') {
      setInputValue('Anywhere');
      onChange('ANY');
    } else {
      setInputValue(suggestion.city);
      onChange(suggestion.code);
    }
    setShowSuggestions(false);
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    onChange(val);
    setShowSuggestions(true);
  };

  const highlightMatch = (text, query) => {
    if (!query || !text) return text;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.toString().split(new RegExp(`(${escaped})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <span key={i} className="font-medium text-ink-primary">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  return (
    <div className={`relative ${className}`} ref={wrapperRef}>
      {label && (
        <label className="block text-xs text-ink-muted mb-1.5">
          {label}
        </label>
      )}
      <input
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleChange}
        onFocus={() => setShowSuggestions(true)}
        className="w-full h-11 px-3.5 bg-ink-raised text-ink-primary placeholder-ink-muted rounded-[10px] border border-ink-primary/[0.08] focus:border-accent-500 text-sm font-normal transition-colors duration-150"
        required={required}
        autoComplete="off"
      />
      {loading && (
        <div className="absolute right-3 bottom-3">
          <div className="w-4 h-4 border-2 border-ink-muted border-t-ink-primary rounded-full animate-spin" />
        </div>
      )}
      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute z-50 w-full min-w-[260px] mt-1.5 bg-ink-card border border-ink-primary/[0.1] rounded-xl shadow-2xl max-h-72 overflow-y-auto py-1">
          {suggestions.map((item) => (
            <li
              key={item.code}
              onClick={() => handleSelect(item)}
              className="px-3.5 py-2.5 hover:bg-ink-raised cursor-pointer flex items-start gap-3 transition-colors duration-150"
            >
              <div className="w-5 pt-0.5 text-ink-muted shrink-0">
                {item.isGlobal ? (
                  <FiGlobe size={16} strokeWidth={1.5} />
                ) : (
                  <FiNavigation size={16} strokeWidth={1.5} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-sm font-medium text-ink-primary truncate">
                    {highlightMatch(item.city, debouncedQuery)}
                  </span>
                  <span className="text-xs font-mono text-accent-400 bg-ink-raised px-1.5 py-0.5 rounded border border-ink-primary/[0.08] shrink-0">
                    {item.code}
                  </span>
                </div>
                <span className="block text-xs text-ink-muted truncate mt-0.5">
                  {highlightMatch(item.name, debouncedQuery)} · {item.country}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
