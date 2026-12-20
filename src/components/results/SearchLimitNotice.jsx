'use client';

import Link from 'next/link';

export default function SearchLimitNotice() {
  return (
    <div className="max-w-md mx-auto mt-12 text-center">
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-8">
        <h3 className="text-xl font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
          Daily Search Limit Reached
        </h3>
        <p className="text-yellow-700 dark:text-yellow-300 mb-4">
          You've used all 3 free searches for today.
        </p>
        <Link
          href="/settings/subscription"
          className="inline-block bg-primary-600 hover:bg-primary-700 text-white font-medium px-6 py-3 rounded-lg transition-colors"
        >
          Upgrade to Pro
        </Link>
        <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-3">
          Pro users get unlimited searches, price alerts, and more.
        </p>
      </div>
    </div>
  );
}