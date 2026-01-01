import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, LogOut, Trash2, Download, FileText, File, Calendar, BookOpen, Moon, Sun } from 'lucide-react';
import MarketOverview from '../components/MarketOverview'
import NewsFeed from '../components/NewsFeed'
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';

interface Document {
  id: string;
  user_id: string;
  filename: string;
  file_path: string;
  file_size: number;
  file_type: string;
  uploaded_at: string;
  created_at: string;
}

const ALLOWED_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'image/gif'];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, signOut, token } = useAuth();
  const { isDark, toggleDarkMode } = useTheme();
  const { addToast } = useToast();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    loadDocuments();
  }, [user, token]);

  const loadDocuments = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/documents`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setDocuments(data || []);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load documents';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Invalid file type. Allowed: PDF, DOC, DOCX, JPEG, PNG, GIF';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File size exceeds 10MB limit';
    }
    return null;
  };

  const uploadFile = async (file: File) => {
    const error = validateFile(file);
    if (error) {
      addToast(error, 'error');
      return;
    }

    if (!token) return;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API}/api/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) throw new Error(await res.text());

      const dbData = await res.json();
      setDocuments((prev) => [dbData, ...prev]);
      addToast('Document uploaded successfully!', 'success');

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed';
      addToast(message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      uploadFile(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      uploadFile(e.target.files[0]);
    }
  };

  const deleteDocument = async (doc: Document) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/documents/${doc.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error(await res.text());

      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      addToast('Document deleted successfully', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Delete failed';
      addToast(message, 'error');
    }
  };

  const downloadDocument = async (doc: Document) => {
    if (!token) return;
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
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Download failed';
      addToast(message, 'error');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      addToast('Logged out successfully', 'success');
      navigate('/login');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Logout failed';
      addToast(message, 'error');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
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

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
      <nav className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border-b shadow-lg transition-colors`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isDark ? 'bg-blue-900 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                <FileText size={28} />
              </div>
              <div>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>DocVault</h1>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Document Management</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/learning')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${isDark ? 'text-slate-300 hover:bg-slate-800' : 'text-gray-700 hover:bg-blue-50'}`}
              >
                <BookOpen size={18} />
                <span className="hidden sm:inline">Learning</span>
              </button>
              <button
                onClick={toggleDarkMode}
                className={`p-2 rounded-lg transition ${isDark ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700' : 'bg-slate-100 text-yellow-600 hover:bg-slate-200'}`}
                title="Toggle dark mode"
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <span className={`text-sm hidden md:inline ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Welcome, {user?.full_name || user?.email}</span>
              <button
                onClick={handleLogout}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${isDark ? 'text-slate-300 hover:bg-slate-800' : 'text-gray-700 hover:bg-slate-100'}`}
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 ${isDark ? 'text-white' : ''}`}>
        {/* Market overview and news */}
        <section className="mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              {/* MarketOverview shows currency and commodity data */}
              <React.Suspense fallback={<div>Loading market data…</div>}>
                {/* lazy import via component file */}
                {/* @ts-ignore */}
                <MarketOverview />
              </React.Suspense>
            </div>
            <div>
              <React.Suspense fallback={<div>Loading news…</div>}>
                {/* @ts-ignore */}
                <NewsFeed />
              </React.Suspense>
            </div>
          </div>
        </section>
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`mb-12 border-2 border-dashed rounded-xl p-12 text-center transition ${
            dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileInput}
            accept={ALLOWED_TYPES.join(',')}
            className="hidden"
          />

          <Upload className={`mx-auto mb-4 ${dragActive ? 'text-blue-600' : 'text-slate-400'}`} size={48} />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Upload Documents</h2>
          <p className="text-gray-600 mb-4">Drag and drop your files here or click to browse</p>
          <p className="text-sm text-gray-500 mb-6">Supported formats: PDF, DOC, DOCX, JPEG, PNG, GIF (Max 10MB)</p>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={18} />
            <span>{uploading ? 'Uploading...' : 'Select File'}</span>
          </button>
        </div>

        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Your Documents</h3>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : documents.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center">
              <File className="mx-auto mb-4 text-slate-400" size={48} />
              <p className="text-gray-600">No documents uploaded yet. Start by uploading your first document above.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {documents.map((doc) => (
                <div key={doc.id} className="bg-white rounded-lg border border-slate-200 p-4 hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="flex-shrink-0">
                        {doc.file_type.includes('pdf') ? (
                          <FileText className="text-red-600" size={24} />
                        ) : doc.file_type.includes('image') ? (
                          <File className="text-green-600" size={24} />
                        ) : (
                          <File className="text-blue-600" size={24} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900 font-semibold truncate">{doc.filename}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>{formatFileSize(doc.file_size)}</span>
                          <div className="flex items-center gap-1">
                            <Calendar size={14} />
                            {formatDate(doc.uploaded_at)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                      <button
                        onClick={() => downloadDocument(doc)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Download"
                      >
                        <Download size={20} />
                      </button>
                      <button
                        onClick={() => deleteDocument(doc)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Delete"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
