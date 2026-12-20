'use client';

import { useState, useEffect } from 'react';
import PlanCard from '@/components/plans/PlanCard.jsx';
import PlanForm from '@/components/plans/PlanForm.jsx';
import SettingsSidebar from '@/components/layout/SettingsSidebar.jsx';
import toast from 'react-hot-toast';

export default function PlansSettings() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const fetchPlans = async () => {
    try {
      const res = await fetch('/api/plans');
      if (res.ok) {
        const data = await res.json();
        setPlans(data);
      }
    } catch (error) {
      console.error('Failed to fetch plans:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleSuccess = () => {
    setShowForm(false);
    fetchPlans();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1">
          <SettingsSidebar />
        </div>
        <div className="md:col-span-3">
          <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">My Travel Plans</h2>
              <button
                onClick={() => setShowForm(!showForm)}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium"
              >
                {showForm ? 'Cancel' : 'New Plan'}
              </button>
            </div>

            {showForm && (
              <div className="mb-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <PlanForm onSuccess={handleSuccess} />
              </div>
            )}

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map(i => <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>)}
              </div>
            ) : plans.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">No travel plans yet. Create your first plan!</p>
            ) : (
              <div className="space-y-4">
                {plans.map((plan) => (
                  <PlanCard key={plan.id} plan={plan} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}