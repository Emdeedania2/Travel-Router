'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import { Suspense } from 'react';

function PaymentCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState('processing');

  useEffect(() => {
    // Flutterwave returns transaction_id and status in query params
    const transactionId = searchParams.get('transaction_id');
    const statusParam = searchParams.get('status');
    const tx_ref = searchParams.get('tx_ref');

    if (!transactionId) {
      setStatus('error');
      toast.error('No transaction reference provided');
      return;
    }

    if (statusParam === 'cancelled') {
      setStatus('error');
      toast.error('Payment was cancelled');
      return;
    }

    const verifyPayment = async () => {
      try {
        const res = await fetch('/api/webhooks/flutterwave/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transaction_id: transactionId, tx_ref }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setStatus('success');
          toast.success('Subscription activated successfully!');
          setTimeout(() => router.push('/dashboard'), 2000);
        } else {
          setStatus('error');
          toast.error(data.error || 'Payment verification failed');
        }
      } catch (error) {
        setStatus('error');
        toast.error('An error occurred during verification');
      }
    };

    verifyPayment();
  }, [searchParams, router]);

  // ... render same as before
  if (status === 'processing') {
    return <div className="min-h-[60vh] flex items-center justify-center">Verifying your payment...</div>;
  }
  if (status === 'success') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-green-600">Payment Successful!</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Your Pro subscription is now active.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-red-600">Payment Failed</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">There was an issue with your payment. Please try again.</p>
        <button
          onClick={() => router.push('/settings/subscription')}
          className="mt-4 px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}

export default function PaymentCallback() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center">Loading...</div>}>
      <PaymentCallbackContent />
    </Suspense>
  );
}