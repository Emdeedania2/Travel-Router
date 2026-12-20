'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function DisclaimerEditor() {
  const [content, setContent] = useState('');
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDisclaimer = async () => {
      try {
        const res = await fetch('/api/admin/disclaimer');
        if (res.ok) {
          const data = await res.json();
          setContent(data.content || '');
          setActive(data.active !== undefined ? data.active : true);
        }
      } catch (error) {
        console.error('Failed to fetch disclaimer:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDisclaimer();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      toast.error('Please enter disclaimer content');
      return;
    }

    try {
      const res = await fetch('/api/admin/disclaimer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim(), active }),
      });
      if (res.ok) {
        toast.success('Disclaimer updated');
      } else {
        const data = await res.json();
        toast.error(data.error || 'Update failed');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  if (loading) {
    return <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">Loading...</div>;
  }

  return (
    <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Disclaimer Content
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows="4"
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            placeholder="Enter disclaimer text..."
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="active"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="w-4 h-4 text-primary-600"
          />
          <label htmlFor="active" className="text-sm text-gray-700 dark:text-gray-300">
            Show disclaimer banner
          </label>
        </div>
        <button
          type="submit"
          className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium"
        >
          Save Disclaimer
        </button>
      </form>
    </div>
  );
}