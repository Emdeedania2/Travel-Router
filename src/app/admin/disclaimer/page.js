'use client';

import DisclaimerEditor from '@/components/admin/DisclaimerEditor.jsx';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminDisclaimer() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session?.user?.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [session, router]);

  if (session?.user?.role !== 'ADMIN') return null;

  return (
    <div className="container mx-auto px-4 py-12 min-h-screen">
      <h1 className="text-4xl font-bold mb-8 text-white text-center">Disclaimer Banner</h1>
      <DisclaimerEditor />
    </div>
  );
}