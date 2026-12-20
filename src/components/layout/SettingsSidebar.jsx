'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaUser, FaCreditCard, FaCog, FaMap, FaBook, FaSearch, FaShieldAlt, FaTrash } from 'react-icons/fa';

export default function SettingsSidebar() {
  const pathname = usePathname();

  const links = [
    { href: '/settings/profile', label: 'Profile', icon: FaUser },
    { href: '/settings/subscription', label: 'Subscription', icon: FaCreditCard },
    { href: '/settings/bookings', label: 'Booking History', icon: FaBook },
    { href: '/settings/search-history', label: 'Search History', icon: FaSearch },
    { href: '/settings/account', label: 'Account Security', icon: FaShieldAlt },
  ];

  return (
    <nav className="space-y-1">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                : 'hover:bg-gray-100 dark:hover:bg-dark-surface text-gray-700 dark:text-gray-300'
            }`}
          >
            <Icon className="text-sm" />
            <span>{link.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}