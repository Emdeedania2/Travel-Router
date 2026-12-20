'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function PlanDetailPage() {
  const params = useParams();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await fetch(`/api/plans/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setPlan(data);
        } else {
          toast.error('Plan not found');
        }
      } catch (error) {
        toast.error('Failed to load plan');
      } finally {
        setLoading(false);
      }
    };
    fetchPlan();
  }, [params.id]);

  if (loading) return <div className="container mx-auto px-4 py-8">Loading...</div>;
  if (!plan) return <div className="container mx-auto px-4 py-8">Plan not found.</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Link href="/settings/plans" className="text-primary-600 hover:underline mb-4 inline-block">
        ← Back to Plans
      </Link>
      <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-2xl font-bold">{plan.name}</h1>
        <div className="mt-4 space-y-4">
          {plan.segments.map((segment, idx) => (
            <div key={idx} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <p>
                <span className="font-medium">Segment {idx + 1}:</span> {segment.origin} → {segment.destination}
              </p>
              <p>Date: {new Date(segment.date).toLocaleDateString()}</p>
              <p>Class: {segment.class}</p>
            </div>
          ))}
        </div>
        {plan.totalPrice && (
          <p className="mt-4 text-xl font-bold text-primary-600">Total: ₦{plan.totalPrice.toLocaleString()}</p>
        )}
        <p className="text-sm text-gray-500 mt-4">Created: {new Date(plan.createdAt).toLocaleDateString()}</p>
      </div>
    </div>
  );
}