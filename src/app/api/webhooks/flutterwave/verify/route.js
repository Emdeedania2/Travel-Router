import { flutterwave } from '@/lib/payment/flutterwave.js';
import { prisma } from '@/lib/db/prisma.js';

export async function POST(req) {
  try {
    const body = await req.json();
    const { transaction_id, tx_ref } = body;
    if (!transaction_id) {
      return new Response(JSON.stringify({ error: 'Transaction ID required' }), { status: 400 });
    }

    const response = await flutterwave.transaction.verify(transaction_id);
    if (response.status !== 'success' || response.data.status !== 'successful') {
      return new Response(JSON.stringify({ error: 'Payment not successful' }), { status: 400 });
    }

    const data = response.data;
    const metadata = data.meta || {};
    const userId = metadata.userId;
    const plan = metadata.plan;

    if (!userId || plan !== 'pro') {
      return new Response(JSON.stringify({ error: 'Invalid metadata' }), { status: 400 });
    }

    const now = new Date();
    const endDate = new Date(now);
    endDate.setFullYear(endDate.getFullYear() + 1);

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
  } catch (error) {
    console.error('Verify payment error:', error);
    return new Response(JSON.stringify({ error: 'Verification failed' }), { status: 500 });
  }
}