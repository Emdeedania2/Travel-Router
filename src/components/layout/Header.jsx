'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState, useRef, useEffect } from 'react';
import { FiChevronDown, FiMenu, FiX } from 'react-icons/fi';

export default function Header() {
  const { data: session } = useSession();
  const pathname = usePathname();

  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const navLinks = [
    { href: '/', label: 'Flights' },
    { href: '/vacations', label: 'Vacations' },
    { href: '/settings/subscription', label: 'Pricing' },
  ];

  return (
    <header className="bg-ink-bg/85 backdrop-blur-md border-b border-ink-primary/[0.08] sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo-dark.svg" alt="Travel Router" className="h-8 w-auto" />
            <span className="text-base font-medium text-ink-primary tracking-tight">
              Travel Router
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150 ease-out-expo ${
                    active
                      ? 'text-ink-primary bg-ink-raised'
                      : 'text-ink-secondary hover:text-ink-primary hover:bg-ink-card'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {session ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 h-9 px-2.5 rounded-lg bg-ink-card border border-ink-primary/[0.08] hover:bg-ink-raised transition-colors duration-150 ease-out-expo text-ink-primary"
              >
                <span className="w-6 h-6 rounded-md bg-ink-raised text-ink-primary text-xs font-medium flex items-center justify-center border border-ink-primary/[0.08]">
                  {(session.user?.name?.[0] || session.user?.email?.[0] || 'U').toUpperCase()}
                </span>
                <span className="hidden sm:inline text-sm font-medium max-w-[140px] truncate">
                  {session.user?.name || session.user?.email}
                </span>
                <FiChevronDown size={16} strokeWidth={1.5} className="text-ink-muted" />
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-52 bg-ink-card rounded-xl border border-ink-primary/[0.1] shadow-xl py-1 z-50 text-ink-primary">
                  <Link
                    href="/"
                    onClick={() => setShowDropdown(false)}
                    className="block px-3.5 py-2 text-sm text-ink-secondary hover:text-ink-primary hover:bg-ink-raised transition-colors duration-150"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/settings/profile"
                    onClick={() => setShowDropdown(false)}
                    className="block px-3.5 py-2 text-sm text-ink-secondary hover:text-ink-primary hover:bg-ink-raised transition-colors duration-150"
                  >
                    Settings
                  </Link>
                  <Link
                    href="/settings/subscription"
                    onClick={() => setShowDropdown(false)}
                    className="block px-3.5 py-2 text-sm text-ink-secondary hover:text-ink-primary hover:bg-ink-raised transition-colors duration-150"
                  >
                    Subscription
                  </Link>
                  {session.user?.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      onClick={() => setShowDropdown(false)}
                      className="block px-3.5 py-2 text-sm text-accent-400 font-medium hover:bg-ink-raised transition-colors duration-150"
                    >
                      Admin
                    </Link>
                  )}
                  <div className="my-1 border-t border-ink-primary/[0.08]" />
                  <button
                    type="button"
                    onClick={async () => {
                      setIsLoggingOut(true);
                      await signOut({ redirect: false });
                      window.location.href = '/';
                    }}
                    disabled={isLoggingOut}
                    className="block w-full text-left px-3.5 py-2 text-sm text-negative hover:bg-ink-raised disabled:opacity-50 transition-colors duration-150"
                  >
                    {isLoggingOut ? 'Signing out' : 'Sign out'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-4">
              <Link
                href="/login"
                className="text-sm font-medium text-ink-secondary hover:text-ink-primary transition-colors duration-150 ease-out-expo"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="h-9 px-4 inline-flex items-center justify-center text-sm font-medium bg-ink-primary text-ink-bg rounded-lg hover:bg-white active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out-expo"
              >
                Sign up
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg text-ink-secondary hover:text-ink-primary hover:bg-ink-card border border-ink-primary/[0.08] transition-colors duration-150"
          >
            {mobileMenuOpen ? <FiX size={18} strokeWidth={1.5} /> : <FiMenu size={18} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-ink-primary/[0.08] bg-ink-bg px-6 py-4 space-y-1">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                  active ? 'text-ink-primary bg-ink-raised' : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {!session && (
            <div className="pt-3 mt-3 border-t border-ink-primary/[0.08] flex items-center gap-3">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 h-9 inline-flex items-center justify-center text-sm font-medium text-ink-primary bg-ink-card border border-ink-primary/[0.08] rounded-lg"
              >
                Log in
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 h-9 inline-flex items-center justify-center text-sm font-medium bg-ink-primary text-ink-bg rounded-lg"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
