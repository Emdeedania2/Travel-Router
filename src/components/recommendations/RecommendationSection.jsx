'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function RecommendationSection() {
  const { data: session } = useSession();
  const router = useRouter();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!session) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/recommendations');
        if (res.ok) {
          const data = await res.json();
          setRecommendations(data);
        }
      } catch (error) {
        console.error('Failed to fetch recommendations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [session]);

  useEffect(() => {
    if (recommendations.length <= 3) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 3 >= recommendations.length ? 0 : prev + 3));
    }, 15000);
    
    return () => clearInterval(interval);
  }, [recommendations.length]);

  if (loading) {
    return (
      <div className="py-4">
        <div className="h-6 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4"></div>
        <div className="flex gap-4 overflow-x-hidden">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex-1 h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  const handleClick = (rec) => {
    const params = new URLSearchParams({
      origin: rec.origin,
      destination: rec.destination,
      date: rec.date || new Date().toISOString().split('T')[0],
    });
    router.push(`/search?${params.toString()}`);
  };

  const visibleRecs = recommendations.slice(currentIndex, currentIndex + 3);

  return (
    <div className="py-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold">Recommended for You</h3>
        {recommendations.length > 3 && (
          <div className="flex gap-1">
            {Array.from({ length: Math.ceil(recommendations.length / 3) }).map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1.5 rounded-full transition-all duration-500 ${Math.floor(currentIndex / 3) === idx ? 'w-6 bg-primary-500' : 'w-2 bg-white/20'}`}
              />
            ))}
          </div>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[140px]">
        {visibleRecs.map((rec, index) => (
          <button
            key={`${rec.origin}-${rec.destination}-${currentIndex}`} // Force re-render for animation
            onClick={() => handleClick(rec)}
            className="bg-white/5 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl hover:bg-white/10 transition-all p-4 text-left border border-white/10 w-full animate-fade-in"
          >
            <p className="font-semibold text-lg text-white">{rec.origin} → {rec.destination}</p>
            {rec.price && (
              <p className="text-primary-400 font-bold mt-1 text-xl">
                From ₦{rec.price.toLocaleString()}
              </p>
            )}
            {rec.reason && (
              <p className="text-sm text-gray-400 mt-2">{rec.reason}</p>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}