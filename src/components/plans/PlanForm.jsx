'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';

export default function PlanForm({ onSuccess }) {
  const [name, setName] = useState('');
  const [segments, setSegments] = useState([
    { origin: '', destination: '', date: '', class: 'economy' },
  ]);
  const [loading, setLoading] = useState(false);

  const addSegment = () => {
    setSegments([...segments, { origin: '', destination: '', date: '', class: 'economy' }]);
  };

  const removeSegment = (index) => {
    if (segments.length <= 1) return;
    setSegments(segments.filter((_, i) => i !== index));
  };

  const updateSegment = (index, field, value) => {
    const updated = [...segments];
    updated[index][field] = value;
    setSegments(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter a plan name');
      return;
    }

    const invalid = segments.some(s => !s.origin || !s.destination || !s.date);
    if (invalid) {
      toast.error('Please fill in all segment details');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, segments }),
      });
      if (res.ok) {
        toast.success('Plan created successfully');
        if (onSuccess) onSuccess();
        setName('');
        setSegments([{ origin: '', destination: '', date: '', class: 'economy' }]);
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to create plan');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Plan Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-primary-500 focus:border-primary-500 dark:bg-dark-surface dark:text-white"
          placeholder="My Lagos- Abuja Trip"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Trip Segments
        </label>
        {segments.map((segment, index) => (
          <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3 p-3 bg-gray-50 dark:bg-dark-surface rounded-lg">
            <input
              type="text"
              placeholder="From"
              value={segment.origin}
              onChange={(e) => updateSegment(index, 'origin', e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-dark-bg dark:text-white"
              required
            />
            <input
              type="text"
              placeholder="To"
              value={segment.destination}
              onChange={(e) => updateSegment(index, 'destination', e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-dark-bg dark:text-white"
              required
            />
            <input
              type="date"
              value={segment.date}
              onChange={(e) => updateSegment(index, 'date', e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-dark-bg dark:text-white"
              required
            />
            <div className="flex gap-2">
              <select
                value={segment.class}
                onChange={(e) => updateSegment(index, 'class', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-dark-bg dark:text-white"
              >
                <option value="economy">Economy</option>
                <option value="business">Business</option>
              </select>
              <button
                type="button"
                onClick={() => removeSegment(index)}
                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                ×
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={addSegment}
          className="text-primary-600 dark:text-primary-400 hover:underline text-sm"
        >
          + Add Segment
        </button>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
      >
        {loading ? 'Creating...' : 'Create Plan'}
      </button>
    </form>
  );
}