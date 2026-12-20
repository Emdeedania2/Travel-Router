'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function BaggageManager() {
  const [baggageItems, setBaggageItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    provider: '',
    providerName: '',
    type: 'airline',
    freeAllowanceKg: 20,
    excessFeePerKg: 0,
    currency: 'NGN',
  });
  const [editingId, setEditingId] = useState(null);

  const fetchBaggage = async () => {
    try {
      const res = await fetch('/api/admin/baggage');
      if (res.ok) {
        const data = await res.json();
        setBaggageItems(data);
      }
    } catch (error) {
      console.error('Failed to fetch baggage:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBaggage();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.provider || !form.providerName || form.excessFeePerKg === undefined) {
      toast.error('Please fill in all required fields');
      return;
    }

    const method = editingId ? 'PUT' : 'POST';
    const body = editingId ? { id: editingId, ...form } : form;

    try {
      const res = await fetch('/api/admin/baggage', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(editingId ? 'Baggage updated' : 'Baggage created');
        setForm({ provider: '', providerName: '', type: 'airline', freeAllowanceKg: 20, excessFeePerKg: 0, currency: 'NGN' });
        setEditingId(null);
        fetchBaggage();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Operation failed');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this baggage fee?')) return;
    try {
      const res = await fetch(`/api/admin/baggage?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Baggage fee deleted');
        fetchBaggage();
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-xl font-semibold mb-4">{editingId ? 'Edit Baggage Fee' : 'Add Baggage Fee'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Provider Code (e.g., LOS, NRC)"
            value={form.provider}
            onChange={(e) => setForm({ ...form, provider: e.target.value.toUpperCase() })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
          <input
            type="text"
            placeholder="Provider Name (e.g., Air Peace, NRC)"
            value={form.providerName}
            onChange={(e) => setForm({ ...form, providerName: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
          >
            <option value="airline">Airline</option>
            <option value="train">Train</option>
          </select>
          <input
            type="number"
            placeholder="Free Allowance (kg)"
            value={form.freeAllowanceKg}
            onChange={(e) => setForm({ ...form, freeAllowanceKg: parseInt(e.target.value) })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
          <input
            type="number"
            placeholder="Excess Fee per kg (₦)"
            value={form.excessFeePerKg}
            onChange={(e) => setForm({ ...form, excessFeePerKg: parseFloat(e.target.value) })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
          <input
            type="text"
            placeholder="Currency (default NGN)"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
          />
        </div>
        <div className="mt-4 flex gap-2">
          <button type="submit" className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg">
            {editingId ? 'Update' : 'Create'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm({ provider: '', providerName: '', type: 'airline', freeAllowanceKg: 20, excessFeePerKg: 0, currency: 'NGN' }); }}
              className="px-6 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-xl font-semibold mb-4">Current Baggage Fees</h2>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>)}
          </div>
        ) : baggageItems.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No baggage fees set.</p>
        ) : (
          <div className="space-y-4">
            {baggageItems.map((item) => (
              <div key={item.id} className="flex justify-between items-center p-4 bg-black/20 border border-white/10 rounded-xl">
                <div>
                  <p className="font-medium">{item.providerName} ({item.provider})</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {item.freeAllowanceKg}kg free, ₦{item.excessFeePerKg}/kg excess • {item.type}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditingId(item.id); setForm(item); }} className="text-primary-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}