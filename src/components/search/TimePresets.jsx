'use client';

export default function TimePresets({ selected, onChange }) {
  const presets = [
    { value: 'any', label: 'Any Time' },
    { value: 'morning', label: 'Morning' },
    { value: 'afternoon', label: 'Afternoon' },
    { value: 'evening', label: 'Evening' },
  ];

  const getTimeRange = (preset) => {
    if (preset === 'morning') return '06:00';
    if (preset === 'afternoon') return '12:00';
    if (preset === 'evening') return '18:00';
    return '';
  };

  const handleSelect = (value) => {
    if (value === 'any') {
      onChange('any');
      return;
    }
    onChange(getTimeRange(value));
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        Time
      </label>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset.value}
            type="button"
            onClick={() => handleSelect(preset.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              (preset.value === 'any' && selected === 'any') ||
              (preset.value !== 'any' && selected === getTimeRange(preset.value))
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 dark:bg-dark-surface text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
      {selected !== 'any' && (
        <input
          type="time"
          value={selected}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2 px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-dark-surface dark:text-white text-sm"
        />
      )}
    </div>
  );
}