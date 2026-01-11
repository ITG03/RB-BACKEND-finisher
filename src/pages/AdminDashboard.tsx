import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Users } from 'lucide-react';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import Navbar from '../components/Navbar';

interface User {
  id: string;
  email: string;
  full_name: string;
  is_admin: boolean;
  created_at: string;
}

export default function AdminDashboard() {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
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

  const filteredUsers = users.filter(
    (user) =>
      user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleUserClick = (userId: string) => {
    navigate(`/admin/user/${userId}`);
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-brand-black' : 'bg-brand-alabaster'}`}>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-3 rounded-lg ${isDark ? 'bg-brand-orange/20' : 'bg-brand-orange/10'}`}>
              <Users className="w-6 h-6 text-brand-orange" />
            </div>
            <div>
              <h1 className={`text-3xl font-bold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                Users Management
              </h1>
              <p className={`text-sm ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
                View and manage system users
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex-1 relative">
            <Search size={18} className={`absolute left-3 top-3 ${isDark ? 'text-brand-alabaster/40' : 'text-brand-prussian/40'}`} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2.5 border rounded-lg outline-none focus:ring-2 focus:ring-brand-orange transition-all ${
                isDark
                  ? 'bg-brand-prussian/40 border-brand-prussian/60 text-brand-white placeholder-brand-alabaster/40'
                  : 'bg-brand-white border-brand-alabaster text-brand-prussian placeholder-brand-prussian/40'
              }`}
            />
          </div>
          <span className={`text-sm font-medium ${isDark ? 'text-brand-alabaster/70' : 'text-brand-prussian/70'}`}>
            {filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'}
          </span>
        </div>

        {/* Users Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-orange"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className={`p-12 rounded-lg text-center ${isDark ? 'bg-brand-prussian/20 text-brand-alabaster/70' : 'bg-brand-white text-brand-prussian/70'}`}>
            <Users size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No users found</p>
            <p className="text-sm mt-2">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredUsers.map((user) => (
              <button
                key={user.id}
                onClick={() => handleUserClick(user.id)}
                className={`group relative overflow-hidden rounded-lg border transition-all duration-300 hover:shadow-lg hover:scale-105 cursor-pointer ${
                  isDark
                    ? 'bg-gradient-to-br from-brand-prussian/40 to-brand-prussian/20 border-brand-prussian/60 hover:border-brand-orange'
                    : 'bg-gradient-to-br from-brand-white to-brand-alabaster/50 border-brand-alabaster hover:border-brand-orange'
                }`}
              >
                {/* Background gradient on hover */}
                <div className={`absolute inset-0 ${isDark ? 'bg-brand-orange/0 group-hover:bg-brand-orange/5' : 'bg-brand-orange/0 group-hover:bg-brand-orange/3'} transition-all duration-300`} />

                <div className="relative p-6">
                  {/* Avatar */}
                  <div className="flex items-center justify-center mb-4">
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold transition-all ${
                      isDark
                        ? 'bg-gradient-to-br from-brand-orange to-brand-orange/70 text-brand-black group-hover:shadow-lg group-hover:shadow-brand-orange/50'
                        : 'bg-gradient-to-br from-brand-prussian to-brand-prussian/70 text-brand-white group-hover:shadow-lg group-hover:shadow-brand-prussian/50'
                    }`}>
                      {getInitials(user.full_name || user.email)}
                    </div>
                  </div>

                  {/* User Info */}
                  <div className="text-center">
                    <h3 className={`font-semibold text-lg mb-1 truncate ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
                      {user.full_name || 'Unknown User'}
                    </h3>
                    <p className={`text-xs mb-3 truncate ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
                      {user.email}
                    </p>

                    {/* Admin Badge */}
                    {user.is_admin && (
                      <div className="inline-block mb-3">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                          isDark
                            ? 'bg-brand-orange/20 text-brand-orange'
                            : 'bg-brand-orange/10 text-brand-orange'
                        }`}>
                          Admin
                        </span>
                      </div>
                    )}

                    {/* Join Date */}
                    <p className={`text-xs ${isDark ? 'text-brand-alabaster/50' : 'text-brand-prussian/50'}`}>
                      Joined {new Date(user.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Click Indicator */}
                  <div className={`mt-4 pt-4 border-t text-center text-xs font-medium ${
                    isDark
                      ? 'border-brand-prussian/40 text-brand-orange opacity-0 group-hover:opacity-100'
                      : 'border-brand-alabaster text-brand-orange opacity-0 group-hover:opacity-100'
                  } transition-opacity duration-300`}>
                    View Details →
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
