'use client';

import { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/useDebounce.js';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { FaTrash, FaCrown, FaUser } from 'react-icons/fa';

export default function UserManager() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search: debouncedSearch, page, limit: 10 });
      const res = await fetch(`/api/admin/users?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
        setTotalPages(data.totalPages);
        setTotalUsers(data.total);
      } else {
        toast.error('Failed to load users');
      }
    } catch (error) {
      console.error(error);
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, page]);

  // Reset page when search changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const handleDelete = async (userId) => {
    if (!confirm('Are you absolutely sure? This will delete the user and all their history permanently.')) return;
    
    try {
      const res = await fetch(`/api/admin/users?id=${userId}`, { method: 'DELETE' });
      const data = await res.json();
      
      if (res.ok) {
        toast.success('User deleted successfully');
        fetchUsers();
      } else {
        toast.error(data.error || 'Failed to delete user');
      }
    } catch (error) {
      toast.error('An error occurred while deleting');
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold">User Database</h2>
          <p className="text-gray-400 text-sm">Total registered accounts: {totalUsers}</p>
        </div>
        <div className="w-full md:w-1/3">
          <input
            type="text"
            placeholder="Search by email or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-500 outline-none transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg overflow-hidden text-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/30 border-b border-white/10">
                <th className="p-4 font-semibold text-gray-300">User</th>
                <th className="p-4 font-semibold text-gray-300">Role</th>
                <th className="p-4 font-semibold text-gray-300">Plan Status</th>
                <th className="p-4 font-semibold text-gray-300">Joined</th>
                <th className="p-4 font-semibold text-gray-300 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-400">Loading users...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-400">No users found.</td>
                </tr>
              ) : (
                users.map(user => {
                  const isPro = user.subscription?.plan === 'PRO' && user.subscription?.status === 'ACTIVE';
                  return (
                    <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-medium">{user.name || 'Anonymous'}</span>
                          <span className="text-sm text-gray-400">{user.email}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${user.role === 'ADMIN' ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-gray-300'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4">
                        {isPro ? (
                          <span className="flex items-center gap-1 text-primary-400 font-semibold text-sm bg-primary-500/10 px-2 py-1 rounded w-fit">
                            <FaCrown /> PRO
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-gray-400 font-semibold text-sm bg-white/5 px-2 py-1 rounded w-fit">
                            <FaUser /> FREE
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-sm text-gray-300">
                        {format(new Date(user.createdAt), 'MMM d, yyyy')}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDelete(user.id)}
                          disabled={user.role === 'ADMIN'}
                          className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Delete User"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="p-4 border-t border-white/10 flex justify-between items-center bg-black/20">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm disabled:opacity-50 transition-colors"
            >
              Previous
            </button>
            <span className="text-sm text-gray-400">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm disabled:opacity-50 transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
