'use client';

import Link from 'next/link';

export default function PlanCard({ plan }) {
  const segments = plan.segments || [];

  return (
    <div className="bg-white/5 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all p-4 border border-white/10 text-white">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-semibold text-lg">{plan.name}</h4>
          {plan.totalPrice && (
            <p className="text-primary-400 font-bold">
              ₦{plan.totalPrice.toLocaleString()}
            </p>
          )}
        </div>
        <Link
          href={`/plan/${plan.id}`}
          className="text-primary-600 dark:text-primary-400 hover:underline text-sm"
        >
          View
        </Link>
      </div>

      <div className="mt-3 space-y-1">
        {segments.map((segment, index) => (
          <p key={index} className="text-sm text-gray-600 dark:text-gray-400">
            {segment.origin} → {segment.destination}
            {segment.date && ` (${new Date(segment.date).toLocaleDateString()})`}
          </p>
        ))}
      </div>

      <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">
        Created {new Date(plan.createdAt).toLocaleDateString()}
      </p>
    </div>
  );
}