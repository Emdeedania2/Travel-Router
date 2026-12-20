'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-ink-deepest text-ink-primary border-t border-ink-primary/[0.08]">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2.5 w-fit">
              <img src="/logo-dark.svg" alt="Travel Router" className="h-7 w-auto" />
              <span className="text-base font-medium text-ink-primary tracking-tight">
                Travel Router
              </span>
            </Link>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Compare domestic Nigerian and international flights with clear weekly fare savings.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-medium text-ink-primary mb-3">Explore</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/vacations" className="hover:text-ink-primary transition-colors duration-150">
                  Vacations
                </Link>
              </li>
              <li>
                <Link href="/settings/subscription" className="hover:text-ink-primary transition-colors duration-150">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/settings/plans" className="hover:text-ink-primary transition-colors duration-150">
                  Travel plans
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-medium text-ink-primary mb-3">Legal</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link href="/legal/terms" className="hover:text-ink-primary transition-colors duration-150">
                  Terms and conditions
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy" className="hover:text-ink-primary transition-colors duration-150">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/legal/support" className="hover:text-ink-primary transition-colors duration-150">
                  Contact support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-medium text-ink-primary mb-3">Contact</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <a
                  href="mailto:Travelrouterng@gmail.com"
                  className="hover:text-ink-primary transition-colors duration-150"
                >
                  Travelrouterng@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-ink-primary/[0.08] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <span>&copy; {new Date().getFullYear()} Travel Router. All rights reserved.</span>
          <span className="font-mono">LOS · ABV · PHC · LHR · DXB · JFK</span>
        </div>
      </div>
    </footer>
  );
}
