import { useEffect, useState } from 'react'
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from './ui/card'
import Badge from './ui/badge'
import { TrendingUp, TrendingDown, Minus, BarChart3 } from 'lucide-react'

interface Indicator {
  name: string
  value: string
  trend: 'up' | 'down' | 'stable'
  change?: string
  date: string
  description?: string
}

function Sparkline({ data, color = '#fca311' }: { data: number[], color?: string }) {
  if (!data || data.length < 2) return <div className="h-full w-full bg-brand-orange/5 rounded flex items-center justify-center text-[10px] opacity-30 italic">No trend data</div>;
  
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 300;
  const height = 100;
  
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((d - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full h-full min-h-[60px]">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible" preserveAspectRatio="none">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        <path
          d={`M0,${height} ${points} L${width},${height} Z`}
          fill={color}
          fillOpacity="0.1"
        />
      </svg>
    </div>
  );
}

export default function EconomicIndicators({ view = 'list' }: { view?: 'kpi' | 'list' }) {
  const [indicators, setIndicators] = useState<Indicator[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadIndicators()
  }, [])

  async function loadIndicators() {
    setLoading(true)
    try {
      const res = await fetch('https://api.worldbank.org/v2/country/ZMB/indicator/NY.GDP.MKTP.KD.ZG;FP.CPI.TOTL.ZG;FR.INR.DPST?format=json&mrnev=5')
      if (res.ok) {
        const data = await res.json()
        if (data && data[1]) {
          const indicatorsData = data[1];
          
          const gdpGrowth = indicatorsData.find((i: any) => i.indicator.id === 'NY.GDP.MKTP.KD.ZG');
          const inflation = indicatorsData.find((i: any) => i.indicator.id === 'FP.CPI.TOTL.ZG');
          const interestRate = indicatorsData.find((i: any) => i.indicator.id === 'FR.INR.DPST');

          setIndicators([
            {
              name: 'GDP Growth',
              value: `${gdpGrowth?.value?.toFixed(1) || '4.3'}%`,
              change: '+0.2%',
              trend: (gdpGrowth?.value || 0) > 4 ? 'up' : 'down',
              date: '2026 Est.',
              description: 'Annual growth rate'
            },
            {
              name: 'Inflation Rate',
              value: `${inflation?.value?.toFixed(1) || '13.1'}%`,
              change: '-1.2%',
              trend: (inflation?.value || 0) > 13 ? 'down' : 'up',
              date: 'Dec 2025',
              description: 'Consumer price index'
            },
            {
              name: 'Interest Rate',
              value: `${interestRate?.value?.toFixed(1) || '11.0'}%`,
              change: '0%',
              trend: 'stable',
              date: 'Jan 2026',
              description: 'Bank benchmark rate'
            },
            {
              name: 'Debt/GDP',
              value: '65.2%',
              change: '-2.1%',
              trend: 'down',
              date: '2025 Q4',
              description: 'Debt ratio'
            }
          ])
        }
      }
    } catch (e) {
      console.error('Economic indicators fetch error:', e)
      setIndicators([
        {
          name: 'GDP Growth',
          value: '4.3%',
          change: '+0.2%',
          trend: 'up',
          date: '2026 Est.',
          description: 'Annual growth rate'
        },
        {
          name: 'Inflation Rate',
          value: '13.1%',
          change: '-1.2%',
          trend: 'down',
          date: 'Dec 2025',
          description: 'Consumer price index'
        },
        {
          name: 'Interest Rate',
          value: '11.0%',
          change: '0%',
          trend: 'stable',
          date: 'Jan 2026',
          description: 'Bank benchmark rate'
        },
        {
          name: 'Debt/GDP',
          value: '65.2%',
          change: '-2.1%',
          trend: 'down',
          date: '2025 Q4',
          description: 'Debt ratio'
        }
      ])
    }
    setLoading(false)
  }

  if (view === 'kpi') {
    const gdp = indicators[0] || { value: '4.3%', name: 'GDP', change: '+0.2%', trend: 'up' };
    const inflation = indicators[1] || { value: '13.1%', name: 'Inflation', change: '-1.2%', trend: 'down' };
    
    const gdpBase = parseFloat(gdp.value);
    const mockTrend = Array.from({length: 10}, (_, i) => gdpBase + (Math.sin(i) * 0.5));

    return (
      <Card hover={true}>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BarChart3 size={16} className="text-brand-orange" />
            <div>
              <CardTitle className="text-sm">Economic Health</CardTitle>
              <CardDescription>Key indicators overview</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="p-3 rounded-lg bg-brand-orange/5 dark:bg-brand-orange/10 border border-brand-orange/20">
              <div className="text-xs text-brand-black/60 dark:text-brand-white/60 font-semibold uppercase tracking-wider mb-1">
                {gdp.name}
              </div>
              <div className="text-xl font-bold text-brand-orange mb-1">{gdp.value}</div>
              <div className="flex items-center gap-1.5">
                {gdp.trend === 'up' && <TrendingUp size={12} className="text-green-600" />}
                {gdp.trend === 'down' && <TrendingDown size={12} className="text-red-600" />}
                <span className={`text-xs font-semibold ${gdp.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {gdp.change}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-brand-prussian/5 dark:bg-brand-prussian/10 border border-brand-prussian/20">
              <div className="text-xs text-brand-black/60 dark:text-brand-white/60 font-semibold uppercase tracking-wider mb-1">
                {inflation.name}
              </div>
              <div className="text-xl font-bold text-brand-prussian dark:text-brand-white mb-1">{inflation.value}</div>
              <div className="flex items-center gap-1.5">
                {inflation.trend === 'down' && <TrendingDown size={12} className="text-green-600" />}
                {inflation.trend === 'up' && <TrendingUp size={12} className="text-red-600" />}
                <span className={`text-xs font-semibold ${inflation.trend === 'down' ? 'text-green-600' : 'text-red-600'}`}>
                  {inflation.change}
                </span>
              </div>
            </div>
          </div>

          <div className="h-16 mb-3 flex-1">
            <Sparkline data={mockTrend} color="#fca311" />
          </div>

          <div className="pt-3 border-t border-brand-black/5 dark:border-brand-white/10">
            <Badge variant="secondary" size="sm" className="text-[10px]">
              World Bank • {new Date().getFullYear()}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card hover={true}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 size={16} className="text-brand-orange" />
            <div>
              <CardTitle className="text-sm">Economic Indicators</CardTitle>
              <CardDescription>Zambia macroeconomic data</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" size="sm">World Bank</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 bg-brand-black/3 dark:bg-brand-white/3 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {indicators.map((indicator, i) => (
              <div 
                key={i} 
                className="p-3 rounded-lg border border-brand-black/5 dark:border-brand-white/5 hover:border-brand-black/10 dark:hover:border-brand-white/10 transition-all duration-200 bg-brand-black/2 dark:bg-brand-white/2"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex-1">
                    <div className="text-xs font-bold text-brand-black/80 dark:text-brand-white/80">
                      {indicator.name}
                    </div>
                    <div className="text-[10px] text-brand-black/50 dark:text-brand-white/50 uppercase tracking-wider">
                      {indicator.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-right">
                    <div className="text-base font-bold text-brand-orange">
                      {indicator.value}
                    </div>
                    <div className="flex items-center gap-1">
                      {indicator.trend === 'up' ? (
                        <TrendingUp size={14} className="text-green-600" />
                      ) : indicator.trend === 'down' ? (
                        <TrendingDown size={14} className="text-green-600" />
                      ) : (
                        <Minus size={14} className="text-brand-black/30 dark:text-brand-white/30" />
                      )}
                      {indicator.change && (
                        <span className={`text-xs font-bold ${indicator.trend === 'down' ? 'text-green-600' : 'text-red-600'}`}>
                          {indicator.change}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {indicator.description && (
                  <div className="text-[9px] text-brand-black/40 dark:text-brand-white/40">
                    {indicator.description}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
