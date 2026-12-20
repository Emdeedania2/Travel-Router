'use client';

import Link from 'next/link';

export default function UpgradePrompt() {
  return (
    <div className="bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-xl p-6 text-center border border-primary-200 dark:border-primary-800">
      <h3 className="text-xl font-bold text-primary-700 dark:text-primary-300 mb-2">
        Upgrade to Pro
      </h3>
      <p className="text-gray-600 dark:text-gray-400 mb-4">
        Get unlimited searches, price alerts, and personalized planning.
      </p>
      <Link
        href="/settings/subscription"
        className="inline-block px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
      >
        View Plans
      </Link>
    </div>
  );
}