'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function RouteManager() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ origin: '', destination: '' });

  const fetchRoutes = async () => {
    try {
      const res = await fetch('/api/admin/routes');
      if (res.ok) {
        const data = await res.json();
        setRoutes(data);
      }
    } catch (error) {
      console.error('Failed to fetch routes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.origin || !form.destination) {
      toast.error('Please enter both origin and destination');
      return;
    }

    try {
      const res = await fetch('/api/admin/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success('Route added');
        setForm({ origin: '', destination: '' });
        fetchRoutes();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to add route');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this route?')) return;
    try {
      const res = await fetch(`/api/admin/routes?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Route removed');
        fetchRoutes();
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Origin (e.g., Lagos)"
            value={form.origin}
            onChange={(e) => setForm({ ...form, origin: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
          <input
            type="text"
            placeholder="Destination (e.g., Abuja)"
            value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
        </div>
        <button type="submit" className="mt-4 px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg">
          Add Route
        </button>
      </form>

      <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-xl font-semibold mb-4">Popular Routes</h2>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>)}
          </div>
        ) : routes.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No routes added yet.</p>
        ) : (
          <div className="space-y-2">
            {routes.map((route) => (
              <div key={route.id} className="flex justify-between items-center p-4 bg-black/20 border border-white/10 rounded-xl">
                <span>{route.origin} → {route.destination}</span>
                <button onClick={() => handleDelete(route.id)} className="text-red-600 hover:underline text-sm">Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}