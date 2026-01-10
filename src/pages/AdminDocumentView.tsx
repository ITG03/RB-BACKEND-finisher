import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Download, Edit2, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';

interface Document {
  id: string;
  filename: string;
  file_size: number;
  user_id: string;
  uploaded_at: string;
  file_type?: string;
}

export default function AdminDocumentView() {
  const { id } = useParams();
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [filename, setFilename] = useState('');

  useEffect(() => {
    if (!id) return;
    loadDocument(id);
  }, [id]);

  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  const loadDocument = async (docId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/documents/${docId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setDoc(data || null);
      setFilename(data?.filename || '');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load document';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const downloadDocument = async () => {
    if (!doc) return;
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
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Download failed';
      addToast(message, 'error');
    }
  };

  const saveChanges = async () => {
    if (!doc) return;
    try {
      const res = await fetch(`${API}/api/documents/${doc.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ filename }),
      });
      if (!res.ok) throw new Error(await res.text());
      addToast('Document updated', 'success');
      setEditing(false);
      loadDocument(doc.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Update failed';
      addToast(message, 'error');
    }
  };

  if (loading) return <div className={`min-h-screen ${isDark ? 'bg-brand-black text-brand-white' : 'bg-brand-alabaster text-brand-prussian'} p-8 text-center flex items-center justify-center`}>
    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-orange"></div>
  </div>;
  if (!doc) return <div className={`min-h-screen ${isDark ? 'bg-brand-black text-brand-white' : 'bg-brand-alabaster text-brand-prussian'} p-8 text-center`}>Document not found</div>;

  return (
    <div className={`min-h-screen ${isDark ? 'bg-brand-black text-brand-white' : 'bg-brand-alabaster text-brand-prussian'}`}>
      <Navbar />

      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link to="/admin" className={`text-sm flex items-center gap-2 hover:text-brand-orange transition-colors ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
          <h1 className="text-xl font-bold tracking-tight">{doc.filename}</h1>
        </div>

        <div className={`${isDark ? 'bg-brand-prussian/40 border-brand-black' : 'bg-brand-white border-brand-alabaster'} rounded-xl p-6 border shadow-sm`}>
          <div className="flex items-center justify-between mb-8">
            <div className={`text-sm ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
              Uploaded by: <span className="font-mono font-medium">{doc.user_id}</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={downloadDocument} 
                className="px-4 py-2 bg-brand-orange hover:bg-brand-orange/90 text-brand-black font-semibold rounded-lg flex items-center gap-2 transition-all shadow-sm"
              >
                <Download size={18} />
                Download
              </button>
              <button 
                onClick={() => setEditing((s) => !s)} 
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium ${
                  isDark ? 'bg-brand-black/40 hover:bg-brand-black text-brand-alabaster' : 'bg-brand-alabaster hover:bg-brand-alabaster/80 text-brand-prussian'
                }`}
              >
                <Edit2 size={18} />
                Edit
              </button>
            </div>
          </div>

          {editing ? (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-brand-alabaster/80' : 'text-brand-prussian/80'}`}>Filename</label>
                <input 
                  value={filename} 
                  onChange={(e) => setFilename(e.target.value)} 
                  className={`w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-brand-orange transition-all ${
                    isDark ? 'bg-brand-black border-brand-black text-brand-white' : 'bg-brand-white border-brand-alabaster'
                  }`} 
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={saveChanges} className="px-6 py-2 bg-brand-prussian dark:bg-brand-orange text-brand-white dark:text-brand-black font-semibold rounded-lg transition-all hover:opacity-90">Save Changes</button>
                <button onClick={() => setEditing(false)} className={`px-6 py-2 rounded-lg transition-colors font-medium ${
                  isDark ? 'bg-brand-black/40 hover:bg-brand-black text-brand-alabaster' : 'bg-brand-alabaster hover:bg-brand-alabaster/80 text-brand-prussian'
                }`}>Cancel</button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={`p-4 rounded-lg ${isDark ? 'bg-brand-black/40' : 'bg-brand-alabaster/30'}`}>
                <div className={`text-[10px] uppercase tracking-wider font-bold mb-1 opacity-50`}>File Type</div>
                <div className="font-semibold">{doc.file_type || 'Unknown'}</div>
              </div>
              <div className={`p-4 rounded-lg ${isDark ? 'bg-brand-black/40' : 'bg-brand-alabaster/30'}`}>
                <div className={`text-[10px] uppercase tracking-wider font-bold mb-1 opacity-50`}>File Size</div>
                <div className="font-semibold">{doc.file_size < 1024 ? doc.file_size + ' B' : (doc.file_size / 1024).toFixed(1) + ' KB'}</div>
              </div>
              <div className={`p-4 rounded-lg ${isDark ? 'bg-brand-black/40' : 'bg-brand-alabaster/30'} md:col-span-2`}>
                <div className={`text-[10px] uppercase tracking-wider font-bold mb-1 opacity-50`}>Upload Date</div>
                <div className="font-semibold">{new Date(doc.uploaded_at).toLocaleString()}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
