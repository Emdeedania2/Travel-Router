'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import SettingsSidebar from '@/components/layout/SettingsSidebar.jsx';
import toast from 'react-hot-toast';

export default function AccountSettings() {
  const router = useRouter();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      toast.error('Please enter your password');
      return;
    }

    if (!confirm('Are you sure? This action is permanent and cannot be undone.')) {
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/user', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: deletePassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Failed to delete account');
        return;
      }
      toast.success('Account deleted successfully');
      signOut({ callbackUrl: '/' });
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1">
          <SettingsSidebar />
        </div>
        <div className="md:col-span-3">
          <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white">
            <h2 className="text-xl font-semibold mb-4 text-red-600">Danger Zone</h2>
            <div className="border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Once you delete your account, all your data including bookings, plans, and search history will be permanently removed.
              </p>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
              >
                Delete Account
              </button>
            </div>

            {showDeleteModal && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-[#1a1a2e]/90 border border-white/10 backdrop-blur-xl rounded-xl shadow-2xl p-6 max-w-md w-full text-white">
                  <h3 className="text-xl font-bold mb-4 text-red-600">Confirm Deletion</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Enter your password to confirm account deletion. This action is irreversible.
                  </p>
                  <input
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-4 py-2 border border-white/20 rounded-lg mb-4 bg-white/10 text-white placeholder-gray-400 focus:ring-primary-500 focus:border-primary-500"
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={handleDeleteAccount}
                      disabled={loading}
                      className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium disabled:opacity-50"
                    >
                      {loading ? 'Deleting...' : 'Permanently Delete'}
                    </button>
                    <button
                      onClick={() => setShowDeleteModal(false)}
                      className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg font-medium text-white transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}