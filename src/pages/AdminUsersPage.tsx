import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Users, Shield, Trash2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';

interface User {
  id: string;
  email: string;
  full_name?: string;
  is_admin: number;
  created_at: string;
}

export default function AdminUsersPage() {
  const { signOut, token } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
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
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load users';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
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

  const handleLogout = async () => {
    try {
      await signOut();
      addToast('Logged out', 'success');
      navigate('/login');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Logout failed';
      addToast(message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="text-blue-600" size={28} />
            <h1 className="text-xl font-bold">Admin • Users</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/admin" className="text-sm text-gray-600 hover:underline flex items-center gap-2">
              <ArrowLeft size={16} />
              Documents
            </Link>
            <Link to="/admin/audit-logs" className="text-sm text-gray-600 hover:underline">Audit Logs</Link>
            <button onClick={handleLogout} className="px-3 py-2 rounded-md bg-slate-100">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Users</h2>
          {selectedUsers.size > 0 && (
            <button
              onClick={bulkDeleteUsers}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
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
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          />
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-white p-8 rounded-lg text-center">No users found.</div>
        ) : (
          <div className="bg-white rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers(new Set(filteredUsers.map((u) => u.id)));
                        } else {
                          setSelectedUsers(new Set());
                        }
                      }}
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Role</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="border-t border-slate-200 hover:bg-slate-50">
                    <td className="px-6 py-3">
                      <input
                        type="checkbox"
                        checked={selectedUsers.has(u.id)}
                        onChange={() => toggleUserSelection(u.id)}
                      />
                    </td>
                    <td className="px-6 py-3 text-sm">{u.email}</td>
                    <td className="px-6 py-3 text-sm">{u.full_name || '-'}</td>
                    <td className="px-6 py-3 text-sm">
                      {u.is_admin ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded">
                          <Shield size={14} />
                          Admin
                        </span>
                      ) : (
                        <span className="text-gray-600">User</span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-sm flex items-center gap-2">
                      {u.is_admin ? (
                        <button
                          onClick={() => demoteUser(u.id)}
                          className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 text-xs"
                        >
                          Demote
                        </button>
                      ) : (
                        <button
                          onClick={() => promoteUser(u.id)}
                          className="px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-xs flex items-center gap-1"
                        >
                          <Shield size={12} />
                          Promote
                        </button>
                      )}
                      <button
                        onClick={() => deleteUser(u.id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                        title="Delete user"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
