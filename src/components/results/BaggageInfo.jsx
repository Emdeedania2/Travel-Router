'use client';

export default function BaggageInfo({ baggage }) {
  if (!baggage || !baggage.excessFeePerKg) return null;

  return (
    <div className="mt-3 p-3 bg-white/5 border border-white/10 dark:bg-dark-surface/50 rounded-lg">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">Baggage Fee:</span>
        <span className="text-sm text-gray-200">
          ₦{baggage.excessFeePerKg.toLocaleString()}/kg
        </span>
      </div>
    </div>
  );
}