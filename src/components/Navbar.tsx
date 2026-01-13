import { useState } from 'react';
import { Menu, X, FileText, Moon, Sun, Users, History, GraduationCap, Search, Activity, ChevronDown, DollarSign } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import Button from './ui/button'
import Dropdown from './ui/dropdown'

interface NavbarProps {
  title?: string
  showSearch?: boolean
  onSearch?: (query: string) => void
}

function Navbar({ title = 'RB COMMONWEALTH', showSearch = true, onSearch }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { user, signOut } = useAuth()
  const { isDark, toggleDarkMode } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (onSearch) onSearch(query)
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <header className={`${isDark ? 'bg-gradient-to-b from-brand-black/95 to-brand-black/80 border-brand-prussian/30' : 'bg-gradient-to-b from-brand-white/95 to-brand-white/80 border-brand-alabaster/40'} border-b sticky top-0 z-50 backdrop-blur-md transition-all duration-300`}>
      <div className="max-w-[1600px] mx-auto px-6 py-3.5 flex items-center justify-between">
        {/* Logo Section */}
        <div className="flex items-center gap-8">
          <button 
            onClick={() => navigate(user?.is_admin ? '/admin' : '/dashboard')} 
            className="flex items-center gap-3 group transition-all active:scale-95 hover:scale-102"
          >
            <div className={`p-2.5 rounded-xl shadow-md transition-all duration-200 ${isDark ? 'bg-gradient-to-br from-brand-orange to-brand-orange/80 text-brand-black hover:shadow-lg hover:shadow-brand-orange/30' : 'bg-gradient-to-br from-brand-prussian to-brand-prussian/90 text-brand-white hover:shadow-lg hover:shadow-brand-prussian/20'}`}>
              <FileText size={20} strokeWidth={2.5} />
            </div>
            <div className="hidden sm:flex flex-col items-start leading-tight">
              <span className={`text-sm font-bold tracking-tight ${isDark ? 'text-brand-white' : 'text-brand-black'}`}>
                {title}
              </span>
              <span className="text-[10px] font-semibold text-brand-orange uppercase tracking-widest opacity-75">
                Intelligence
              </span>
            </div>
          </button>

          {/* Main Navigation */}
          <nav className="hidden lg:flex items-center">
            <div className="flex items-center gap-1">
              {[
                { label: 'Home', path: user?.is_admin ? '/admin' : '/dashboard' },
                { label: 'Intelligence', path: '/dashboard', hide: !user?.is_admin },
                { label: 'Documents', path: '/documents', hide: user?.is_admin },
                { label: 'Finances', path: '/finances', hide: user?.is_admin },
                { label: 'Learning', path: '/learning' },
                { label: 'Library', path: '/library', hide: user }
              ].map((link) => !link.hide && (
                <button
                  key={link.path}
                  onClick={() => navigate(link.path)}
                  className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all duration-200 relative group ${
                    isActive(link.path)
                      ? isDark
                        ? 'text-brand-orange bg-brand-orange/10'
                        : 'text-brand-orange bg-brand-orange/5'
                      : isDark
                        ? 'text-brand-white hover:bg-brand-white/5'
                        : 'text-brand-black hover:bg-brand-black/3'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive(link.path) && (
                    <div className={`absolute bottom-0 left-3.5 right-3.5 h-0.5 rounded-full ${isDark ? 'bg-brand-orange' : 'bg-brand-orange'} transition-all duration-200`} />
                  )}
                  {!isActive(link.path) && (
                    <div className={`absolute bottom-0 left-3.5 right-3.5 h-0.5 rounded-full ${isDark ? 'bg-brand-white/0 group-hover:bg-brand-white/20' : 'bg-brand-black/0 group-hover:bg-brand-black/10'} transition-all duration-200`} />
                  )}
                </button>
              ))}
            </div>

            {/* Admin Menu */}
            {user?.is_admin && (
              <>
                <div className={`h-5 w-px mx-3 ${isDark ? 'bg-brand-white/10' : 'bg-brand-black/10'}`} />
                <div className="flex items-center gap-1 pl-1">
                  {[
                    { label: 'Users', path: '/admin/users', icon: <Users size={14} /> },
                    { label: 'Logs', path: '/admin/audit-logs', icon: <History size={14} /> },
                    { label: 'LMS', path: '/admin/learning', icon: <GraduationCap size={14} /> },
                    { label: 'Finances', path: '/admin/finances', icon: <DollarSign size={14} /> },
                    { label: 'Products', path: '/admin/financial-products', icon: <DollarSign size={14} /> }
                  ].map((link) => (
                    <button
                      key={link.path}
                      onClick={() => navigate(link.path)}
                      className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-lg flex items-center gap-1.5 transition-all duration-200 relative group ${
                        isActive(link.path)
                          ? isDark
                            ? 'text-brand-orange bg-brand-orange/10'
                            : 'text-brand-orange bg-brand-orange/5'
                          : isDark
                            ? 'text-brand-white/60 hover:text-brand-white/80 hover:bg-brand-white/5'
                            : 'text-brand-black/50 hover:text-brand-black/70 hover:bg-brand-black/3'
                      }`}
                    >
                      <span className="transition-colors">{link.icon}</span>
                      <span>{link.label}</span>
                      {isActive(link.path) && (
                        <div className={`absolute bottom-0 left-3 right-3 h-0.5 rounded-full ${isDark ? 'bg-brand-orange' : 'bg-brand-orange'} transition-all duration-200`} />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </nav>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Search Bar */}
          {showSearch && (
            <form onSubmit={submit} className="hidden xl:flex items-center relative group">
              <div className={`absolute left-3.5 text-brand-orange transition-colors ${isDark ? 'group-focus-within:text-brand-orange' : 'group-focus-within:text-brand-orange'}`}>
                <Search size={15} strokeWidth={2} />
              </div>
              <input 
                type="text"
                placeholder="   Deep search..." 
                className={`w-[200px] pl-9.5 pr-4 py-1.5 text-xs font-medium rounded-lg outline-none border transition-all duration-200 ${
                  isDark 
                    ? 'bg-brand-white/5 border-brand-white/10 hover:border-brand-white/20 focus:bg-brand-white/10 focus:border-brand-orange/50 text-brand-white placeholder:text-brand-white/40' 
                    : 'bg-brand-black/3 border-brand-black/10 hover:border-brand-black/20 focus:bg-brand-black/5 focus:border-brand-orange/50 text-brand-black placeholder:text-brand-black/40'
                }`}
                value={query} 
                onChange={(e) => setQuery(e.target.value)} 
              />
            </form>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            className={`p-2 rounded-lg transition-all duration-200 ${
              isDark 
                ? 'text-brand-white/60 hover:text-brand-orange hover:bg-brand-white/5' 
                : 'text-brand-black/60 hover:text-brand-orange hover:bg-brand-black/5'
            }`}
            title="Toggle dark mode"
          >
            {isDark ? <Sun size={18} strokeWidth={2} /> : <Moon size={18} strokeWidth={2} />}
          </button>

          {/* Divider */}
          <div className={`h-5 w-px ${isDark ? 'bg-brand-white/10' : 'bg-brand-black/10'}`} />

          {/* User Menu */}
          {user ? (
            <Dropdown label={
              <div className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all duration-200 ${isDark ? 'hover:bg-brand-white/5' : 'hover:bg-brand-black/3'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-semibold ${isDark ? 'bg-brand-orange/20 text-brand-orange' : 'bg-brand-prussian/20 text-brand-prussian'}`}>
                  {(user.full_name || user.email)?.[0]?.toUpperCase()}
                </div>
                <span className={`text-xs font-medium max-w-[100px] truncate hidden sm:block ${isDark ? 'text-brand-white/80' : 'text-brand-black/80'}`}>
                  {user.full_name || user.email}
                </span>
                <ChevronDown size={14} className={`opacity-50 transition-transform ${isDark ? 'text-brand-white' : 'text-brand-black'}`} />
              </div>
            }>
              <button 
                className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors ${isDark ? 'text-brand-white/80 hover:text-brand-white hover:bg-brand-white/5' : 'text-brand-black/80 hover:text-brand-black hover:bg-brand-black/3'}`} 
                onClick={() => navigate('/account')}
              >
                Account Settings
              </button>
              {user.is_admin && (
                <button 
                  className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors ${isDark ? 'text-brand-white/80 hover:text-brand-white hover:bg-brand-white/5' : 'text-brand-black/80 hover:text-brand-black hover:bg-brand-black/3'}`} 
                  onClick={() => navigate('/admin')}
                >
                  Admin Dashboard
                </button>
              )}
              <div className={`my-1 border-t ${isDark ? 'border-brand-white/10' : 'border-brand-black/10'}`} />
              <button 
                className={`w-full text-left px-4 py-2 text-xs font-medium transition-colors text-brand-orange hover:bg-brand-orange/10`} 
                onClick={handleLogout}
              >
                Logout
              </button>
            </Dropdown>
          ) : (
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                className={`text-xs font-semibold transition-all ${isDark ? 'text-brand-white/70 hover:text-brand-white hover:bg-brand-white/5' : 'text-brand-black/70 hover:text-brand-black hover:bg-brand-black/5'}`}
                onClick={() => navigate('/login')}
              >
                Login
              </Button>
              <Button 
                className={`text-xs font-semibold transition-all ${isDark ? 'bg-brand-orange hover:bg-brand-orange/90 text-brand-black' : 'bg-brand-prussian hover:bg-brand-prussian/90 text-brand-white'}`}
                onClick={() => navigate('/signup')}
              >
                Sign Up
              </Button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button 
            className={`lg:hidden p-2 rounded-lg transition-all ${
              isDark 
                ? 'text-brand-white/60 hover:text-brand-white hover:bg-brand-white/5' 
                : 'text-brand-black/60 hover:text-brand-black hover:bg-brand-black/5'
            }`} 
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className={`lg:hidden border-t transition-all duration-200 ${isDark ? 'bg-brand-black/50 border-brand-white/10' : 'bg-brand-white/50 border-brand-black/10'} backdrop-blur-sm`}>
          <div className={`max-w-[1600px] mx-auto px-6 py-4 flex flex-col gap-1 ${isDark ? 'bg-brand-black/90' : 'bg-brand-white/90'}`}>
            {[
              { label: 'Home', path: user?.is_admin ? '/admin' : '/dashboard', icon: null },
              { label: 'Intelligence', path: '/dashboard', icon: <Activity size={16} />, hide: !user?.is_admin },
              { label: 'Documents', path: '/documents', icon: <FileText size={16} />, hide: user?.is_admin },
              { label: 'Finances', path: '/finances', icon: <DollarSign size={16} />, hide: user?.is_admin },
              { label: 'Learning', path: '/learning', icon: <GraduationCap size={16} /> },
              { label: 'Library', path: '/library', icon: <FileText size={16} />, hide: user }
            ].map((link) => !link.hide && (
              <button
                key={link.path}
                onClick={() => { navigate(link.path); setOpen(false) }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider flex items-center gap-3 transition-all duration-200 ${
                  isActive(link.path)
                    ? isDark
                      ? 'text-brand-orange bg-brand-orange/10'
                      : 'text-brand-orange bg-brand-orange/5'
                    : isDark
                      ? 'text-brand-white hover:bg-brand-white/5'
                      : 'text-brand-black hover:bg-brand-black/3'
                }`}
              >
                {link.icon}
                {link.label}
              </button>
            ))}

            {user?.is_admin && (
              <>
                <div className={`h-px my-2 mx-0 ${isDark ? 'bg-brand-white/10' : 'bg-brand-black/10'}`} />
                {[
                  { label: 'Users', path: '/admin/users', icon: <Users size={16} /> },
                  { label: 'Audit Logs', path: '/admin/audit-logs', icon: <History size={16} /> },
                  { label: 'LMS', path: '/admin/learning', icon: <GraduationCap size={16} /> }
                ].map((link) => (
                  <button
                    key={link.path}
                    onClick={() => { navigate(link.path); setOpen(false) }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider flex items-center gap-3 transition-all duration-200 ${
                      isActive(link.path)
                        ? isDark
                          ? 'text-brand-orange bg-brand-orange/10'
                          : 'text-brand-orange bg-brand-orange/5'
                        : isDark
                          ? 'text-brand-white/70 hover:text-brand-white hover:bg-brand-white/5'
                          : 'text-brand-black/60 hover:text-brand-black hover:bg-brand-black/3'
                    }`}
                  >
                    {link.icon}
                    {link.label}
                  </button>
                ))}
              </>
            )}

            <div className={`h-px my-2 mx-0 ${isDark ? 'bg-brand-white/10' : 'bg-brand-black/10'}`} />
            
            {user ? (
              <>
                <button 
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-3 transition-all ${isDark ? 'text-brand-white/70 hover:text-brand-white hover:bg-brand-white/5' : 'text-brand-black/60 hover:text-brand-black hover:bg-brand-black/3'}`}
                  onClick={() => { navigate('/account'); setOpen(false) }}
                >
                  Account Settings
                </button>
                <button 
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold text-brand-orange hover:bg-brand-orange/10 transition-all`}
                  onClick={() => { handleLogout(); setOpen(false) }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button 
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${isDark ? 'text-brand-white/70 hover:text-brand-white hover:bg-brand-white/5' : 'text-brand-black/60 hover:text-brand-black hover:bg-brand-black/3'}`}
                  onClick={() => { navigate('/login'); setOpen(false) }}
                >
                  Login
                </button>
                <button 
                  className={`w-full px-3 py-2.5 rounded-lg text-xs font-semibold text-center transition-all ${isDark ? 'bg-brand-orange hover:bg-brand-orange/90 text-brand-black' : 'bg-brand-prussian hover:bg-brand-prussian/90 text-brand-white'}`}
                  onClick={() => { navigate('/signup'); setOpen(false) }}
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
