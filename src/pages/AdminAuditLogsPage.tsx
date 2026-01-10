import { useEffect, useState } from 'react';
import { FileText, Shield, Trash2, Edit2, Upload, Download, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import { useTheme } from '../contexts/ThemeContext';
import Navbar from '../components/Navbar';

interface AuditLog {
  id: string;
  admin_id: string;
  admin_email?: string;
  admin_full_name?: string;
  action: string;
  target_type?: string;
  target_id?: string;
  details?: string;
  created_at: string;
}

export default function AdminAuditLogsPage() {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('');
  const LIMIT = 50;
  const [cursor, setCursor] = useState<string | null>(null);
  const [prevCursors, setPrevCursors] = useState<string[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [query, setQuery] = useState('');
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  // Reset pagination when filters change
  useEffect(() => {
    setCursor(null);
    setPrevCursors([]);
    setNextCursor(null);
  }, [filterAction, query]);

  useEffect(() => {
    loadLogs();
  }, [token, cursor, filterAction, query]);

  const loadLogs = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('limit', String(LIMIT));
      if (cursor) params.append('cursor', cursor);
      if (filterAction) params.append('action', filterAction);
      if (query) params.append('q', query);

      console.log(`Fetching logs from: ${API}/api/audit-logs?${params.toString()}`);
      const res = await fetch(`${API}/api/audit-logs?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        console.error('Audit logs fetch failed:', res.status, res.statusText);
        throw new Error(await res.text());
      }
      const data = await res.json();
      console.log('Audit logs received:', data);
      const rows = data.rows || [];
      setLogs(rows);
      setNextCursor(data.next_cursor || null);
      setHasMore(Boolean(data.next_cursor));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load audit logs';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs;

  const actionIcon = (action: string) => {
    // User account actions
    if (action === 'user_signup' || action === 'admin_signup' || action === 'bootstrap_admin') return <UserPlus size={16} className="text-green-600" />;
    if (action === 'user_login') return <LogIn size={16} className="text-indigo-600" />;
    if (action === 'update_profile' || action === 'update_photo') return <Edit2 size={16} className="text-blue-600" />;
    
    // Document actions
    if (action === 'upload_document') return <Upload size={16} className="text-emerald-600" />;
    if (action === 'download_document') return <Download size={16} className="text-blue-500" />;
    if (action === 'delete_document') return <Trash2 size={16} className="text-red-600" />;
    if (action === 'update_document') return <Edit2 size={16} className="text-yellow-600" />;
    
    // Admin actions
    if (action.includes('promote') || action.includes('demote')) return <Shield size={16} className="text-purple-600" />;
    if (action === 'delete_user') return <Trash2 size={16} className="text-red-700" />;
    
    // Course/Learning actions
    if (action === 'complete_material') return <FileText size={16} className="text-cyan-600" />;
    if (action === 'create_course' || action === 'add_material') return <FileText size={16} className="text-green-500" />;
    
    return <FileText size={16} className={isDark ? 'text-slate-400' : 'text-gray-600'} />;
  };

  const getActivityCategory = (action: string): string => {
    if (action.includes('login') || action === 'bootstrap_admin') return 'Security';
    if (action.includes('signup') || action.includes('user')) return 'User Management';
    if (action.includes('document') || action.includes('upload') || action.includes('download')) return 'Documents';
    if (action.includes('course') || action.includes('material') || action.includes('progress')) return 'Learning';
    if (action.includes('admin') || action.includes('promote') || action.includes('demote')) return 'Admin';
    return 'Other';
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

  const availableActions = Array.from(new Set([
    ...logs.map((l) => l.action),
    'user_login', 'user_signup', 'admin_signup', 'upload_document', 
    'download_document', 'delete_document', 'update_profile', 
    'promote_admin', 'demote_admin', 'delete_user'
  ])).sort();

  return (
    <div className={`min-h-screen ${isDark ? 'bg-brand-black text-brand-white' : 'bg-brand-alabaster text-brand-prussian'}`}>
      <Navbar title="Admin • Audit Logs" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className={`text-2xl font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Audit Logs</h2>
          <button 
            onClick={() => loadLogs()}
            className="px-4 py-2 bg-brand-orange text-white rounded-lg hover:bg-brand-orange/90 transition shadow-sm flex items-center gap-2"
          >
            Refresh Logs
          </button>
        </div>

        <div className="mb-6 flex gap-4">
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-orange focus:border-transparent outline-none transition-all flex-1 ${
              isDark ? 'bg-brand-prussian border-brand-black text-brand-white' : 'bg-brand-white border-brand-alabaster text-brand-prussian'
            }`}
          >
            <option value="">All Actions</option>
            {availableActions.map((action) => (
              <option key={action} value={action}>
                {action.replace(/_/g, ' ').toUpperCase()}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Search logs..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-orange focus:border-transparent outline-none transition-all flex-1 ${
              isDark ? 'bg-brand-prussian border-brand-black text-brand-white' : 'bg-brand-white border-brand-alabaster text-brand-prussian'
            }`}
          />
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-orange"></div>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className={`${isDark ? 'bg-brand-prussian/40 text-brand-alabaster/70' : 'bg-brand-white text-brand-prussian/70'} p-12 rounded-lg text-center border-2 border-dashed ${isDark ? 'border-brand-black' : 'border-brand-alabaster'}`}>
            <div className="mb-4 flex justify-center">
              <FileText size={48} className="opacity-20" />
            </div>
            <p className="text-lg font-medium mb-2">No audit logs found</p>
            <p className="text-sm opacity-60 max-w-md mx-auto">
              We couldn't find any logs matching your current filters. 
              {filterAction || query ? ' Try clearing your filters or search terms.' : ' Activity logs will appear here as users interact with the system.'}
            </p>
            <div className="mt-6 p-4 rounded bg-black/5 text-xs font-mono text-left inline-block">
              API Source: {API}/api/audit-logs
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredLogs.map((log) => (
              <div key={log.id} className={`${isDark ? 'bg-brand-prussian/20 border-brand-black' : 'bg-brand-white border-brand-alabaster shadow-sm'} rounded-lg p-4 border hover:shadow-md transition`}>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 pt-1">{actionIcon(log.action)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>{log.action.replace(/_/g, ' ').toUpperCase()}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full uppercase font-bold ${
                        isDark ? 'bg-brand-black text-brand-alabaster/60' : 'bg-slate-100 text-brand-prussian/60'
                      }`}>
                        {getActivityCategory(log.action)}
                      </span>
                      <span className={`text-xs ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>{log.target_type}</span>
                    </div>
                    {log.details && <p className={`text-sm mt-1 ${isDark ? 'text-brand-alabaster/80' : 'text-brand-prussian/80'}`}>{log.details}</p>}
                    <p className={`text-xs mt-2 ${isDark ? 'text-brand-alabaster/50' : 'text-brand-prussian/50'}`}>
                      {formatDate(log.created_at)} • Admin: {log.admin_full_name || log.admin_email || `${log.admin_id.slice(0, 8)}...`}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between mt-4">
          <button
            onClick={() => {
              // go back: pop last cursor
              const copy = [...prevCursors];
              const last = copy.pop() || null;
              setPrevCursors(copy);
              setCursor(last);
            }}
            disabled={prevCursors.length === 0}
            className="px-3 py-2 rounded-md bg-slate-100 disabled:opacity-50"
          >
            Previous
          </button>
          <div className="text-sm">{prevCursors.length + 1}</div>
          <button
            onClick={() => {
              if (!nextCursor) return;
              setPrevCursors((p) => [...p, cursor || '']);
              setCursor(nextCursor);
            }}
            disabled={!hasMore}
            className="px-3 py-2 rounded-md bg-slate-100 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </main>
    </div>
  );
}
