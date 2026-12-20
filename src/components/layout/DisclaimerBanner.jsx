'use client';

import { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';

export default function DisclaimerBanner() {
  const [content, setContent] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const fetchDisclaimer = async () => {
      try {
        const res = await fetch('/api/admin/disclaimer');
        if (res.ok) {
          const data = await res.json();
          if (data.active) {
            setContent(data.content);
          }
        }
      } catch (error) {
        console.error('Failed to fetch disclaimer:', error);
      }
    };
    fetchDisclaimer();

    const saved = localStorage.getItem('disclaimerDismissed');
    if (saved) setDismissed(true);
  }, []);

  if (!content || dismissed) return null;

  return (
    <div className="bg-ink-card border-b border-ink-primary/[0.08] py-2.5 px-6 relative z-50">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-ink-secondary flex-1 leading-relaxed">
          {content}
        </p>
        <button
          type="button"
          aria-label="Dismiss notice"
          onClick={() => {
            setDismissed(true);
            localStorage.setItem('disclaimerDismissed', 'true');
          }}
          className="text-ink-muted hover:text-ink-primary p-1 rounded-md transition-colors duration-150"
        >
          <FiX size={16} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
