import { useState } from 'react';
import { Menu, X, FileText } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import { useState } from 'react'
import Button from './ui/button'
import Input from './ui/input'
import Dropdown from './ui/dropdown'

interface NavbarProps {
  title?: string
  showSearch?: boolean
  onSearch?: (query: string) => void
}

export function Navbar({ title = 'LAVASIOTH', showSearch = true, onSearch }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { user, signOut } = useAuth()
  const { isDark } = useTheme()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (onSearch) onSearch(query)
  }

  return (
    <header className={isDark ? 'bg-slate-900 border-b border-slate-800' : 'bg-white border-b'}>
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(user?.is_admin ? '/admin' : '/dashboard')} className="text-2xl font-semibold">
            {title}
          </button>

          <nav className="hidden md:flex items-center gap-2">
            <Button variant="ghost" onClick={() => navigate(user?.is_admin ? '/admin' : '/dashboard')}>Home</Button>
            <Button variant="ghost" onClick={() => navigate('/documents')}>
              <FileText size={16} className="mr-1" />
              Documents
            </Button>
            <Dropdown label={<span>About</span>}>
              <a className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50" href="#">About One</a>
              <a className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50" href="#">About Two</a>
            </Dropdown>
            <Button variant="ghost" onClick={() => navigate('/learning')}>Learning</Button>
            {user?.is_admin && <Button variant="ghost" onClick={() => navigate('/admin')}>Admin</Button>}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {showSearch && (
            <form onSubmit={submit} className="hidden sm:flex items-center">
              <Input placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} />
              <Button type="submit">Search</Button>
            </form>
          )}

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-700">{user.full_name || user.email}</span>
                <Dropdown label={<span>Account</span>}>
                  <button className="w-full text-left px-4 py-2 text-sm" onClick={() => navigate('/dashboard')}>Profile</button>
                  <button className="w-full text-left px-4 py-2 text-sm" onClick={handleLogout}>Logout</button>
                </Dropdown>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="link" onClick={() => navigate('/login')}>Login</Button>
                <Button onClick={() => navigate('/signup')}>Sign Up</Button>
              </div>
            )}
          </div>

          <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden px-4 pb-4 border-t">
          <div className="flex flex-col gap-2">
            <Button variant="ghost" onClick={() => { navigate('/'); setOpen(false) }}>Home</Button>
            <Button variant="ghost" onClick={() => { navigate('/documents'); setOpen(false) }}>
              <FileText size={16} className="mr-1" />
              Documents
            </Button>
            <Button variant="ghost" onClick={() => { navigate('/learning'); setOpen(false) }}>Learning</Button>
            {user ? (
              <>
                <Button variant="ghost" onClick={() => { navigate('/dashboard'); setOpen(false) }}>Profile</Button>
                <Button variant="ghost" onClick={() => { handleLogout(); setOpen(false) }}>Logout</Button>
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={() => { navigate('/login'); setOpen(false) }}>Login</Button>
                <Button onClick={() => { navigate('/signup'); setOpen(false) }}>Sign Up</Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
