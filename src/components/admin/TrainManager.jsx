'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function TrainManager() {
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    origin: '',
    originCode: '',
    destination: '',
    destinationCode: '',
    departures: [],
    classes: { economy: { price: 0, baggage: 20 }, business: { price: 0, baggage: 20 } },
    duration: '',
    provider: 'Nigerian Railway Corporation',
  });

  const fetchTrains = async () => {
    try {
      const res = await fetch('/api/admin/trains');
      if (res.ok) {
        const data = await res.json();
        setTrains(data);
      }
    } catch (error) {
      console.error('Failed to fetch trains:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrains();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.origin || !form.destination || !form.departures.length || !form.classes) {
      toast.error('Please fill in all required fields');
      return;
    }

    const method = editingId ? 'PUT' : 'POST';
    const body = editingId ? { id: editingId, ...form } : form;

    try {
      const res = await fetch('/api/admin/trains', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(editingId ? 'Train updated' : 'Train created');
        setForm({
          origin: '',
          originCode: '',
          destination: '',
          destinationCode: '',
          departures: [],
          classes: { economy: { price: 0, baggage: 20 }, business: { price: 0, baggage: 20 } },
          duration: '',
          provider: 'Nigerian Railway Corporation',
        });
        setEditingId(null);
        fetchTrains();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Operation failed');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this train schedule?')) return;
    try {
      const res = await fetch(`/api/admin/trains?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Train deleted');
        fetchTrains();
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleEdit = (train) => {
    setEditingId(train.id);
    setForm({
      origin: train.origin,
      originCode: train.originCode || '',
      destination: train.destination,
      destinationCode: train.destinationCode || '',
      departures: train.departures || [],
      classes: train.classes || { economy: { price: 0, baggage: 20 }, business: { price: 0, baggage: 20 } },
      duration: train.duration || '',
      provider: train.provider || 'Nigerian Railway Corporation',
    });
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-xl font-semibold mb-4">{editingId ? 'Edit Train' : 'Add Train'}</h2>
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
            placeholder="Origin Code (e.g., LOS)"
            value={form.originCode}
            onChange={(e) => setForm({ ...form, originCode: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
          />
          <input
            type="text"
            placeholder="Destination (e.g., Ibadan)"
            value={form.destination}
            onChange={(e) => setForm({ ...form, destination: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
          <input
            type="text"
            placeholder="Destination Code (e.g., IBD)"
            value={form.destinationCode}
            onChange={(e) => setForm({ ...form, destinationCode: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
          />
          <input
            type="text"
            placeholder="Departure times (comma separated, e.g., 06:00,08:00)"
            value={form.departures.join(',')}
            onChange={(e) => setForm({ ...form, departures: e.target.value.split(',').map(s => s.trim()) })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
          <input
            type="text"
            placeholder="Duration (e.g., 3h 20m)"
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
          />
          <div>
            <label className="block text-sm font-medium mb-1">Economy Price (₦)</label>
            <input
              type="number"
              value={form.classes.economy.price}
              onChange={(e) => setForm({ ...form, classes: { ...form.classes, economy: { ...form.classes.economy, price: parseFloat(e.target.value) } } })}
              className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Business Price (₦)</label>
            <input
              type="number"
              value={form.classes.business.price}
              onChange={(e) => setForm({ ...form, classes: { ...form.classes, business: { ...form.classes.business, price: parseFloat(e.target.value) } } })}
              className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            />
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button type="submit" className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg">
            {editingId ? 'Update' : 'Create'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm({ origin: '', originCode: '', destination: '', destinationCode: '', departures: [], classes: { economy: { price: 0, baggage: 20 }, business: { price: 0, baggage: 20 } }, duration: '', provider: 'Nigerian Railway Corporation' }); }}
              className="px-6 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-xl font-semibold mb-4">Current Trains</h2>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>)}
          </div>
        ) : trains.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No train schedules found.</p>
        ) : (
          <div className="space-y-4">
            {trains.map((train) => (
              <div key={train.id} className="flex justify-between items-center p-4 bg-black/20 border border-white/10 rounded-xl">
                <div>
                  <p className="font-medium">{train.origin} → {train.destination}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Departures: {train.departures?.join(', ')}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Economy: ₦{train.classes?.economy?.price}, Business: ₦{train.classes?.business?.price}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(train)} className="text-primary-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(train.id)} className="text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}