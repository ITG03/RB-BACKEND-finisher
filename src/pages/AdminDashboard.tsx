import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Trash2, Search } from 'lucide-react';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import Navbar from '../components/Navbar';

interface Document {
  id: string;
  filename: string;
  file_size: number;
  user_id: string;
  uploaded_at: string;
}

export default function AdminDashboard() {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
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
    <div className={`min-h-screen ${isDark ? 'bg-brand-black' : 'bg-brand-alabaster'}`}>
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className={`text-2xl font-semibold mb-6 ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>All Documents</h2>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-3 text-brand-prussian/40" />
            <input
              type="text"
              placeholder="Search by filename or user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-brand-alabaster dark:border-brand-black bg-brand-white dark:bg-brand-prussian text-brand-black dark:text-brand-white rounded-lg focus:ring-2 focus:ring-brand-orange outline-none"
            />
          </div>
          <span className={`text-sm ${isDark ? 'text-brand-alabaster/70' : 'text-brand-prussian/70'}`}>{filteredDocs.length} documents</span>
          {selectedDocs.size > 0 && (
            <button
              onClick={bulkDeleteDocuments}
              className="px-4 py-2 bg-brand-black text-brand-white rounded-lg hover:bg-brand-prussian transition-colors shadow-sm"
            >
              Delete {selectedDocs.size}
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-orange"></div>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className={`p-8 rounded-lg text-center ${isDark ? 'bg-brand-prussian/40 text-brand-alabaster/70' : 'bg-brand-white text-brand-prussian/70'}`}>No documents found.</div>
        ) : (
          <div className={`rounded-lg border overflow-hidden ${isDark ? 'bg-brand-prussian/20 border-brand-black' : 'bg-brand-white border-brand-alabaster shadow-sm'}`}>
            <table className="w-full text-sm">
              <thead className={`${isDark ? 'bg-brand-prussian' : 'bg-brand-alabaster'} border-b border-brand-alabaster dark:border-brand-black`}>
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedDocs.size === filteredDocs.length && filteredDocs.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 cursor-pointer accent-brand-orange"
                    />
                  </th>
                  <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Filename</th>
                  <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>User</th>
                  <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Size</th>
                  <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Uploaded</th>
                  <th className={`px-4 py-3 text-left font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-alabaster dark:divide-brand-black">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className={`${isDark ? 'hover:bg-brand-prussian/40 text-brand-alabaster' : 'hover:bg-brand-alabaster/30 text-brand-prussian'}`}>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedDocs.has(doc.id)}
                        onChange={() => toggleSelectDoc(doc.id)}
                        className="w-4 h-4 cursor-pointer accent-brand-orange"
                      />
                    </td>
                    <td className="px-4 py-3 truncate max-w-xs">{doc.filename}</td>
                    <td className="px-4 py-3 opacity-70">{doc.user_id.slice(0, 8)}</td>
                    <td className="px-4 py-3 opacity-70">
                      {doc.file_size < 1024 ? doc.file_size + ' B' : (doc.file_size / 1024).toFixed(1) + ' KB'}
                    </td>
                    <td className="px-4 py-3 opacity-70">
                      {new Date(doc.uploaded_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 flex items-center gap-2">
                      <Link to={`/admin/document/${doc.id}`} className="text-brand-orange hover:underline font-medium">
                        View
                      </Link>
                      <button onClick={() => downloadDocument(doc)} className={`p-1 rounded transition-colors ${isDark ? 'text-brand-white hover:bg-brand-prussian' : 'text-brand-prussian hover:bg-brand-alabaster'}`}>
                        <Download size={16} />
                      </button>
                      <button onClick={() => deleteDocument(doc)} className={`p-1 rounded transition-colors ${isDark ? 'text-brand-orange hover:bg-brand-orange/20' : 'text-brand-black hover:bg-brand-alabaster'}`}>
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
  )
}
