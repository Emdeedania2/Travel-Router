'use client';

import { useState, useRef, useEffect } from 'react';
import { FiSliders } from 'react-icons/fi';

export default function FilterDropdown({
  selectedStops,
  handleStopToggle,
  availableProviders,
  selectedProviders,
  handleProviderToggle,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeCount = selectedStops.length + selectedProviders.length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="h-9 px-3.5 inline-flex items-center gap-2 border border-ink-primary/[0.08] hover:border-ink-primary/[0.16] rounded-lg bg-ink-card hover:bg-ink-raised text-ink-primary text-sm font-medium transition-colors duration-150 cursor-pointer"
      >
        <FiSliders size={15} strokeWidth={1.5} className="text-ink-muted" />
        <span>Filter</span>
        {activeCount > 0 && (
          <span className="font-mono text-xs text-accent-400 tabular-nums">
            ({activeCount})
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-64 bg-ink-card rounded-xl shadow-2xl border border-ink-primary/[0.1] py-4 px-4 z-50 text-ink-primary space-y-4">
          <div className="space-y-2.5">
            <h4 className="text-xs font-medium text-ink-muted border-b border-ink-primary/[0.08] pb-2">
              Stops
            </h4>
            <div className="space-y-2">
              {[
                { label: 'Direct', val: '0' },
                { label: '1 stop', val: '1' },
                { label: '2+ stops', val: '2+' },
              ].map((stop) => (
                <label key={stop.val} className="flex items-center gap-2.5 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-ink-primary/20 bg-ink-raised accent-accent-500"
                    checked={selectedStops.includes(stop.val)}
                    onChange={() => handleStopToggle(stop.val)}
                  />
                  <span className="text-sm text-ink-secondary group-hover:text-ink-primary transition-colors">
                    {stop.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {availableProviders.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-medium text-ink-muted border-b border-ink-primary/[0.08] pb-2">
                Airlines
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {availableProviders.map((provider) => (
                  <label key={provider} className="flex items-center gap-2.5 cursor-pointer group">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded border-ink-primary/20 bg-ink-raised accent-accent-500"
                      checked={selectedProviders.includes(provider)}
                      onChange={() => handleProviderToggle(provider)}
                    />
                    <span
                      className="text-sm text-ink-secondary group-hover:text-ink-primary transition-colors truncate"
                      title={provider}
                    >
                      {provider}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
