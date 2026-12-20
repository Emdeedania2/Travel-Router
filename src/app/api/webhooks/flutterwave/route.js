import { prisma } from '@/lib/db/prisma.js';
import crypto from 'crypto';

export async function POST(req) {
  // Get the raw body for signature verification
  const body = await req.text();
  const signature = req.headers.get('verif-hash');

  // Verify webhook signature if you have a secret hash set in Flutterwave dashboard
  const secretHash = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  if (secretHash && signature !== secretHash) {
    return new Response(JSON.stringify({ error: 'Invalid webhook signature' }), { status: 401 });
  }

  try {
    const event = JSON.parse(body);

    // Flutterwave event types: 'charge.completed', 'transfer.completed', etc.
    if (event.event === 'charge.completed' || event.event === 'payment.successful') {
      const data = event.data;
      // Flutterwave returns metadata in data.meta
      const metadata = data.meta || {};
      const userId = metadata.userId;
      const plan = metadata.plan;

      // Also check if payment was successful
      if (data.status !== 'successful') {
        return new Response(JSON.stringify({ error: 'Payment not successful' }), { status: 400 });
      }

      if (!userId || plan !== 'pro') {
        return new Response(JSON.stringify({ error: 'Invalid metadata' }), { status: 400 });
      }

      const now = new Date();
      const endDate = new Date(now);
      endDate.setFullYear(endDate.getFullYear() + 1);

      // Upsert subscription
      await prisma.subscription.upsert({
        where: { userId },
        update: {
          plan: 'PRO',
          status: 'ACTIVE',
          startDate: now,
          endDate: endDate,
          paymentRef: data.tx_ref || data.transaction_id,
        },
        create: {
          userId,
          plan: 'PRO',
          status: 'ACTIVE',
          startDate: now,
          endDate: endDate,
          paymentRef: data.tx_ref || data.transaction_id,
        },
      });

      return new Response(JSON.stringify({ success: true }), { status: 200 });
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({ error: 'Failed to process webhook' }), { status: 500 });
  }
}