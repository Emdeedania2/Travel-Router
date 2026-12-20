import { prisma } from '@/lib/db/prisma.js';
import { searchFlights } from '@/lib/api-providers/index.js';
import nodemailer from 'nodemailer';
import { PriceAlertTemplate } from '@/lib/email-templates/price-alert.js';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function GET(req) {
  // Verify this request is actually a cron job (using Vercel CRON secret if available)
  const authHeader = req.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    console.log('Starting price alert cron job...');
    
    // Find all active alerts for Pro/Admin users whose departure date is in the future
    const activeAlerts = await prisma.priceAlert.findMany({
      where: {
        isActive: true,
        departureDate: { gte: new Date() },
        user: {
          OR: [
            { role: 'ADMIN' },
            { 
              subscription: {
                some: {
                  plan: 'PRO',
                  status: 'ACTIVE',
                  endDate: { gt: new Date() }
                }
              }
            }
          ]
        }
      },
      include: {
        user: true
      }
    });

    console.log(`Found ${activeAlerts.length} active alerts to process.`);

    for (const alert of activeAlerts) {
      try {
        const dateStr = alert.departureDate.toISOString().split('T')[0];
        
        // Check current flights
        const flights = await searchFlights({
          origin: alert.origin,
          destination: alert.destination,
          date: dateStr,
          classType: 'Y' // economy fallback
        });

        if (!flights || flights.length === 0) continue;

        // Find cheapest flight
        const cheapestFlight = flights.reduce((min, f) => f.price < min.price ? f : min, flights[0]);

        // If the cheapest flight is below the user's target price, send email!
        if (cheapestFlight.price <= alert.targetPrice) {
          const htmlContent = PriceAlertTemplate({
            userName: alert.user.name || 'Traveler',
            origin: alert.origin,
            destination: alert.destination,
            date: dateStr,
            currentPrice: cheapestFlight.price,
            targetPrice: alert.targetPrice,
            bookingUrl: cheapestFlight.bookingUrl || cheapestFlight.deepLink || 'http://localhost:3000'
          });

          await transporter.sendMail({
            from: `"Travel Router Alerts" <${process.env.GMAIL_USER}>`,
            to: alert.user.email,
            subject: `🚨 Price Drop Alert: ${alert.origin} to ${alert.destination}!`,
            html: htmlContent,
          });

          // Mark alert as inactive after successful notification to avoid spamming
          await prisma.priceAlert.update({
            where: { id: alert.id },
            data: { isActive: false }
          });

          console.log(`Alert fulfilled for user ${alert.user.email}`);
        }
      } catch (err) {
        console.error(`Error processing alert ${alert.id}:`, err);
      }
    }

    return new Response(JSON.stringify({ success: true, processed: activeAlerts.length }), { status: 200 });
  } catch (error) {
    console.error('Cron check-alerts error:', error);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}
