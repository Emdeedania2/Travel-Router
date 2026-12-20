'use client';

import PricingCard from '@/components/subscription/PricingCard.jsx';
import SubscriptionStatus from '@/components/subscription/SubscriptionStatus.jsx';
import SettingsSidebar from '@/components/layout/SettingsSidebar.jsx';

export default function SubscriptionSettings() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1">
          <SettingsSidebar />
        </div>
        <div className="md:col-span-3">
          <div className="space-y-6">
            <SubscriptionStatus />
          <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
              <h2 className="text-xl font-semibold mb-4">Plans</h2>
              <PricingCard />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}