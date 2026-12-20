export const metadata = {
  title: 'Privacy Policy | Travel Router',
  description: 'Privacy Policy for Travel Router',
};

export default function PrivacyPolicy() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl text-white">
      <h1 className="text-4xl font-bold mb-8 text-primary-600">Privacy Policy</h1>
      <div className="space-y-8 bg-black/20 backdrop-blur-md p-8 rounded-xl shadow-lg border border-white/10">
        <p className="text-sm text-gray-400">Last updated: August 23, 2026</p>

        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
          <p className="leading-relaxed">
            Welcome to Travel Router. We are committed to protecting your personal information and your right to privacy. This Privacy Policy outlines how we collect, use, disclose, and safeguard your information when you visit our website, <strong>travelrouter.ng</strong>, and use our flight and train comparison services.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Information We Collect</h2>
          <p className="leading-relaxed mb-2">We collect personal information that you voluntarily provide to us when you register on the website or express an interest in obtaining information about us or our products and services.</p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Personal Details:</strong> Name, email address, phone number, and account credentials.</li>
            <li><strong>Payment Information:</strong> We do not store full payment card details. Transactions are securely processed via Flutterwave.</li>
            <li><strong>Usage Data:</strong> We track search queries (origin, destination, dates) to improve our aggregation services and enforce free-tier search limits.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">3. How We Use Your Information</h2>
          <p className="leading-relaxed mb-2">We use the information we collect or receive for the following purposes:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>To facilitate account creation and logon process.</li>
            <li>To provide you with our core service: comparing flights and trains across Nigeria.</li>
            <li>To enforce our terms, conditions, and policies (e.g., managing Pro subscriptions and search limits).</li>
            <li>To send you marketing and promotional communications (if you have opted in).</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">4. Sharing Your Information with Third Parties</h2>
          <p className="leading-relaxed">
            As an aggregator, we do not fulfill your travel bookings directly. When you choose to book a flight or train, you will be redirected to the respective provider (e.g., Air Peace, Ibom Air, Nigerian Railway Corporation). We may share basic search parameters with these providers to facilitate your booking transition. We do not sell your personal data to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">5. Data Security</h2>
          <p className="leading-relaxed">
            We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process. However, despite our safeguards and efforts to secure your information, no electronic transmission over the Internet or information storage technology can be guaranteed to be 100% secure.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Your Privacy Rights</h2>
          <p className="leading-relaxed">
            Depending on your location, you may have the right to request access to the personal information we collect from you, change that information, or delete it in some circumstances. To request to review, update, or delete your personal information, please contact us at <strong>Travelrouterng@gmail.com</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}