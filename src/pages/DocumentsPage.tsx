import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, LogOut, Trash2, Download, FileText, File, Calendar, Moon, Sun } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useToast } from '../components/Toast'
import Button from '../components/ui/button'
import Card from '../components/ui/card'
import Navbar from '../components/Navbar'

interface Document {
  id: string
  user_id: string
  filename: string
  file_path: string
  file_size: number
  file_type: string
  uploaded_at: string
  created_at: string
}

const ALLOWED_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'image/gif']
const MAX_FILE_SIZE = 10 * 1024 * 1024

export default function DocumentsPage() {
  const navigate = useNavigate()
  const { user, signOut, token } = useAuth()
  const { isDark } = useTheme()
  const { addToast } = useToast()
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001'

  useEffect(() => {
    if (!user) navigate('/login')
    else loadDocuments()
  }, [user, token])

  const loadDocuments = async () => {
    if (!token) return
    try {
      const res = await fetch(`${API}/api/documents`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      setDocuments(data || [])
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load documents'
      addToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Invalid file type. Allowed: PDF, DOC, DOCX, JPEG, PNG, GIF'
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File size exceeds 10MB limit'
    }
    return null
  }

  const uploadFile = async (file: File) => {
    const error = validateFile(file)
    if (error) {
      addToast(error, 'error')
      return
    }

    if (!token) return

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch(`${API}/api/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })

      if (!res.ok) throw new Error(await res.text())

      const dbData = await res.json()
      setDocuments((prev) => [dbData, ...prev])
      addToast('Document uploaded successfully!', 'success')

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed'
      addToast(message, 'error')
    } finally {
      setUploading(false)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      uploadFile(file)
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      uploadFile(e.target.files[0])
    }
  }

  const deleteDocument = async (doc: Document) => {
    if (!token) return
    try {
      const res = await fetch(`${API}/api/documents/${doc.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!res.ok) throw new Error(await res.text())

      setDocuments((prev) => prev.filter((d) => d.id !== doc.id))
      addToast('Document deleted successfully', 'success')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Delete failed'
      addToast(message, 'error')
    }
  }

  const downloadDocument = async (doc: Document) => {
    if (!token) return
    try {
      const res = await fetch(`${API}/api/documents/${doc.id}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!res.ok) throw new Error(await res.text())

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = doc.filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Download failed'
      addToast(message, 'error')
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
      <Navbar title="LAVASIOTH" />

      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 ${isDark ? 'text-white' : ''}`}>
        {/* Upload Section */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`mb-12 border-2 border-dashed rounded-xl p-12 text-center transition ${
            dragActive
              ? isDark
                ? 'border-sky-400 bg-sky-950'
                : 'border-sky-500 bg-sky-50'
              : isDark
                ? 'border-slate-700 bg-slate-900'
                : 'border-slate-300 bg-white'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileInput}
            accept={ALLOWED_TYPES.join(',')}
            className="hidden"
          />

          <Upload className={`mx-auto mb-4 ${dragActive ? 'text-sky-600' : isDark ? 'text-slate-500' : 'text-slate-400'}`} size={48} />
          <h2 className={`text-xl font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Upload Documents</h2>
          <p className={`mb-4 ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>Drag and drop your files here or click to browse</p>
          <p className={`text-sm mb-6 ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>Supported formats: PDF, DOC, DOCX, JPEG, PNG, GIF (Max 10MB)</p>

          <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            <Upload size={18} />
            <span>{uploading ? 'Uploading...' : 'Select File'}</span>
          </Button>
        </div>

        {/* Documents List */}
        <div>
          <h3 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>Your Documents</h3>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600"></div>
            </div>
          ) : documents.length === 0 ? (
            <Card>
              <File className={`mx-auto mb-4 ${isDark ? 'text-slate-600' : 'text-slate-400'}`} size={48} />
              <p className={isDark ? 'text-slate-400' : 'text-gray-600'}>No documents uploaded yet. Start by uploading your first document above.</p>
            </Card>
          ) : (
            <div className="grid gap-4">
              {documents.map((doc) => (
                <Card
                  key={doc.id}
                  className={`p-4 hover:shadow-md transition ${isDark ? 'border-slate-700' : 'border-slate-200'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="flex-shrink-0">
                        {doc.file_type.includes('pdf') ? (
                          <FileText className="text-red-600" size={24} />
                        ) : doc.file_type.includes('image') ? (
                          <File className="text-green-600" size={24} />
                        ) : (
                          <File className="text-sky-600" size={24} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{doc.filename}</p>
                        <div className={`flex items-center gap-4 text-sm ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                          <span>{formatFileSize(doc.file_size)}</span>
                          <div className="flex items-center gap-1">
                            <Calendar size={14} />
                            {formatDate(doc.uploaded_at)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                      <Button
                        variant="ghost"
                        onClick={() => downloadDocument(doc)}
                        title="Download"
                      >
                        <Download size={20} />
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => deleteDocument(doc)}
                        title="Delete"
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={20} />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
