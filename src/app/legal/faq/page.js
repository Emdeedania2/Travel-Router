export default function FAQPage() {
  const faqs = [
    {
      q: 'How do I search for flights?',
      a: 'Enter your origin, destination, travel date, and preferred time. Click Search to see all available options.',
    },
    {
      q: 'Do you handle bookings directly?',
      a: 'No. We redirect you to the airline or train operator\'s official website to complete your booking.',
    },
    {
      q: 'What is the free tier limit?',
      a: 'Free users get 3 searches per day. Upgrade to Pro for unlimited searches.',
    },
    {
      q: 'How much does Pro cost?',
      a: 'Pro costs ₦25,000 per year. Pro users get unlimited searches, price alerts, and personalized planning.',
    },
    {
      q: 'How do I cancel my subscription?',
      a: 'Go to Settings → Subscription and click "Cancel". Your subscription will remain active until the end of the billing period.',
    },
    {
      q: 'Is my payment information secure?',
      a: 'Yes. All payments are processed through Flutterwave, a PCI-DSS compliant payment gateway.',
    },
    {
      q: 'What is Personalized Planning?',
      a: 'Create custom multi-destination itineraries, save them, and get price alerts for each segment.',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">Frequently Asked Questions</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Find answers to common questions about TRAVEL ROUTER.
      </p>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white"
          >
            <h3 className="text-lg font-semibold mb-2">{faq.q}</h3>
            <p className="text-gray-600 dark:text-gray-400">{faq.a}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <p className="text-gray-600 dark:text-gray-400">
          Still have questions?{' '}
          <a
            href="/legal/support"
            className="text-primary-600 dark:text-primary-400 hover:underline"
          >
            Contact Support
          </a>
        </p>
      </div>
    </div>
  );
}