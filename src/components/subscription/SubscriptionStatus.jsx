'use client';

import { useSession } from 'next-auth/react';

export default function SubscriptionStatus() {
  const { data: session } = useSession();
  const role = session?.user?.role || 'USER';
  const plan = role === 'ADMIN' ? 'PRO' : (session?.user?.plan || 'FREE');
  const status = role === 'ADMIN' ? 'ACTIVE' : (session?.user?.subscriptionStatus || 'ACTIVE');

  const getStatusColor = () => {
    if (plan === 'PRO' && status === 'ACTIVE') return 'text-green-600 dark:text-green-400';
    if (status === 'EXPIRED') return 'text-red-600 dark:text-red-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  return (
    <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
      <h3 className="text-lg font-semibold mb-2">{role === 'ADMIN' ? 'Admin Access' : 'Subscription Status'}</h3>
      <div className="flex items-center gap-4">
        <span className="text-2xl font-bold capitalize">{plan}</span>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()} bg-white/10`}>
          {status}
        </span>
      </div>
    </div>
  );
}