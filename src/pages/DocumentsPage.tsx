import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Trash2, Download, FileText, File, Calendar, Search } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useToast } from '../components/Toast'
import Button from '../components/ui/button'
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card'
import Badge from '../components/ui/badge'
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
  const { user, token } = useAuth()
  const { isDark } = useTheme()
  const { addToast } = useToast()
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'pdf' | 'image' | 'doc'>('all')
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

  const filteredDocuments = documents.filter((doc) => {
    if (search && !doc.filename.toLowerCase().includes(search.toLowerCase())) return false
    if (filter === 'all') return true
    if (filter === 'pdf') return doc.file_type.includes('pdf')
    if (filter === 'image') return doc.file_type.includes('image')
    if (filter === 'doc') return doc.file_type.includes('word') || doc.file_type.includes('officedocument') || doc.file_type.includes('msword')
    return true
  })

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
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-b from-brand-black to-brand-black/95' : 'bg-gradient-to-b from-brand-alabaster/50 to-brand-alabaster/20'}`}>
      <Navbar />

      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-sm ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
        {/* Upload Card */}
        <Card hover={true} className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between w-full">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${isDark ? 'bg-brand-orange/20' : 'bg-brand-orange/10'}`}>
                  <Upload size={20} className="text-brand-orange" />
                </div>
                <div>
                  <CardTitle className="text-base">Upload Documents</CardTitle>
                  <CardDescription>PDF, DOCX, images — secure and private.</CardDescription>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant="secondary">Max 10MB</Badge>
                <Button onClick={() => fileInputRef.current?.click()} disabled={uploading} size="sm">
                  <Upload size={14} />
                  <span>{uploading ? 'Uploading...' : 'Select File'}</span>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') fileInputRef.current?.click() }}
              className={`w-full rounded-md border-2 border-dashed p-6 text-center transition focus:outline-none ${
                dragActive
                  ? isDark
                    ? 'border-brand-orange bg-brand-orange/10'
                    : 'border-brand-orange bg-brand-orange/5'
                  : isDark
                    ? 'border-brand-prussian bg-brand-prussian/50'
                    : 'border-brand-alabaster bg-brand-white'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileInput}
                accept={ALLOWED_TYPES.join(',')}
                className="hidden"
              />

              <Upload className={`mx-auto mb-3 ${dragActive ? 'text-brand-orange' : isDark ? 'text-brand-alabaster/40' : 'text-brand-prussian/40'}`} size={44} />
              <div className={`text-lg font-semibold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Drag & drop files here</div>
              <div className={`mt-2 ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>Supported: PDF, DOC, DOCX, JPEG, PNG, GIF</div>
              <div className="mt-4">
                <Button onClick={() => fileInputRef.current?.click()} disabled={uploading} variant="outline">
                  {uploading ? 'Uploading...' : 'Choose a file'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Header & Controls */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className={`text-2xl font-bold ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Your Documents</h3>
            <p className={`text-xs ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>Manage and share your uploaded files securely.</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-transparent border rounded-md px-2 py-1">
              <Search size={14} className={`text-brand-prussian/60`} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search files" className="bg-transparent outline-none text-sm w-52" />
            </div>

            <select value={filter} onChange={(e) => setFilter(e.target.value as any)} className="text-sm rounded-md px-2 py-1 bg-transparent border">
              <option value="all">All</option>
              <option value="pdf">PDF</option>
              <option value="image">Images</option>
              <option value="doc">Word</option>
            </select>
          </div>
        </div>

        {/* Documents List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-orange"></div>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <Card className="text-center py-12">
            <File className={`mx-auto mb-4 ${isDark ? 'text-brand-alabaster/30' : 'text-brand-prussian/30'}`} size={48} />
            <p className={isDark ? 'text-brand-alabaster/70' : 'text-brand-prussian/70'}>No documents found. Try removing filters or upload a new document.</p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredDocuments.map((doc) => (
              <Card key={doc.id} className={`p-4 hover:shadow-md transition ${isDark ? 'border-brand-prussian bg-brand-prussian/40' : 'border-brand-alabaster bg-brand-white'}`}>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-12 flex items-center justify-center rounded-md bg-brand-black/3 dark:bg-brand-white/3 overflow-hidden">
                    {doc.file_type.includes('image') && doc.file_path ? (
                      // Try to show thumbnail if available
                      // file_path expected to be a public url or api route
                      // fallback to generic icon
                      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                      // @ts-ignore
                      <img src={doc.file_path.startsWith('http') ? doc.file_path : `${API}/${doc.file_path}`} alt={doc.filename} className="w-full h-full object-cover" />
                    ) : doc.file_type.includes('pdf') ? (
                      <FileText size={28} className="text-brand-orange" />
                    ) : (
                      <File size={28} className="text-brand-prussian/60" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`font-semibold truncate ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>{doc.filename}</p>
                      <div className="flex items-center gap-2">
                        <Badge size="sm">{doc.file_type.split('/')[1]?.toUpperCase() || 'FILE'}</Badge>
                        <div className="text-xs text-brand-prussian/60">{formatFileSize(doc.file_size)}</div>
                      </div>
                    </div>

                    <div className={`flex items-center gap-4 text-xs mt-2 ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        {formatDate(doc.uploaded_at)}
                      </div>
                      <div className="uppercase tracking-wider text-[10px]">Uploaded by you</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="ghost" onClick={() => downloadDocument(doc)} title="Download">
                      <Download size={18} />
                    </Button>
                    <Button variant="destructive" onClick={() => deleteDocument(doc)} title="Delete">
                      <Trash2 size={18} />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
