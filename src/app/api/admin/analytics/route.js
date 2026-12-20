import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';
import { NextResponse } from 'next/server';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const timeframe = searchParams.get('timeframe') || 'daily'; // daily, monthly, annual

  try {
    const [
      totalUsers,
      proUsers,
      totalSearches,
      totalBookings
    ] = await Promise.all([
      prisma.user.count(),
      prisma.subscription.count({
        where: { plan: 'PRO', status: 'ACTIVE' }
      }),
      prisma.searchHistory.count(),
      prisma.userBooking.count()
    ]);

    // Calculate Date Range for Chart
    const now = new Date();
    let startDate = new Date();
    
    if (timeframe === 'daily') {
      startDate.setDate(now.getDate() - 30); // Last 30 days
    } else if (timeframe === 'monthly') {
      startDate.setMonth(now.getMonth() - 11); // Last 12 months
      startDate.setDate(1); // Start of month
    } else if (timeframe === 'annual') {
      startDate.setFullYear(now.getFullYear() - 4); // Last 5 years
      startDate.setMonth(0, 1); // Start of year
    }

    // Fetch historical data
    const [histUsers, histSearches, histBookings] = await Promise.all([
      prisma.user.findMany({
        where: { createdAt: { gte: startDate } },
        select: { createdAt: true }
      }),
      prisma.searchHistory.findMany({
        where: { createdAt: { gte: startDate } },
        select: { createdAt: true }
      }),
      prisma.userBooking.findMany({
        where: { createdAt: { gte: startDate } },
        select: { createdAt: true }
      })
    ]);

    // Grouping Logic
    const groupedData = {};

    const getGroupKey = (date) => {
      const d = new Date(date);
      if (timeframe === 'daily') {
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      } else if (timeframe === 'monthly') {
        return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      } else {
        return d.getFullYear().toString();
      }
    };

    // Initialize periods to ensure zero-counts are shown in the chart
    let current = new Date(startDate);
    while (current <= now) {
      const key = getGroupKey(current);
      if (!groupedData[key]) {
        groupedData[key] = { name: key, users: 0, searches: 0, bookings: 0 };
      }
      if (timeframe === 'daily') current.setDate(current.getDate() + 1);
      else if (timeframe === 'monthly') current.setMonth(current.getMonth() + 1);
      else current.setFullYear(current.getFullYear() + 1);
    }

    // Aggregate
    histUsers.forEach(u => {
      const k = getGroupKey(u.createdAt);
      if (groupedData[k]) groupedData[k].users++;
    });
    histSearches.forEach(s => {
      const k = getGroupKey(s.createdAt);
      if (groupedData[k]) groupedData[k].searches++;
    });
    histBookings.forEach(b => {
      const k = getGroupKey(b.createdAt);
      if (groupedData[k]) groupedData[k].bookings++;
    });

    const chartData = Object.values(groupedData);

    return new NextResponse(JSON.stringify({
      totalUsers,
      freeUsers: totalUsers - proUsers,
      proUsers,
      totalSearches,
      totalBookings,
      chartData
    }), { status: 200 });
  } catch (error) {
    console.error('Analytics error:', error);
    return new NextResponse(JSON.stringify({ error: 'Failed to load analytics' }), { status: 500 });
  }
}
