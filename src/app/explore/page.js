'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Header from '@/components/layout/Header.jsx';
import Footer from '@/components/layout/Footer.jsx';

export default function ExplorePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const origin = searchParams.get('origin') || 'LOS';

  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const res = await fetch(`/api/explore?origin=${origin}`);
        const data = await res.json();
        setDeals(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDeals();
  }, [origin]);

  const handleBook = (destCode, date) => {
    const params = new URLSearchParams({
      origin,
      destination: destCode,
      date: date.split('T')[0], // format date
      mode: 'flights',
      class: 'economy',
      passengers: 1
    });
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#0a0a16] text-white font-sans flex flex-col">
      <Header />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 py-12 w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-purple-400">
            Explore Everywhere
          </h1>
          <p className="text-xl text-gray-400">
            The cheapest flights from <span className="text-white font-bold">{origin}</span> to the world.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {deals.map((deal, idx) => (
              <div key={idx} className="bg-[#151525] border border-white/10 rounded-2xl overflow-hidden group hover:border-primary-500/50 transition-colors shadow-lg">
                <div className="h-48 bg-gray-800 relative overflow-hidden">
                  {/* We can use Unsplash source for quick images based on the destCode */}
                  <img 
                    src={`https://source.unsplash.com/600x400/?city,${deal.destinationCode},landmark`} 
                    alt={deal.destinationCode}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => (e.target.src = 'https://source.unsplash.com/600x400/?travel,airplane')}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#151525] to-transparent"></div>
                  <div className="absolute bottom-4 left-4">
                    <h2 className="text-3xl font-black text-white drop-shadow-md">{deal.destinationCode}</h2>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <p className="text-sm text-gray-400">Cheapest flight</p>
                      <p className="text-2xl font-bold text-primary-400">
                        {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(deal.price)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{deal.airline}</p>
                      <p className="text-xs text-gray-500">{new Date(deal.departure_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => handleBook(deal.destinationCode, deal.departure_at)}
                    className="w-full py-3 bg-primary-600 hover:bg-primary-700 rounded-xl font-bold transition-colors"
                  >
                    Find Flights
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
}
