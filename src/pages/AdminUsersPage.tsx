import { useEffect, useState } from 'react';
import { Shield, Trash2, Eye, DollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import { useTheme } from '../contexts/ThemeContext';
import Navbar from '../components/Navbar';

interface User {
  id: string;
  email: string;
  full_name?: string;
  is_admin: number;
  created_at: string;
}

interface UserTransactionSummary {
  [userId: string]: {
    total: number;
    pending: number;
    paid_out: number;
  };
}

export default function AdminUsersPage() {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [transactionSummaries, setTransactionSummaries] = useState<UserTransactionSummary>({});
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setUsers(data || []);
      
      // Load transaction summaries for each user
      loadTransactionSummaries(data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load users';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadTransactionSummaries = async (userList: User[]) => {
    const summaries: UserTransactionSummary = {};
    
    for (const user of userList) {
      try {
        const res = await fetch(`${API}/api/finances/transactions/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (res.ok) {
          const transactions = await res.json();
          const summary = {
            total: transactions.length,
            pending: transactions.filter((t: any) => t.status === 'pending').length,
            paid_out: transactions.filter((t: any) => t.status === 'paid_out').length,
          };
          summaries[user.id] = summary;
        }
      } catch (err) {
        // Silently fail for individual user transaction loads
      }
    }
    
    setTransactionSummaries(summaries);
  };

  const toggleUserSelection = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  const promoteUser = async (userId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/users/${userId}/make-admin`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('User promoted to admin', 'success');
      loadUsers();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to promote user';
      addToast(message, 'error');
    }
  };

  const demoteUser = async (userId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/users/${userId}/remove-admin`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('User demoted from admin', 'success');
      loadUsers();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to demote user';
      addToast(message, 'error');
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm('Delete this user and all their documents?')) return;
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('User deleted', 'success');
      loadUsers();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete user';
      addToast(message, 'error');
    }
  };

  const bulkDeleteUsers = async () => {
    if (selectedUsers.size === 0) {
      addToast('Select users to delete', 'error');
      return;
    }
    if (!confirm(`Delete ${selectedUsers.size} users and all their documents?`)) return;

    for (const userId of selectedUsers) {
      await deleteUser(userId);
    }
    setSelectedUsers(new Set());
  };

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.full_name && u.full_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className={`min-h-screen ${isDark ? 'bg-brand-black text-brand-white' : 'bg-brand-alabaster text-brand-prussian'}`}>
      <Navbar title="Admin • Users" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-2xl font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Users</h2>
          {selectedUsers.size > 0 && (
            <button
              onClick={bulkDeleteUsers}
              className="px-4 py-2 bg-brand-black text-brand-white rounded-lg hover:bg-brand-prussian transition-all shadow-lg"
            >
              Delete {selectedUsers.size} users
            </button>
          )}
        </div>

        <div className="mb-6">
          <input
            type="text"
            placeholder="Search users by email or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-orange outline-none transition-all ${
              isDark ? 'bg-brand-prussian border-brand-black text-brand-white' : 'bg-white border-brand-alabaster text-brand-prussian'
            }`}
          />
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-orange"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className={`${isDark ? 'bg-brand-prussian/40 text-brand-alabaster/70' : 'bg-brand-white text-brand-prussian/70'} p-8 rounded-lg text-center`}>No users found.</div>
        ) : (
          <div className={`${isDark ? 'bg-brand-prussian/20 border-brand-black' : 'bg-brand-white border-brand-alabaster shadow-sm'} rounded-lg overflow-hidden border`}>
            <table className="w-full text-sm">
              <thead className={isDark ? 'bg-brand-prussian' : 'bg-brand-alabaster'}>
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers(new Set(filteredUsers.map((u) => u.id)));
                        } else {
                          setSelectedUsers(new Set());
                        }
                      }}
                      className="accent-brand-orange"
                    />
                  </th>
                  <th className={`px-6 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Email</th>
                  <th className={`px-6 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Name</th>
                  <th className={`px-6 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Role</th>
                  <th className={`px-6 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Transactions</th>
                  <th className={`px-6 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-alabaster dark:divide-brand-black">
                {filteredUsers.map((u) => {
                  const txnSummary = transactionSummaries[u.id] || { total: 0, pending: 0, paid_out: 0 };
                  return (
                    <tr key={u.id} className={`${isDark ? 'hover:bg-brand-prussian/40 text-brand-alabaster' : 'hover:bg-brand-alabaster/30 text-brand-prussian'}`}>
                      <td className="px-6 py-3">
                        <input
                          type="checkbox"
                          checked={selectedUsers.has(u.id)}
                          onChange={() => toggleUserSelection(u.id)}
                          className="accent-brand-orange"
                        />
                      </td>
                      <td className="px-6 py-3">{u.email}</td>
                      <td className="px-6 py-3 opacity-80">{u.full_name || '-'}</td>
                      <td className="px-6 py-3">
                        {u.is_admin ? (
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${isDark ? 'bg-brand-orange/10 text-brand-orange' : 'bg-brand-prussian text-brand-white'}`}>
                            <Shield size={12} />
                            Admin
                          </span>
                        ) : (
                          <span className="opacity-50 text-xs">User</span>
                        )}
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          <DollarSign size={14} className="opacity-60" />
                          <span className="text-xs font-medium">
                            {txnSummary.total > 0 ? (
                              <>
                                {txnSummary.total} total
                                {txnSummary.pending > 0 && <span className="ml-1 text-yellow-500">({txnSummary.pending} pending)</span>}
                                {txnSummary.paid_out > 0 && <span className="ml-1 text-green-500">({txnSummary.paid_out} paid)</span>}
                              </>
                            ) : (
                              <span className="opacity-50">No transactions</span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3 flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/admin/user/${u.id}`)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${isDark ? 'bg-brand-orange/20 text-brand-orange hover:bg-brand-orange/30' : 'bg-brand-orange/10 text-brand-orange hover:bg-brand-orange/20'}`}
                          title="View user details"
                        >
                          <Eye size={12} />
                          View
                        </button>
                        {u.is_admin ? (
                          <button
                            onClick={() => demoteUser(u.id)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${isDark ? 'bg-brand-black/40 text-brand-alabaster hover:bg-brand-black' : 'bg-brand-alabaster text-brand-prussian hover:bg-brand-alabaster/80'}`}
                          >
                            Demote
                          </button>
                        ) : (
                          <button
                            onClick={() => promoteUser(u.id)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${isDark ? 'bg-brand-orange text-brand-black hover:bg-brand-orange/90' : 'bg-brand-prussian text-brand-white hover:bg-brand-black'}`}
                          >
                            <Shield size={12} />
                            Promote
                          </button>
                        )}
                        <button
                          onClick={() => deleteUser(u.id)}
                          className={`p-1.5 transition-colors rounded-lg ${isDark ? 'text-brand-orange hover:bg-brand-orange/10' : 'text-brand-black hover:bg-brand-alabaster'}`}
                          title="Delete user"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
