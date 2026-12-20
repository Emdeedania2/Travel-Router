'use client';

import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { FiArrowRight } from 'react-icons/fi';

import SearchForm from '@/components/search/SearchForm.jsx';
import VideoTutorial from '@/components/layout/VideoTutorial.jsx';
import SeasonalDeals from '@/components/deals/SeasonalDeals.jsx';
import RecommendationSection from '@/components/recommendations/RecommendationSection.jsx';
import ActivityTimeline from '@/components/dashboard/ActivityTimeline.jsx';
import SubscriptionStatus from '@/components/subscription/SubscriptionStatus.jsx';
import UpgradePrompt from '@/components/subscription/UpgradePrompt.jsx';

export default function Home() {
  const router = useRouter();
  const { data: session } = useSession();
  const [activity, setActivity] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const [searchesRes, bookingsRes] = await Promise.all([
          fetch('/api/user/search-history'),
          fetch('/api/bookings'),
        ]);
        const searches = searchesRes.ok ? await searchesRes.json() : [];
        const bookings = bookingsRes.ok ? await bookingsRes.json() : [];

        const items = [
          ...searches.map((s) => ({
            ...s,
            type: 'search',
            title: 'Search',
            description: `${s.query?.origin || ''} → ${s.query?.destination || ''}`,
            createdAt: s.createdAt,
          })),
          ...bookings.map((b) => ({
            ...b,
            type: 'booking',
            title: 'Booking',
            description: `${b.origin} → ${b.destination}`,
            createdAt: b.createdAt,
          })),
        ]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10);

        setActivity(items);
      } catch (error) {
        console.error('Failed to fetch activity:', error);
      } finally {
        setActivityLoading(false);
      }
    };

    if (session) {
      fetchActivity();
    } else {
      setActivityLoading(false);
    }
  }, [session]);

  const handleActivityClick = (item) => {
    let origin;
    let destination;

    if (item.type === 'search' && item.query) {
      origin = item.query.origin;
      destination = item.query.destination;
    } else if (item.type === 'booking') {
      origin = item.origin;
      destination = item.destination;
    }

    if (origin && destination) {
      const params = new URLSearchParams({ origin, destination });
      router.push(`/?${params.toString()}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isPro = session?.user?.role === 'ADMIN' || session?.user?.plan === 'PRO';

  return (
    <div className="min-h-screen bg-ink-bg text-ink-primary">
      {/* Scene Hero */}
      <section className="relative overflow-hidden border-b border-ink-primary/[0.06]">
        <div className="absolute inset-0 z-0 pointer-events-none select-none">
          <img
            src="/images/hero-wing.jpg"
            alt="Aircraft wing above twilight clouds at high altitude"
            className="w-full h-full object-cover object-right opacity-85"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-bg via-ink-bg/75 to-ink-bg/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-bg via-ink-bg/35 to-ink-bg/40" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 pt-16 pb-16 sm:pt-24 sm:pb-24">
          <div className="max-w-2xl space-y-5 animate-slide-up">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-ink-secondary">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent-500" />
              <span>LOS · ABV · PHC · LHR · DXB · JFK</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-[56px] font-medium tracking-[-0.025em] leading-[1.06] text-ink-primary">
              Compare flights and see what you save this week
            </h1>

            <p className="text-base sm:text-lg text-ink-secondary max-w-xl leading-relaxed">
              Search domestic Nigerian and international routes side by side, and check whether flying today costs less than later in the week.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <Link
                href="/vacations"
                className="inline-flex items-center gap-2 text-sm font-medium text-ink-primary hover:text-accent-400 transition-colors duration-150 ease-out-expo"
              >
                <span>Browse 50 vacation destinations</span>
                <FiArrowRight size={16} strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          <div className="mt-10 sm:mt-12">
            <Suspense
              fallback={
                <div className="h-28 bg-ink-card border border-ink-primary/[0.08] rounded-2xl" />
              }
            >
              <SearchForm />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-16 space-y-16">
        {session && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <div className="bg-ink-card border border-ink-primary/[0.08] rounded-xl p-6 h-full">
                <h2 className="text-lg font-medium text-ink-primary mb-4">Recent activity</h2>
                {activityLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-14 bg-ink-raised rounded-lg" />
                    ))}
                  </div>
                ) : (
                  <ActivityTimeline items={activity} onItemClick={handleActivityClick} />
                )}
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <SubscriptionStatus />
              {!isPro && <UpgradePrompt />}
            </div>
          </div>
        )}

        {session && <RecommendationSection />}

        <SeasonalDeals />

        <VideoTutorial />
      </div>
    </div>
  );
}
