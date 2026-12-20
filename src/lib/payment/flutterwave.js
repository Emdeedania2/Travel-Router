import axios from 'axios';

const SECRET_KEY = process.env.FLUTTERWAVE_SECRET_KEY;
const BASE_URL = 'https://api.flutterwave.com/v3';

export const flutterwave = {
  transaction: {
    initialize: async (params) => {
      const response = await axios.post(
        `${BASE_URL}/payments`,
        {
          tx_ref: params.tx_ref || `tx-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          amount: params.amount,
          currency: params.currency || 'NGN',
          redirect_url: params.redirect_url,
          payment_options: params.payment_options || 'card,banktransfer,ussd',
          customer: {
            email: params.customer.email,
            name: params.customer.name || '',
          },
          meta: params.meta || {},
          customizations: {
            title: 'TRAVEL ROUTER',
            description: 'Subscription payment',
            logo: 'https://your-logo-url.com/logo.png',
          },
        },
        {
          headers: {
            Authorization: `Bearer ${SECRET_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    },

    verify: async (transactionId) => {
      const response = await axios.get(
        `${BASE_URL}/transactions/${transactionId}/verify`,
        {
          headers: {
            Authorization: `Bearer ${SECRET_KEY}`,
          },
        }
      );
      return response.data;
    },

    // Optional: handle bank transfer webhook verification
    webhookSignature: (payload, signature) => {
      // Implement signature verification if needed
      // Flutterwave uses a webhook secret hash
      const crypto = require('crypto');
      const secret = process.env.FLUTTERWAVE_SECRET_KEY;
      const hash = crypto.createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex');
      return hash === signature;
    },
  },
};