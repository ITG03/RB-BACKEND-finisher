import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, FileText, BookOpen, Moon, Sun } from 'lucide-react';
import MarketOverview from '../components/MarketOverview'
import NewsFeed from '../components/NewsFeed'
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { isDark, toggleDarkMode } = useTheme();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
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

        {/* Quick link to Documents page */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/documents')}
            className={`px-6 py-3 rounded-lg font-semibold transition ${isDark ? 'bg-sky-600 hover:bg-sky-700 text-white' : 'bg-sky-600 hover:bg-sky-700 text-white'}`}
          >
            Manage Documents
          </button>
        </div>
      </main>
    </div>
  );
}
