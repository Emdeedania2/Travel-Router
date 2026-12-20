import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-options.js';
import { flutterwave } from '@/lib/payment/flutterwave.js';
import { prisma } from '@/lib/db/prisma.js';
import { PRO_PRICE_MONTHLY, PRO_PRICE_YEARLY } from '@/lib/constants.js';
import { z } from 'zod';

const SubscribeSchema = z.object({
  plan: z.enum(['pro_monthly', 'pro_yearly']),
});

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = SubscribeSchema.safeParse(body);
    
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: 'Invalid payload', details: parsed.error.format() }), { status: 400 });
    }
    
    const { plan } = parsed.data;

    // Check if user already has active pro subscription
    const existing = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    });
    if (existing && existing.status === 'ACTIVE' && existing.plan === 'PRO') {
      return new Response(JSON.stringify({ error: 'Already subscribed to Pro' }), { status: 400 });
    }

    const price = plan === 'pro_monthly' ? PRO_PRICE_MONTHLY : PRO_PRICE_YEARLY;

    // Generate a unique transaction reference
    const tx_ref = `pro-${session.user.id}-${Date.now()}`;

    const response = await flutterwave.transaction.initialize({
      tx_ref,
      amount: price,
      currency: 'NGN',
      redirect_url: `${process.env.NEXTAUTH_URL}/payment/callback`,
      customer: {
        email: session.user.email,
        name: session.user.name || session.user.email,
      },
      meta: {
        userId: session.user.id,
        plan: plan,
        type: 'subscription',
      },
    });

    // Flutterwave returns link in data.link
    if (response.status === 'success') {
      return new Response(JSON.stringify({
        authorization_url: response.data.link,
        reference: response.data.tx_ref,
        transaction_id: response.data.id,
      }), { status: 200 });
    } else {
      throw new Error(response.message || 'Payment initialization failed');
    }
  } catch (error) {
    console.error('Subscribe error:', error);
    return new Response(JSON.stringify({ error: error.message || 'Failed to initialize payment' }), { status: 500 });
  }
}