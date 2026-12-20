'use client';

import { useState } from 'react';
import { FiPlay } from 'react-icons/fi';

export default function VideoTutorial() {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-5 space-y-3">
        <span className="text-xs font-mono text-ink-muted">Walkthrough</span>
        <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-ink-primary">
          How Travel Router works
        </h2>
        <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
          See how to search domestic and international routes, compare airline fares side by side, and inspect your seven-day savings breakdown before booking.
        </p>
      </div>

      <div className="lg:col-span-7">
        <div className="aspect-video rounded-2xl overflow-hidden bg-ink-card border border-ink-primary/[0.08]">
          {!isLoaded ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-ink-deepest p-6 text-center">
              <button
                type="button"
                onClick={() => setIsLoaded(true)}
                className="h-11 px-5 bg-ink-raised hover:bg-ink-hover text-ink-primary border border-ink-primary/[0.12] rounded-[10px] text-sm font-medium inline-flex items-center gap-2.5 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out-expo"
              >
                <FiPlay size={16} strokeWidth={1.5} className="text-accent-400" />
                <span>Play walkthrough</span>
              </button>
              <span className="text-xs text-ink-muted">
                YouTube video · loads on demand
              </span>
            </div>
          ) : (
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/J9MORPelLZk?si=MFRCqFsNplg-Nalz&autoplay=1"
              title="Travel Router walkthrough"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          )}
        </div>
      </div>
    </section>
  );
}
