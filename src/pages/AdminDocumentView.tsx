import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useToast } from '../components/Toast';
import { useAuth } from '../contexts/AuthContext';
import { Download, Edit2, ArrowLeft } from 'lucide-react';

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

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!doc) return <div className="p-8">Document not found</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-6">
          <Link to="/admin" className="text-sm text-gray-600 hover:underline flex items-center gap-2"><ArrowLeft size={16} />Back</Link>
          <h1 className="text-xl font-semibold">{doc.filename}</h1>
        </div>

        <div className="bg-white rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-600">Uploaded by: {doc.user_id}</div>
            <div className="flex items-center gap-2">
              <button onClick={downloadDocument} className="px-3 py-2 bg-blue-600 text-white rounded-md flex items-center gap-2"><Download size={16} />Download</button>
              <button onClick={() => setEditing((s) => !s)} className="px-3 py-2 bg-slate-100 rounded-md flex items-center gap-2"><Edit2 size={16} />Edit</button>
            </div>
          </div>

          {editing ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Filename</label>
              <input value={filename} onChange={(e) => setFilename(e.target.value)} className="w-full border rounded-md p-2 mb-4" />
              <div className="flex gap-2">
                <button onClick={saveChanges} className="px-4 py-2 bg-blue-600 text-white rounded-md">Save</button>
                <button onClick={() => setEditing(false)} className="px-4 py-2 bg-slate-100 rounded-md">Cancel</button>
              </div>
            </div>
          ) : (
            <div>
              <div className="text-sm text-gray-700 mb-2">Type: {doc.file_type}</div>
              <div className="text-sm text-gray-700 mb-2">Size: {doc.file_size} bytes</div>
              <div className="text-sm text-gray-700">Uploaded: {doc.uploaded_at}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
