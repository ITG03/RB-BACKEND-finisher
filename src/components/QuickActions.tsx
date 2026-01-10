import React from 'react';
import { GraduationCap, TrendingUp, Search, PlusCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from './ui/card';
import { useTheme } from '../contexts/ThemeContext';

export default function QuickActions() {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const actions = [
    {
      title: 'Upload Document',
      icon: <PlusCircle size={20} />,
      path: '/documents',
      color: 'bg-blue-500',
      description: 'Add new intelligence reports'
    },
    {
      title: 'Market Reports',
      icon: <TrendingUp size={20} />,
      path: '/dashboard',
      color: 'bg-emerald-500',
      description: 'View latest trends'
    },
    {
      title: 'Learning Modules',
      icon: <GraduationCap size={20} />,
      path: '/learning',
      color: 'bg-brand-orange',
      description: 'Skill development'
    },
    {
      title: 'Intelligence Search',
      icon: <Search size={20} />,
      path: '/documents',
      color: 'bg-purple-500',
      description: 'Search document vault'
    }
  ];

  return (
    <Card className="h-full p-3">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-0.5">Navigation</h2>
          <p className="text-sm font-black tracking-tight">Quick Actions</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-2.5">
        {actions.map((action, i) => (
          <button
            key={i}
            onClick={() => navigate(action.path)}
            className={`group flex items-center gap-3 p-3 rounded-xl transition-all border ${
              isDark 
                ? 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-brand-orange/30' 
                : 'bg-gray-50 border-gray-100 hover:bg-white hover:border-brand-orange/30 hover:shadow-xl hover:shadow-black/5'
            }`}
          >
            <div className={`p-2 rounded-lg text-white ${action.color} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
              {React.cloneElement(action.icon as React.ReactElement, { size: 16 })}
            </div>
            <div className="flex-1 text-left">
              <div className={`text-[11px] font-black tracking-tight ${isDark ? 'text-brand-white' : 'text-brand-black'}`}>
                {action.title}
              </div>
              <div className={`text-[9px] font-bold mt-0.5 opacity-40 group-hover:opacity-60 transition-opacity`}>
                {action.description}
              </div>
            </div>
            <ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-brand-orange" />
          </button>
        ))}
      </div>
    </Card>
  );
}
