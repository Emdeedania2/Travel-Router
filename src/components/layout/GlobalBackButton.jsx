'use client';

import { useRouter, usePathname } from 'next/navigation';
import { FiArrowLeft } from 'react-icons/fi';

export default function GlobalBackButton() {
  const router = useRouter();
  const pathname = usePathname();

  const hiddenPaths = ['/', '/login', '/register', '/vacations'];

  if (hiddenPaths.includes(pathname)) {
    return null;
  }

  const handleGoBack = () => {
    if (pathname.startsWith('/settings')) {
      router.push('/');
    } else {
      router.back();
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 mt-6 z-10 relative">
      <button
        type="button"
        onClick={handleGoBack}
        className="inline-flex items-center gap-2 h-9 px-3.5 bg-ink-card border border-ink-primary/[0.08] rounded-lg text-sm text-ink-secondary hover:text-ink-primary hover:bg-ink-raised transition-colors duration-150 ease-out-expo font-medium"
      >
        <FiArrowLeft size={16} strokeWidth={1.5} />
        <span>Back</span>
      </button>
    </div>
  );
}
