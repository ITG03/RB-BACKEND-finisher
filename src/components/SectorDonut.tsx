import Card, { CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import Badge from './ui/badge';
import { PieChart } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export default function SectorDonut() {
  const { isDark } = useTheme();

  const sectors = [
    { name: 'Mining (Copper)', value: 70, color: '#fca311', bgColor: 'bg-brand-orange/10', borderColor: 'border-brand-orange/30' },
    { name: 'Agriculture', value: 18, color: '#14213d', bgColor: 'bg-brand-prussian/10', borderColor: 'border-brand-prussian/30' },
    { name: 'Services & Other', value: 12, color: isDark ? '#334155' : '#9ca3af', bgColor: 'bg-brand-black/5 dark:bg-brand-white/5', borderColor: 'border-brand-black/10 dark:border-brand-white/10' }
  ];

  return (
    <Card hover={true}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <PieChart size={16} className="text-brand-orange" />
          <div>
            <CardTitle className="text-sm">GDP Distribution</CardTitle>
            <CardDescription>By primary sector • {new Date().getFullYear()}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center mb-6">
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90 drop-shadow-lg">
              {/* Mining - 70% */}
              <circle 
                cx="18" 
                cy="18" 
                r="15.915" 
                fill="none" 
                stroke="#fca311" 
                strokeWidth="3.5" 
                strokeDasharray="70 30" 
                strokeLinecap="round"
                filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
              />
              
              {/* Agriculture - 18% */}
              <circle 
                cx="18" 
                cy="18" 
                r="15.915" 
                fill="none" 
                stroke="#14213d" 
                strokeWidth="3.5" 
                strokeDasharray="18 82" 
                strokeDashoffset="-70"
                strokeLinecap="round"
                filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
              />
              
              {/* Services - 12% */}
              <circle 
                cx="18" 
                cy="18" 
                r="15.915" 
                fill="none" 
                stroke={isDark ? '#64748b' : '#d1d5db'} 
                strokeWidth="3.5" 
                strokeDasharray="12 88" 
                strokeDashoffset="-88"
                strokeLinecap="round"
                filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
              />
            </svg>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-brand-black/2 to-brand-black/0 dark:from-brand-white/2 dark:to-brand-white/0 rounded-full">
              <span className={`text-3xl font-black tracking-tighter ${isDark ? 'text-brand-white' : 'text-brand-black'}`}>70%</span>
              <span className="text-[9px] font-bold text-brand-orange uppercase tracking-widest">Mining</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-brand-black/5 dark:border-brand-white/10 pt-4">
          {sectors.map((s) => (
            <div 
              key={s.name} 
              className={`p-3 rounded-lg border transition-all duration-200 ${s.bgColor} ${s.borderColor} hover:border-brand-orange/50`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div 
                    className="w-2 h-2 rounded-full shadow-md flex-shrink-0" 
                    style={{ backgroundColor: s.color }}
                  />
                  <div className="flex-1">
                    <div className="text-xs font-bold text-brand-black/80 dark:text-brand-white/80">
                      {s.name}
                    </div>
                    <div className="text-[9px] text-brand-black/50 dark:text-brand-white/50">
                      Contribution to GDP
                    </div>
                  </div>
                </div>
                <Badge variant="secondary" size="sm" className="text-[10px] font-bold">
                  {s.value}%
                </Badge>
              </div>

              {/* Progress bar */}
              <div className="mt-2 h-1.5 bg-brand-black/3 dark:bg-brand-white/3 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-300"
                  style={{ 
                    width: `${s.value}%`, 
                    backgroundColor: s.color,
                    opacity: 0.8
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 p-2 bg-brand-orange/5 dark:bg-brand-orange/10 rounded-lg border border-brand-orange/20">
          <p className="text-[9px] text-brand-black/60 dark:text-brand-white/60 leading-relaxed">
            <span className="font-semibold text-brand-orange">Note:</span> Mining sector dominance reflects Zambia's copper exports. Agriculture remains vital for food security.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
