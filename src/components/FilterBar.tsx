import { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { ChevronDown, Calendar, Database, Share2, MoreHorizontal, Check } from 'lucide-react';

interface FilterOption {
  id: string;
  label: string;
  options: string[];
}

const FILTER_CONFIG: FilterOption[] = [
  { id: 'sector', label: 'Sector', options: ['Mining', 'Agriculture', 'Energy', 'Finance', 'Tourism', 'Manufacturing'] },
  { id: 'indicator', label: 'Indicator', options: ['GDP', 'Inflation', 'Exchange Rate', 'Interest Rate', 'Trade Balance'] },
  { id: 'region', label: 'Region', options: ['National', 'Lusaka', 'Copperbelt', 'Southern', 'North-Western', 'Eastern'] },
  { id: 'source', label: 'Source', options: ['Bank of Zambia', 'World Bank', 'IMF', 'ZamStats', 'Bloomberg'] },
];

export default function FilterBar() {
  const { isDark } = useTheme();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [selections, setSelections] = useState<Record<string, string>>({
    sector: 'All',
    indicator: 'All',
    region: 'National',
    source: 'All Sources',
  });
  const getCurrentDateStr = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    return `${months[now.getMonth()]} ${now.getFullYear()}`;
  };

  const getDateOptions = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const result = [];
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      result.push(`${months[d.getMonth()]} ${d.getFullYear()}`);
    }
    return result;
  };

  const [date, setDate] = useState(getCurrentDateStr());
  const [link, setLink] = useState('Zambia Link');

  const handleSelect = (filterId: string, value: string) => {
    setSelections(prev => ({ ...prev, [filterId]: value }));
    setActiveDropdown(null);
  };

  const clearAll = () => {
    setSelections({
      sector: 'All',
      indicator: 'All',
      region: 'National',
      source: 'All Sources',
    });
  };

  return (
    <div className="px-4 mb-6 relative">
      <div className={`flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-4 rounded-2xl border ${
        isDark 
          ? 'bg-brand-prussian/20 border-brand-prussian/50' 
          : 'bg-white border-brand-alabaster shadow-sm'
      }`}>
        {/* Active Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_CONFIG.map((filter) => (
            <div key={filter.id} className="relative">
              <div 
                onClick={() => setActiveDropdown(activeDropdown === filter.id ? null : filter.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-all hover:border-brand-orange/50 ${
                  isDark 
                    ? 'bg-brand-black/20 border-brand-prussian text-brand-white' 
                    : 'bg-brand-alabaster/10 border-brand-alabaster text-brand-black'
                } ${activeDropdown === filter.id ? 'ring-2 ring-brand-orange/30 border-brand-orange' : ''}`}
              >
                <div className="flex flex-col items-start">
                  <span className="text-[8px] font-bold uppercase tracking-wider opacity-40">{filter.label}</span>
                  <span className="text-[10px] font-bold truncate max-w-[80px]">
                    {selections[filter.id]}
                  </span>
                </div>
                <ChevronDown size={12} className={`text-brand-orange transition-transform ${activeDropdown === filter.id ? 'rotate-180' : ''}`} />
              </div>

              {activeDropdown === filter.id && (
                <div className={`absolute top-full left-0 mt-2 w-48 rounded-xl border shadow-2xl z-[100] p-1 animate-in fade-in slide-in-from-top-2 ${
                  isDark ? 'bg-brand-prussian border-brand-black text-brand-white' : 'bg-white border-brand-alabaster text-brand-black'
                }`}>
                  <div 
                    onClick={() => handleSelect(filter.id, 'All')}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs cursor-pointer hover:bg-brand-orange/10 hover:text-brand-orange ${selections[filter.id] === 'All' ? 'bg-brand-orange/5 text-brand-orange' : ''}`}
                  >
                    <span>All {filter.label}s</span>
                    {selections[filter.id] === 'All' && <Check size={12} />}
                  </div>
                  {filter.options.map(opt => (
                    <div 
                      key={opt}
                      onClick={() => handleSelect(filter.id, opt)}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs cursor-pointer hover:bg-brand-orange/10 hover:text-brand-orange ${selections[filter.id] === opt ? 'bg-brand-orange/5 text-brand-orange' : ''}`}
                    >
                      <span>{opt}</span>
                      {selections[filter.id] === opt && <Check size={12} />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          
          <div className={`h-6 w-[1px] mx-2 ${isDark ? 'bg-brand-prussian' : 'bg-brand-alabaster'}`} />
          
          <button 
            onClick={clearAll}
            className="text-[10px] font-bold text-brand-orange uppercase hover:underline active:scale-95 transition-transform"
          >
            Clear All
          </button>
        </div>

        {/* Dashboard Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Date Selector */}
          <div className="relative">
            <div 
              onClick={() => setActiveDropdown(activeDropdown === 'date' ? null : 'date')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer ${
                isDark ? 'bg-brand-black/40 border-brand-prussian' : 'bg-brand-alabaster/10 border-brand-alabaster'
              } ${activeDropdown === 'date' ? 'border-brand-orange' : ''}`}
            >
              <Calendar size={14} className="text-brand-orange" />
              <span className="text-[11px] font-bold">{date}</span>
              <ChevronDown size={10} className="opacity-40" />
            </div>
            {activeDropdown === 'date' && (
              <div className={`absolute top-full right-0 mt-2 w-40 rounded-xl border shadow-2xl z-[100] p-1 ${
                isDark ? 'bg-brand-prussian border-brand-black' : 'bg-white border-brand-alabaster'
              }`}>
                {getDateOptions().map(m => (
                  <div 
                    key={m}
                    onClick={() => { setDate(m); setActiveDropdown(null); }}
                    className={`px-3 py-2 rounded-lg text-xs cursor-pointer hover:bg-brand-orange/10 ${date === m ? 'text-brand-orange' : ''}`}
                  >
                    {m}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Source/Link Selector */}
          <div className="relative">
            <div 
              onClick={() => setActiveDropdown(activeDropdown === 'link' ? null : 'link')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer ${
                isDark ? 'bg-brand-black/40 border-brand-prussian' : 'bg-brand-alabaster/10 border-brand-alabaster'
              } ${activeDropdown === 'link' ? 'border-brand-orange' : ''}`}
            >
              <Database size={14} className="text-brand-orange" />
              <span className="text-[11px] font-bold">{link}</span>
              <ChevronDown size={10} className="opacity-40" />
            </div>
            {activeDropdown === 'link' && (
              <div className={`absolute top-full right-0 mt-2 w-48 rounded-xl border shadow-2xl z-[100] p-1 ${
                isDark ? 'bg-brand-prussian border-brand-black' : 'bg-white border-brand-alabaster'
              }`}>
                {['Zambia Link', 'Global Connect', 'SADC Gateway', 'COMESA Hub'].map(l => (
                  <div 
                    key={l}
                    onClick={() => { setLink(l); setActiveDropdown(null); }}
                    className={`px-3 py-2 rounded-lg text-xs cursor-pointer hover:bg-brand-orange/10 ${link === l ? 'text-brand-orange' : ''}`}
                  >
                    {l}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 ml-2">
            <button className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-brand-prussian text-brand-white' : 'hover:bg-brand-alabaster text-brand-black'}`}>
              <Share2 size={18} />
            </button>
            <button className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-brand-prussian text-brand-white' : 'hover:bg-brand-alabaster text-brand-black'}`}>
              <MoreHorizontal size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
