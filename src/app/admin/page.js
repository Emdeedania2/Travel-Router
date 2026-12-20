'use client';

import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminDashboard() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session?.user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [session, router]);

  if (session?.user?.role !== 'ADMIN') {
    return null;
  }

  const sections = [
    { title: 'User Management', href: '/admin/users', description: 'Monitor users, view plans, and manage accounts' },
    { title: 'Platform Analytics', href: '/admin/analytics', description: 'View live stats on users, searches, and bookings' },
  ];

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-white text-center">Admin Panel</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {sections.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg hover:shadow-[0_0_20px_rgba(252,149,43,0.3)] transition-all p-8 flex flex-col justify-center h-full group"
            >
              <h2 className="text-2xl font-semibold text-primary-500 mb-2 group-hover:text-primary-400 transition-colors">{section.title}</h2>
              <p className="text-gray-400">{section.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}