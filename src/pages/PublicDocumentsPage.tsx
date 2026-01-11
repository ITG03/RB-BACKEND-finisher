import { useState, useEffect } from 'react'
import { Download, FileText, File, Calendar, Search } from 'lucide-react'
import { useToast } from '../components/Toast'
import { useTheme } from '../contexts/ThemeContext'
import { useAuth } from '../contexts/AuthContext'
import Button from '../components/ui/button'
import Card from '../components/ui/card'
import Badge from '../components/ui/badge'
import Navbar from '../components/Navbar'

interface Document {
  id: string
  filename: string
  file_size: number
  file_type: string
  uploaded_at: string
  created_at: string
  user_name?: string
  user_email?: string
}

export default function PublicDocumentsPage() {
  const { isDark } = useTheme()
  const { token } = useAuth()
  const { addToast } = useToast()
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'pdf' | 'image' | 'doc'>('all')
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001'

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API}/api/public/documents`)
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

  const downloadDocument = async (doc: Document) => {
    try {
      const headers: Record<string, string> = {}
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
      const res = await fetch(`${API}/api/public/documents/${doc.id}/download`, {
        headers,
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

  const filteredDocuments = documents.filter((doc) => {
    if (search && !doc.filename.toLowerCase().includes(search.toLowerCase())) return false
    if (filter === 'all') return true
    if (filter === 'pdf') return doc.file_type.includes('pdf')
    if (filter === 'image') return doc.file_type.includes('image')
    if (filter === 'doc') return doc.file_type.includes('word') || doc.file_type.includes('officedocument') || doc.file_type.includes('msword')
    return true
  })

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-b from-brand-black to-brand-black/95' : 'bg-gradient-to-b from-brand-alabaster/50 to-brand-alabaster/20'}`}>
      <Navbar />

      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-sm ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>
        {/* Header & Controls */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-brand-white' : 'text-brand-prussian'}`}>Library Documents</h1>
            <p className={`text-sm ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`}>Browse and download documents shared by the library.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 relative max-w-md">
            <Search size={14} className={`absolute left-3 top-3 ${isDark ? 'text-brand-alabaster/60' : 'text-brand-prussian/60'}`} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              className={`w-full pl-10 pr-4 py-2 rounded-md border text-sm ${
                isDark
                  ? 'bg-brand-prussian/40 border-brand-prussian text-brand-white placeholder-brand-alabaster/40'
                  : 'bg-white border-brand-alabaster text-brand-prussian placeholder-brand-prussian/40'
              } focus:outline-none focus:ring-2 focus:ring-brand-orange`}
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className={`text-sm rounded-md px-3 py-2 border ${
              isDark
                ? 'bg-brand-prussian/40 border-brand-prussian text-brand-white'
                : 'bg-white border-brand-alabaster text-brand-prussian'
            } focus:outline-none focus:ring-2 focus:ring-brand-orange`}
          >
            <option value="all">All Files</option>
            <option value="pdf">PDF</option>
            <option value="image">Images</option>
            <option value="doc">Word</option>
          </select>
        </div>

        {/* Documents List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-orange"></div>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <Card className="text-center py-12">
            <File className={`mx-auto mb-4 ${isDark ? 'text-brand-alabaster/30' : 'text-brand-prussian/30'}`} size={48} />
            <p className={isDark ? 'text-brand-alabaster/70' : 'text-brand-prussian/70'}>No documents found. Try removing filters.</p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredDocuments.map((doc) => (
              <Card key={doc.id} className={`p-4 hover:shadow-md transition ${isDark ? 'border-brand-prussian bg-brand-prussian/40' : 'border-brand-alabaster bg-brand-white'}`}>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-12 flex items-center justify-center rounded-md bg-brand-black/3 dark:bg-brand-white/3 overflow-hidden">
                    {doc.file_type.includes('pdf') ? (
                      <FileText size={28} className="text-brand-orange" />
                    ) : doc.file_type.includes('image') ? (
                      <File size={28} className="text-blue-500" />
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
                      {doc.user_name && (
                        <div className={`${isDark ? 'text-brand-alabaster/50' : 'text-brand-prussian/50'}`}>
                          Uploaded by {doc.user_name}
                        </div>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    onClick={() => downloadDocument(doc)}
                    title="Download"
                    className="flex-shrink-0"
                  >
                    <Download size={18} />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
