'use client';

import { useState } from 'react';
import { FaInfoCircle } from 'react-icons/fa';

export default function PriceBreakdown({ price, currency }) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  const estimatedFare = Math.round(price * 0.65);
  const estimatedTaxes = Math.round(price * 0.25);
  const estimatedFees = price - estimatedFare - estimatedTaxes;

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setShowBreakdown(!showBreakdown)}
        className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
      >
        <FaInfoCircle className="inline mr-1" />
        Price breakdown
      </button>

      {showBreakdown && (
        <>
          <div 
            className="fixed inset-0 z-10"
            onClick={() => setShowBreakdown(false)}
          ></div>
          <div className="absolute right-0 mt-2 w-64 bg-white/10 dark:bg-[#1a1a2e]/80 backdrop-blur-3xl rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.3)] border border-white/20 p-4 z-20 text-left text-gray-900 dark:text-white">
            <p className="text-sm font-semibold mb-3 border-b border-black/10 dark:border-white/10 pb-2">Estimated Price Breakdown</p>
            <div className="space-y-2 text-sm font-medium">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Base fare</span>
                <span>{currency} {estimatedFare.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Taxes</span>
                <span>{currency} {estimatedTaxes.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Fees</span>
                <span>{currency} {estimatedFees.toLocaleString()}</span>
              </div>
              <div className="border-t border-black/10 dark:border-white/10 pt-3 mt-3 flex justify-between font-bold text-base text-primary-600 dark:text-primary-400">
                <span>Total</span>
                <span>{currency} {price.toLocaleString()}</span>
              </div>
            </div>
            <p className="text-[10px] text-gray-500 mt-3 leading-tight">
              Estimates based on typical industry pricing. Actual fees may vary.
            </p>
          </div>
        </>
      )}
    </div>
  );
}