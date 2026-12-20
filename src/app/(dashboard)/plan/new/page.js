'use client';

import PlanForm from '@/components/plans/PlanForm.jsx';
import { useRouter } from 'next/navigation';

export default function NewPlanPage() {
  const router = useRouter();

  const handleSuccess = () => {
    router.push('/settings/plans');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Create New Travel Plan</h1>
      <PlanForm onSuccess={handleSuccess} />
    </div>
  );
}