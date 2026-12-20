'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { FaBell, FaTimes } from 'react-icons/fa';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function PriceAlertModal({ isOpen, onClose, origin, destination, date }) {
  const [targetPrice, setTargetPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!session) {
      toast.error('Please log in to set price alerts');
      router.push('/login');
      return;
    }

    if (session.user?.plan !== 'PRO' && session.user?.role !== 'ADMIN') {
      toast.error('Price Alerts are a PRO feature. Please upgrade.');
      router.push('/settings/subscription');
      return;
    }

    if (!targetPrice || isNaN(targetPrice)) {
      toast.error('Please enter a valid price amount');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/alerts/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin,
          destination,
          date,
          targetPrice: parseInt(targetPrice.toString().replace(/,/g, ''), 10),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create alert');
      }

      toast.success('Price alert created successfully! We will email you if the price drops.');
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#1a1a2e] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <FaTimes />
        </button>

        <div className="p-6">
          <div className="w-12 h-12 bg-primary-500/20 text-primary-500 rounded-full flex items-center justify-center mb-4 text-xl">
            <FaBell />
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-2">Track Prices</h2>
          <p className="text-gray-400 mb-6 text-sm">
            Set a target price for {origin} to {destination} on {date}. We will send you an email alert immediately if the price drops below your target.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Target Price (NGN)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">₦</span>
                <input
                  type="text"
                  required
                  value={targetPrice ? Number(targetPrice).toLocaleString('en-NG') : ''}
                  onChange={(e) => {
                    const rawValue = e.target.value.replace(/,/g, '');
                    if (!isNaN(rawValue) && rawValue !== '') {
                      setTargetPrice(rawValue);
                    } else if (rawValue === '') {
                      setTargetPrice('');
                    }
                  }}
                  placeholder="e.g. 50,000"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-8 pr-4 text-white focus:outline-none focus:border-primary-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
            >
              {loading ? 'Setting Alert...' : 'Create Price Alert'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
