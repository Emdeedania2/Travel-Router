'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast';

export default function PricingCard() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (plan) => {
    if (!session) {
      toast.error('Please log in to subscribe');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Subscription failed');
      }

      // Redirect to Flutterwave payment page
      if (data.authorization_url) {
        window.location.href = data.authorization_url;
      } else {
        throw new Error('No payment URL returned');
      }
    } catch (error) {
      toast.error(error.message || 'An error occurred');
      setLoading(false);
    }
  };

  const isPro = session?.user?.role === 'ADMIN' || (session?.user?.plan === 'PRO' && session?.user?.subscriptionStatus === 'ACTIVE');

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
      {/* Free Plan */}
      <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
        <h3 className="text-xl font-bold mb-2">Free</h3>
        <p className="text-3xl font-bold mb-4">₦0</p>
        <ul className="space-y-2 text-sm text-gray-400 mb-6">
          <li>3 searches per day</li>
          <li>Basic search filters</li>
          <li>Standard support</li>
          <li>Ads displayed</li>
        </ul>
        <button
          disabled
          className="w-full py-3 bg-white/10 text-gray-500 rounded-lg font-medium cursor-not-allowed"
        >
          Current Plan
        </button>
      </div>

      {/* Pro Plan */}
      <div className="bg-primary-900/20 backdrop-blur-md border border-primary-500/50 rounded-xl shadow-lg shadow-primary-500/10 p-6 relative text-white flex flex-col">
        <span className="absolute -top-3 right-6 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
          POPULAR
        </span>
        <h3 className="text-xl font-bold mb-2">Pro</h3>
        <div className="flex items-end gap-2 mb-2">
          <p className="text-3xl font-bold">₦3,000</p>
          <p className="text-sm text-primary-300 mb-1">/ month</p>
        </div>
        <p className="text-sm font-medium text-green-400 mb-4 border border-green-500/30 bg-green-500/10 px-2 py-1 rounded inline-block self-start">
          Or ₦30,000 / year (Save ₦6,000!)
        </p>
        
        <ul className="space-y-2 text-sm text-gray-300 mb-6 flex-1">
          <li>Unlimited searches</li>
          <li>Price drop email alerts</li>
          <li>Alternative routing hacks</li>
          <li>Advanced filters</li>
          <li>No ads</li>
          <li>Priority support</li>
        </ul>
        
        {isPro ? (
          <button
            disabled
            className="w-full py-3 bg-green-600 text-white rounded-lg font-medium cursor-not-allowed"
          >
            Active
          </button>
        ) : (
          <div className="flex flex-col gap-3 mt-auto">
            <button
              onClick={() => handleSubscribe('pro_monthly')}
              disabled={loading}
              className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Subscribe Monthly (₦3,000)'}
            </button>
            <button
              onClick={() => handleSubscribe('pro_yearly')}
              disabled={loading}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 shadow-lg shadow-primary-600/20"
            >
              {loading ? 'Processing...' : 'Subscribe Annually (₦30,000)'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}