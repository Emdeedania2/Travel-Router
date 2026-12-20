export const metadata = {
  title: 'Terms and Conditions | Travel Router',
  description: 'Terms and Conditions for Travel Router',
};

export default function TermsAndConditions() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl text-white">
      <h1 className="text-4xl font-bold mb-8 text-primary-600">Terms and Conditions</h1>
      <div className="space-y-8 bg-black/20 backdrop-blur-md p-8 rounded-xl shadow-lg border border-white/10">
        <p className="text-sm text-gray-400">Last updated: August 23, 2026</p>

        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
          <p className="leading-relaxed">
            By accessing and using Travel Router (travelrouter.ng), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by these terms, please do not use this service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Description of Service</h2>
          <p className="leading-relaxed">
            Travel Router is a travel aggregation platform that allows users to search, compare, and discover flights and train routes across Nigeria. We do not directly operate flights, trains, or any other travel services. All actual travel bookings and payments for travel services are processed by third-party providers.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">3. Subscriptions and Search Limits</h2>
          <p className="leading-relaxed mb-2">To ensure fair usage of our aggregation servers:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Free Tier:</strong> Users on the free tier are limited to a maximum of 3 travel searches per day.</li>
            <li><strong>Pro Tier:</strong> Pro users enjoy unlimited searches, access to exclusive features such as Vacations routing, and advanced travel planning tools.</li>
            <li><strong>Payments:</strong> Subscription payments are processed securely. Subscriptions auto-renew unless cancelled prior to the renewal date.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">4. Booking and Liability Disclaimer</h2>
          <p className="leading-relaxed">
            Travel Router acts solely as a search engine. We do not guarantee the availability, pricing, or quality of the flights or trains displayed. Any booking made is a direct contract between you and the respective transport provider. We are not liable for cancellations, delays, lost baggage, or any damages arising from your travel.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">5. User Conduct</h2>
          <p className="leading-relaxed">
            You agree not to use the platform for any unlawful purpose, or to scrape, data-mine, or extract our search results using automated bots. Violation of these terms will result in immediate account termination.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Changes to Terms</h2>
          <p className="leading-relaxed">
            We reserve the right to modify these terms from time to time at our sole discretion. Your continued use of the site following any such change constitutes your agreement to follow and be bound by the terms as changed.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">7. Contact Us</h2>
          <p className="leading-relaxed">
            If you have any questions regarding these Terms and Conditions, please contact us at <strong>Travelrouterng@gmail.com</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}