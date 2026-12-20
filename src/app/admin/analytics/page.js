'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FaUsers, FaCrown, FaSearch, FaTicketAlt, FaSpinner, FaCalendarAlt } from 'react-icons/fa';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function PlatformAnalytics() {
  const { data: session } = useSession();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeframe, setTimeframe] = useState('daily'); // daily, monthly, annual

  useEffect(() => {
    if (session?.user?.role !== 'ADMIN') {
      router.push('/');
      return;
    }

    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/analytics?timeframe=${timeframe}`);
        if (res.ok) {
          const json = await res.json();
          setData(json);
        } else {
          setError('Failed to load analytics');
        }
      } catch (err) {
        setError('An error occurred while loading analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [session, router, timeframe]);

  if (session?.user?.role !== 'ADMIN') return null;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/90 border border-white/10 backdrop-blur-md p-4 rounded-xl shadow-2xl text-white">
          <p className="font-semibold mb-2 text-primary-400">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 text-sm my-1">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-gray-300 capitalize">{entry.name}:</span>
              <span className="font-bold">{entry.value.toLocaleString()}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-white">Platform Analytics</h1>
          
          <div className="mt-4 md:mt-0 flex items-center gap-3 bg-white/5 border border-white/10 rounded-full p-1 backdrop-blur-md">
            <button 
              onClick={() => setTimeframe('daily')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${timeframe === 'daily' ? 'bg-primary-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              Daily (30d)
            </button>
            <button 
              onClick={() => setTimeframe('monthly')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${timeframe === 'monthly' ? 'bg-primary-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              Monthly (1y)
            </button>
            <button 
              onClick={() => setTimeframe('annual')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${timeframe === 'annual' ? 'bg-primary-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              Annual (5y)
            </button>
          </div>
        </div>
        
        {loading && !data && (
          <div className="flex justify-center items-center py-20 text-primary-500">
            <FaSpinner className="animate-spin text-4xl" />
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-xl text-center max-w-lg mx-auto">
            {error}
          </div>
        )}

        {data && (
          <div className="max-w-6xl mx-auto space-y-8">
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 bg-blue-500/20 text-blue-400 rounded-full flex items-center justify-center text-2xl mb-4">
                  <FaUsers />
                </div>
                <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">Total Users</p>
                <h3 className="text-4xl font-bold text-white">{data.totalUsers.toLocaleString()}</h3>
              </div>

              <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 bg-primary-500/20 text-primary-400 rounded-full flex items-center justify-center text-2xl mb-4">
                  <FaCrown />
                </div>
                <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">Pro Subscribers</p>
                <h3 className="text-4xl font-bold text-white">{data.proUsers.toLocaleString()}</h3>
                <p className="text-xs text-primary-400/80 mt-2 font-medium">
                  {data.totalUsers > 0 ? Math.round((data.proUsers / data.totalUsers) * 100) : 0}% of userbase
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center text-2xl mb-4">
                  <FaSearch />
                </div>
                <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">Searches Conducted</p>
                <h3 className="text-4xl font-bold text-white">{data.totalSearches.toLocaleString()}</h3>
              </div>

              <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center text-2xl mb-4">
                  <FaTicketAlt />
                </div>
                <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">Total Bookings</p>
                <h3 className="text-4xl font-bold text-white">{data.totalBookings.toLocaleString()}</h3>
              </div>
            </div>

            {/* Growth Chart */}
            <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg relative">
              {loading && (
                 <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
                    <FaSpinner className="animate-spin text-4xl text-primary-500" />
                 </div>
              )}
              
              <div className="flex items-center gap-3 mb-6 px-4">
                <div className="w-10 h-10 bg-primary-500/20 text-primary-400 rounded-full flex items-center justify-center text-lg">
                  <FaCalendarAlt />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Platform Growth</h3>
                  <p className="text-gray-400 text-sm">Visualizing {timeframe} metrics</p>
                </div>
              </div>

              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorSearches" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} 
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    
                    <Area 
                      type="monotone" 
                      dataKey="users" 
                      name="New Users"
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorUsers)" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="searches" 
                      name="Searches"
                      stroke="#a855f7" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorSearches)" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="bookings" 
                      name="Bookings"
                      stroke="#22c55e" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorBookings)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
