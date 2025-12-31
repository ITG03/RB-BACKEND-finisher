import { useState } from 'react';
import { Menu, X, ChevronDown, LogOut, User, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface NavbarProps {
  title?: string;
  showSearch?: boolean;
  onSearch?: (query: string) => void;
}

export function Navbar({ title = 'DocVault', showSearch = true, onSearch }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aboutDropdown, setAboutDropdown] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, signOut } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(searchQuery);
  };

  const navLinkClass = `block px-4 py-2 transition ${
    isDark
      ? 'text-slate-300 hover:bg-slate-700 hover:text-white'
      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
  }`;

  const dropdownClass = `absolute right-0 mt-0 w-48 rounded shadow-lg z-50 ${
    isDark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200'
  }`;

  return (
    <>
      {/* Navbar */}
      <nav
        className={`${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-gray-800 border-gray-900'
        } border-b shadow-lg`}
      >
        <div className="w-full px-4">
          <div className="flex items-center justify-between h-16">
            {/* Brand/Logo */}
            <div className="flex-shrink-0">
              <button
                onClick={() => navigate(user?.is_admin ? '/admin' : '/dashboard')}
                className="text-white font-bold text-xl hover:text-blue-400 transition"
              >
                {title}
              </button>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-1">
              <button
                onClick={() => navigate(user?.is_admin ? '/admin' : '/dashboard')}
                className={navLinkClass}
              >
                Home
              </button>

              {/* About Dropdown */}
              <div className="relative group">
                <button className={`${navLinkClass} flex items-center`}>
                  About Us <ChevronDown size={16} className="ml-1" />
                </button>
                <div
                  className={`${dropdownClass} opacity-0 invisible group-hover:opacity-100 group-hover:visible transition`}
                >
                  <a href="#" className={navLinkClass}>
                    About One
                  </a>
                  <a href="#" className={navLinkClass}>
                    About Two
                  </a>
                  <a href="#" className={navLinkClass}>
                    About Three
                  </a>
                </div>
              </div>

              <button
                onClick={() => navigate(user ? '/learning' : '/login')}
                className={`${navLinkClass} flex items-center`}
              >
                <BookOpen size={16} className="mr-1" /> Learning
              </button>

              {user?.is_admin && (
                <button onClick={() => navigate('/admin')} className={navLinkClass}>
                  Admin
                </button>
              )}

              <button onClick={() => setUserDropdown(!userDropdown)} className={navLinkClass}>
                Services
              </button>
            </div>

            {/* Search Bar */}
            {showSearch && (
              <form onSubmit={handleSearch} className="hidden sm:flex items-center">
                <div
                  className={`flex items-center rounded ${
                    isDark ? 'bg-slate-800' : 'bg-white'
                  }`}
                >
                  <input
                    type="search"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`px-3 py-2 rounded-l focus:outline-none ${
                      isDark ? 'bg-slate-800 text-white' : 'bg-white text-gray-900'
                    }`}
                  />
                  <button
                    type="submit"
                    className={`px-3 py-2 rounded-r transition ${
                      isDark
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    🔍
                  </button>
                </div>
              </form>
            )}

            {/* Right Menu */}
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <div className="relative group">
                  <button className={`${navLinkClass} flex items-center gap-2`}>
                    <User size={16} /> {user.full_name || user.email}
                    <ChevronDown size={16} />
                  </button>
                  <div
                    className={`${dropdownClass} opacity-0 invisible group-hover:opacity-100 group-hover:visible transition`}
                  >
                    <button
                      onClick={() => navigate('/dashboard')}
                      className={navLinkClass}
                    >
                      Profile
                    </button>
                    <button onClick={handleLogout} className={navLinkClass}>
                      <LogOut size={16} className="inline mr-2" /> Logout
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative group">
                  <button className={`${navLinkClass} flex items-center`}>
                    Login / Sign Up <ChevronDown size={16} className="ml-1" />
                  </button>
                  <div
                    className={`${dropdownClass} opacity-0 invisible group-hover:opacity-100 group-hover:visible transition`}
                  >
                    <button
                      onClick={() => navigate('/login')}
                      className={navLinkClass}
                    >
                      Login
                    </button>
                    <button
                      onClick={() => navigate('/signup')}
                      className={navLinkClass}
                    >
                      Sign Up
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-white p-2"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div
              className={`md:hidden pb-4 ${
                isDark ? 'bg-slate-800' : 'bg-gray-700'
              }`}
            >
              <button
                onClick={() => {
                  navigate(user?.is_admin ? '/admin' : '/dashboard');
                  setMobileMenuOpen(false);
                }}
                className={`${navLinkClass} w-full text-left`}
              >
                Home
              </button>

              <button
                onClick={() => setAboutDropdown(!aboutDropdown)}
                className={`${navLinkClass} w-full text-left flex items-center justify-between`}
              >
                About Us
                <ChevronDown size={16} className={aboutDropdown ? 'rotate-180' : ''} />
              </button>
              {aboutDropdown && (
                <div
                  className={`pl-4 ${
                    isDark ? 'bg-slate-700' : 'bg-gray-600'
                  }`}
                >
                  <a href="#" className={navLinkClass}>
                    About One
                  </a>
                  <a href="#" className={navLinkClass}>
                    About Two
                  </a>
                  <a href="#" className={navLinkClass}>
                    About Three
                  </a>
                </div>
              )}

              <button
                onClick={() => {
                  navigate(user ? '/learning' : '/login');
                  setMobileMenuOpen(false);
                }}
                className={`${navLinkClass} w-full text-left flex items-center`}
              >
                <BookOpen size={16} className="mr-2" /> Learning
              </button>

              {user?.is_admin && (
                <button
                  onClick={() => {
                    navigate('/admin');
                    setMobileMenuOpen(false);
                  }}
                  className={`${navLinkClass} w-full text-left`}
                >
                  Admin
                </button>
              )}

              <button
                onClick={() => setUserDropdown(!userDropdown)}
                className={`${navLinkClass} w-full text-left flex items-center justify-between`}
              >
                Services
                <ChevronDown size={16} className={userDropdown ? 'rotate-180' : ''} />
              </button>

              {showSearch && (
                <form onSubmit={handleSearch} className="px-4 py-2">
                  <div
                    className={`flex items-center rounded ${
                      isDark ? 'bg-slate-700' : 'bg-gray-600'
                    }`}
                  >
                    <input
                      type="search"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`flex-1 px-3 py-2 rounded-l focus:outline-none ${
                        isDark ? 'bg-slate-700 text-white' : 'bg-gray-600 text-white'
                      }`}
                    />
                    <button
                      type="submit"
                      className="px-3 py-2 rounded-r bg-blue-600 text-white"
                    >
                      🔍
                    </button>
                  </div>
                </form>
              )}

              {user ? (
                <div className="border-t border-gray-600 mt-2 pt-2">
                  <button
                    onClick={() => {
                      navigate('/dashboard');
                      setMobileMenuOpen(false);
                    }}
                    className={`${navLinkClass} w-full text-left flex items-center`}
                  >
                    <User size={16} className="mr-2" /> Profile
                  </button>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className={`${navLinkClass} w-full text-left flex items-center`}
                  >
                    <LogOut size={16} className="mr-2" /> Logout
                  </button>
                </div>
              ) : (
                <div className="border-t border-gray-600 mt-2 pt-2">
                  <button
                    onClick={() => {
                      navigate('/login');
                      setMobileMenuOpen(false);
                    }}
                    className={`${navLinkClass} w-full text-left`}
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      navigate('/signup');
                      setMobileMenuOpen(false);
                    }}
                    className={`${navLinkClass} w-full text-left`}
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
