import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FileText, ArrowLeft, Shield, Trash2, Edit2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';

interface AuditLog {
  id: string;
  admin_id: string;
  action: string;
  target_type?: string;
  target_id?: string;
  details?: string;
  created_at: string;
}

export default function AdminAuditLogsPage() {
  const { signOut, token } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('');
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/audit-logs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setLogs(data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load audit logs';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = filterAction ? logs.filter((log) => log.action === filterAction) : logs;

  const actionIcon = (action: string) => {
    if (action.includes('delete')) return <Trash2 size={16} className="text-red-600" />;
    if (action.includes('promote') || action.includes('demote')) return <Shield size={16} className="text-blue-600" />;
    if (action.includes('edit')) return <Edit2 size={16} className="text-yellow-600" />;
    return <FileText size={16} className="text-gray-600" />;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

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

  const actions = Array.from(new Set(logs.map((l) => l.action)));

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="text-blue-600" size={28} />
            <h1 className="text-xl font-bold">Admin • Audit Logs</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/admin" className="text-sm text-gray-600 hover:underline flex items-center gap-2">
              <ArrowLeft size={16} />
              Documents
            </Link>
            <Link to="/admin/users" className="text-sm text-gray-600 hover:underline">Users</Link>
            <button onClick={handleLogout} className="px-3 py-2 rounded-md bg-slate-100">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-semibold mb-6">Audit Logs</h2>

        <div className="mb-6">
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          >
            <option value="">All Actions</option>
            {actions.map((action) => (
              <option key={action} value={action}>
                {action.replace(/_/g, ' ').toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="bg-white p-8 rounded-lg text-center">No audit logs found.</div>
        ) : (
          <div className="space-y-2">
            {filteredLogs.map((log) => (
              <div key={log.id} className="bg-white rounded-lg p-4 border border-slate-200 hover:shadow-md transition">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 pt-1">{actionIcon(log.action)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{log.action.replace(/_/g, ' ').toUpperCase()}</span>
                      <span className="text-xs text-gray-500">{log.target_type}</span>
                    </div>
                    {log.details && <p className="text-sm text-gray-700 mt-1">{log.details}</p>}
                    <p className="text-xs text-gray-500 mt-2">
                      {formatDate(log.created_at)} • Admin: {log.admin_id.slice(0, 8)}...
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
