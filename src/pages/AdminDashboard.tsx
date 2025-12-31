import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Download, Trash2, FileText, Search, BookOpen, Moon, Sun } from 'lucide-react';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface Document {
  id: string;
  filename: string;
  file_size: number;
  user_id: string;
  uploaded_at: string;
}

export default function AdminDashboard() {
  const { signOut, token } = useAuth();
  const { isDark, toggleDarkMode } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocs, setSelectedDocs] = useState<Set<string>>(new Set());
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/documents`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setDocuments(data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load documents';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const downloadDocument = async (doc: Document) => {
    try {
      const res = await fetch(`${API}/api/documents/${doc.id}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast('Downloaded', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Download failed';
      addToast(message, 'error');
    }
  };

  const deleteDocument = async (doc: Document) => {
    if (!confirm(`Delete "${doc.filename}"?`)) return;
    try {
      const res = await fetch(`${API}/api/documents/${doc.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      setDocuments(documents.filter((d) => d.id !== doc.id));
      addToast('Document deleted', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Delete failed';
      addToast(message, 'error');
    }
  };

  const bulkDeleteDocuments = async () => {
    if (selectedDocs.size === 0) return;
    if (!confirm(`Delete ${selectedDocs.size} documents?`)) return;
    try {
      let deleted = 0;
      for (const docId of selectedDocs) {
        const res = await fetch(`${API}/api/documents/${docId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) deleted++;
      }
      setDocuments(documents.filter((d) => !selectedDocs.has(d.id)));
      setSelectedDocs(new Set());
      addToast(`Deleted ${deleted} document(s)`, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bulk delete failed';
      addToast(message, 'error');
    }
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

  const toggleSelectDoc = (docId: string) => {
    const newSelected = new Set(selectedDocs);
    if (newSelected.has(docId)) {
      newSelected.delete(docId);
    } else {
      newSelected.add(docId);
    }
    setSelectedDocs(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedDocs.size === filteredDocs.length) {
      setSelectedDocs(new Set());
    } else {
      setSelectedDocs(new Set(filteredDocs.map((d) => d.id)));
    }
  };

  const filteredDocs = documents.filter(
    (doc) =>
      doc.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.user_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <nav className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border-b shadow-lg transition-colors`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-900 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
              <FileText size={24} />
            </div>
            <div>
              <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Admin Panel</h1>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Documents & Content</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/admin/users" className={`text-sm transition hover:underline ${isDark ? 'text-slate-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>Users</Link>
            <Link to="/admin/audit-logs" className={`text-sm transition hover:underline ${isDark ? 'text-slate-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>Audit Logs</Link>
            <Link to="/admin/learning" className={`text-sm transition hover:underline flex items-center gap-2 ${isDark ? 'text-slate-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>
              <BookOpen size={16} />
              <span className="hidden sm:inline">Learning</span>
            </Link>
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-lg transition ${isDark ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700' : 'bg-slate-100 text-yellow-600 hover:bg-slate-200'}`}
              title="Toggle dark mode"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button onClick={handleLogout} className={`px-4 py-2 rounded-md font-medium transition ${isDark ? 'bg-red-900 text-red-100 hover:bg-red-800' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}>Logout</button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-semibold mb-6">All Documents</h2>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by filename or user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>
          <span className="text-sm text-gray-600">{filteredDocs.length} documents</span>
          {selectedDocs.size > 0 && (
            <button
              onClick={bulkDeleteDocuments}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Delete {selectedDocs.size}
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="bg-white p-8 rounded-lg text-center">No documents found.</div>
        ) : (
          <div className="bg-white rounded-lg border overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedDocs.size === filteredDocs.length && filteredDocs.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 cursor-pointer"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Filename</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">User</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Size</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Uploaded</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedDocs.has(doc.id)}
                        onChange={() => toggleSelectDoc(doc.id)}
                        className="w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 truncate">{doc.filename}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{doc.user_id.slice(0, 8)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {doc.file_size < 1024 ? doc.file_size + ' B' : (doc.file_size / 1024).toFixed(1) + ' KB'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(doc.uploaded_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm flex items-center gap-2">
                      <Link to={`/admin/document/${doc.id}`} className="text-blue-600 hover:underline">
                        View
                      </Link>
                      <button onClick={() => downloadDocument(doc)} className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                        <Download size={16} />
                      </button>
                      <button onClick={() => deleteDocument(doc)} className="p-1 text-red-600 hover:bg-red-50 rounded">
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
