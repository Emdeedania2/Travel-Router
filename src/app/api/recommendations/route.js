import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { prisma } from '@/lib/db/prisma.js';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify([]), { status: 200 });
  }

  try {
    const bookings = await prisma.userBooking.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    let routesToCheck = [];

    if (!bookings || bookings.length === 0) {
      routesToCheck = [
        { origin: 'Lagos', destination: 'Abuja' },
        { origin: 'Lagos', destination: 'Port Harcourt' },
        { origin: 'Abuja', destination: 'Lagos' },
        { origin: 'Kano', destination: 'Abuja' },
        { origin: 'Lagos', destination: 'Owerri' },
        { origin: 'Enugu', destination: 'Lagos' },
        { origin: 'Port Harcourt', destination: 'Abuja' },
        { origin: 'Kaduna', destination: 'Lagos' },
        { origin: 'Lagos', destination: 'Calabar' },
        { origin: 'Uyo', destination: 'Lagos' },
        { origin: 'Abuja', destination: 'Ibadan' },
        { origin: 'Lagos', destination: 'Asaba' },
      ];
    } else {
      const routeCounts = {};
      bookings.forEach((b) => {
        const key = `${b.origin}|${b.destination}`;
        routeCounts[key] = (routeCounts[key] || 0) + 1;
      });

      routesToCheck = Object.entries(routeCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([key]) => {
          const [origin, destination] = key.split('|');
          return { origin, destination };
        });
    }

    const recommendations = await Promise.all(
      routesToCheck.map(async (route) => {
        let minPrice = Infinity;

        // Check lowest flight price from history
        const flightAgg = await prisma.userBooking.aggregate({
          where: { origin: route.origin, destination: route.destination },
          _min: { price: true },
        });

        if (flightAgg._min.price) {
          minPrice = Math.min(minPrice, flightAgg._min.price);
        }

        // Check lowest train price from schedules
        const trainSchedules = await prisma.trainSchedule.findMany({
          where: {
            origin: route.origin,
            destination: route.destination,
            active: true,
          },
        });

        for (const schedule of trainSchedules) {
          if (schedule.classes && Array.isArray(schedule.classes)) {
            for (const cls of schedule.classes) {
              if (cls.price && typeof cls.price === 'number') {
                minPrice = Math.min(minPrice, cls.price);
              }
            }
          }
        }

        return {
          origin: route.origin,
          destination: route.destination,
          reason: bookings && bookings.length > 0 ? 'Based on your previous trips' : 'Popular route',
          price: minPrice !== Infinity ? minPrice : null,
        };
      })
    );

    return new Response(JSON.stringify(recommendations), { status: 200 });
  } catch (error) {
    console.error('Recommendations error:', error);
    return new Response(JSON.stringify([]), { status: 500 });
  }
}