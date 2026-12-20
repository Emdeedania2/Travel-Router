'use client';

import { useState, useEffect } from 'react';
import SearchHistoryList from '@/components/dashboard/SearchHistoryList.jsx';
import SettingsSidebar from '@/components/layout/SettingsSidebar.jsx';

export default function SearchHistorySettings() {
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch('/api/user/search-history');
        if (res.ok) {
          const data = await res.json();
          setSearches(data);
        }
      } catch (error) {
        console.error('Failed to fetch search history:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1">
          <SettingsSidebar />
        </div>
        <div className="md:col-span-3">
          <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
            <h2 className="text-xl font-semibold mb-4">Search History</h2>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-white/10 rounded animate-pulse"></div>)}
              </div>
            ) : (
              <SearchHistoryList searches={searches} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}