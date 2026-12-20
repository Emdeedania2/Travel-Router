'use client';

import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function DealManager() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: '',
    description: '',
    link: '',
    imageUrl: '',
    expiryDate: '',
  });
  const [editingId, setEditingId] = useState(null);

  const fetchDeals = async () => {
    try {
      const res = await fetch('/api/admin/deals');
      if (res.ok) {
        const data = await res.json();
        setDeals(data);
      }
    } catch (error) {
      console.error('Failed to fetch deals:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.link || !form.expiryDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    const method = editingId ? 'PUT' : 'POST';
    const body = editingId ? { id: editingId, ...form } : form;

    try {
      const res = await fetch('/api/admin/deals', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(editingId ? 'Deal updated' : 'Deal created');
        setForm({ title: '', description: '', link: '', imageUrl: '', expiryDate: '' });
        setEditingId(null);
        fetchDeals();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Operation failed');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this deal?')) return;
    try {
      const res = await fetch(`/api/admin/deals?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Deal deleted');
        fetchDeals();
      }
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleToggleActive = async (id, currentActive) => {
    try {
      const res = await fetch('/api/admin/deals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, active: !currentActive }),
      });
      if (res.ok) {
        toast.success('Deal updated');
        fetchDeals();
      }
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-xl font-semibold mb-4">{editingId ? 'Edit Deal' : 'Add Deal'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
          <input
            type="url"
            placeholder="Link URL"
            value={form.link}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
          <input
            type="url"
            placeholder="Image URL (optional)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
          />
          <input
            type="date"
            value={form.expiryDate}
            onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
            required
          />
        </div>
        <div className="mt-4 flex gap-2">
          <button type="submit" className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg">
            {editingId ? 'Update' : 'Create'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm({ title: '', description: '', link: '', imageUrl: '', expiryDate: '' }); }}
              className="px-6 py-2 bg-gray-300 dark:bg-gray-700 rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-xl font-semibold mb-4">Current Deals</h2>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>)}
          </div>
        ) : deals.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No deals found.</p>
        ) : (
          <div className="space-y-4">
            {deals.map((deal) => (
              <div key={deal.id} className="flex justify-between items-center p-4 bg-black/20 border border-white/10 rounded-xl">
                <div>
                  <p className="font-medium">{deal.title}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{deal.description}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">Expires: {new Date(deal.expiryDate).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2 items-center">
                  <button
                    onClick={() => handleToggleActive(deal.id, deal.active)}
                    className={`text-sm ${deal.active ? 'text-green-600' : 'text-gray-400'} hover:underline`}
                  >
                    {deal.active ? 'Active' : 'Inactive'}
                  </button>
                  <button onClick={() => { setEditingId(deal.id); setForm(deal); }} className="text-primary-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(deal.id)} className="text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}