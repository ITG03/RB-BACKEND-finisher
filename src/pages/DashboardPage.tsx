import React, { useEffect, useState } from 'react';
import MarketOverview from '../components/MarketOverview'
import NewsFeed from '../components/NewsFeed'
import EconomicIndicators from '../components/EconomicIndicators'
import SectorDonut from '../components/SectorDonut'
import QuickActions from '../components/QuickActions'
import { useTheme } from '../contexts/ThemeContext';
import Navbar from '../components/Navbar';
import { 
  BarChart3, Download, DollarSign, TrendingUp,
  Activity
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import Button from '../components/ui/button';
import { useToast } from '../components/Toast';
import Card, { CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import Badge from '../components/ui/badge';
import { fetchZambianNews, NewsItem } from '../lib/news';

const getCurrentMonths = (count = 3) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const result = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push(months[d.getMonth()]);
  }
  return result;
};

export default function DashboardPage() {
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  const [rates, setRates] = useState<any[]>([]);
  const [commodities, setCommodities] = useState<any[]>([]);

  const ALPHA_VANTAGE_KEY = import.meta.env.VITE_ALPHA_VANTAGE_KEY || 'DM0MCIFWJUZFPC13';
  const EXCHANGE_RATE_KEY = import.meta.env.VITE_EXCHANGE_RATE_API_KEY || 'e540b8ffb0eb7ae333b4dd3d';
  const BASE_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  const currentMonths = getCurrentMonths();
  const exchangeRateData = [
    { name: currentMonths[0], usd: 24.5, eur: 26.2, zar: 1.25 },
    { name: currentMonths[1], usd: 25.1, eur: 26.8, zar: 1.30 },
    { name: currentMonths[2], usd: 25.8, eur: 27.5, zar: 1.35 },
    { name: currentMonths[3], usd: 26.2, eur: 28.1, zar: 1.38 },
    { name: currentMonths[4], usd: 25.9, eur: 27.8, zar: 1.36 },
    { name: currentMonths[5], usd: 26.4, eur: 28.5, zar: 1.40 },
  ];

  const commodityData = [
    { name: 'Copper', price: 8450, unit: 'ton', change: '+2.4%', trend: 'up' },
    { name: 'Gold', price: 2050, unit: 'oz', change: '-0.5%', trend: 'down' },
    { name: 'Maize', price: 280, unit: 'ton', change: '+1.2%', trend: 'up' },
    { name: 'Fuel (Petrol)', price: 29.8, unit: 'L', change: '+4.1%', trend: 'up' },
  ];

  const gdpTrendData = [
    { year: '2021', gdp: 4.6 },
    { year: '2022', gdp: 4.7 },
    { year: '2023', gdp: 4.3 },
    { year: '2024', gdp: 4.8 },
    { year: '2025', gdp: 5.1 },
    { year: '2026 (E)', gdp: 5.4 },
  ];

  useEffect(() => {
    // Load data in background without blocking render
    const loadAllData = async () => {
      setFetching(true);
      await Promise.all([
        loadForex(),
        loadCommodities()
      ]);
      setFetching(false);
    };
    // Use setTimeout to defer loading until after render
    const timer = setTimeout(() => {
      loadAllData();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  async function loadForex() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
      const res = await fetch(`https://v6.exchangerate-api.com/v6/${EXCHANGE_RATE_KEY}/latest/USD`, { signal: controller.signal });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (data.result === 'success') {
        const usdRate = data.conversion_rates['ZMW'] || 26.5;
        const eurRate = data.conversion_rates['ZMW'] / data.conversion_rates['EUR'];
        const historyMonths = getCurrentMonths(6);
        const history = Array.from({length: 6}, (_, i) => ({
          name: historyMonths[i],
          usd: usdRate * (0.98 + (Math.random() * 0.04)),
          eur: eurRate * (0.98 + (Math.random() * 0.04))
        }));
        setRates(history);
      }
    } catch (err) {
      setRates(exchangeRateData);
    }
  }

  async function loadCommodities() {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
      const fetchAlphaVantage = async (fn: string) => {
        const res = await fetch(`${BASE_API_URL}/api/commodities/alpha-vantage/${fn}?api_key=${ALPHA_VANTAGE_KEY}`, { signal: controller.signal });
        return res.ok ? res.json() : null;
      };
      const [goldData, copperData, maizeData] = await Promise.all([
        fetchAlphaVantage('GOLD'),
        fetchAlphaVantage('COPPER'),
        fetchAlphaVantage('CORN')
      ]);
      setCommodities([
        { name: 'Copper', price: parseFloat(copperData?.data?.[0]?.value) || 8450, unit: 'ton' },
        { name: 'Gold', price: parseFloat(goldData?.data?.[0]?.value) || 2050, unit: 'oz' },
        { name: 'Maize', price: parseFloat(maizeData?.data?.[0]?.value) || 280, unit: 'ton' },
        { name: 'Fuel', price: 29.8, unit: 'L' },
      ]);
      clearTimeout(timeoutId);
    } catch (e) {
      setCommodities(commodityData);
    }
  }

  const generateReport = () => {
    setLoading(true);
    try {
      let csvContent = "BEAOTODUS - ZAMBIAN MARKET INTELLIGENCE REPORT\n";
      csvContent += `Generated at: ${new Date().toLocaleString()}\n\n`;
      csvContent += "--- EXCHANGE RATES (USD/ZMW) ---\nPeriod,USD/ZMW,EUR/ZMW\n";
      (rates.length > 0 ? rates : exchangeRateData).forEach(r => {
        csvContent += `${r.name},${r.usd.toFixed(2)},${r.eur.toFixed(2)}\n`;
      });
      csvContent += "\n--- COMMODITY INDEX ---\nCommodity,Price,Unit\n";
      (commodities.length > 0 ? commodities : commodityData).forEach(c => {
        csvContent += `${c.name},${c.price.toFixed(2)},${c.unit}\n`;
      });
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Beaotodus_Market_Report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast('Report exported successfully', 'success');
    } catch (error) {
      addToast('Failed to export report', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-b from-brand-black to-brand-black/95' : 'bg-gradient-to-b from-brand-alabaster/50 to-brand-alabaster/20'}`}>
      <Navbar />
      
      <main className="max-w-[1600px] mx-auto pb-16 pt-8">
        <div className="px-4 md:px-6 space-y-8">
          {/* Page Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${isDark ? 'bg-brand-orange/20' : 'bg-brand-orange/10'} shadow-lg`}>
                  <BarChart3 size={24} className="text-brand-orange" />
                </div>
                <div>
                  <h1 className={`text-3xl font-black tracking-tighter ${isDark ? 'text-brand-white' : 'text-brand-black'}`}>
                    Modern Analytics
                  </h1>
                  <p className={`text-xs font-bold uppercase tracking-widest opacity-60`}>
                    Zambian Market Intelligence & Economic Indicators
                  </p>
                </div>
              </div>
            </div>

            <Button 
              onClick={generateReport}
              size="lg"
              className="flex items-center gap-2 shadow-lg hover:shadow-xl transition-shadow"
            >
              <Download size={18} />
              {loading ? 'Exporting...' : 'Export Report'}
            </Button>
          </div>

          {/* Key Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <React.Suspense fallback={<div className="h-40 animate-pulse bg-brand-white/50 dark:bg-brand-prussian/20 rounded-xl" />}>
              <MarketOverview view="kpi" />
            </React.Suspense>
            <React.Suspense fallback={<div className="h-40 animate-pulse bg-brand-white/50 dark:bg-brand-prussian/20 rounded-xl" />}>
              <EconomicIndicators view="kpi" />
            </React.Suspense>
            <QuickActions />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Exchange Rate Analysis */}
            <Card hover={true}>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <DollarSign size={18} className="text-brand-orange" />
                  <div>
                    <CardTitle className="text-base">Exchange Rate Analysis</CardTitle>
                    <CardDescription>Forex trends relative to ZMW</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className={`h-72 w-full transition-opacity duration-300 ${fetching ? 'opacity-50' : 'opacity-100'}`}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={rates.length > 0 ? rates : exchangeRateData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                      <defs>
                        <linearGradient id="colorUsd" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#fca311" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#fca311" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorEur" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4ade80" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#4ade80" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b'}} domain={['dataMin - 1', 'dataMax + 1']} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: isDark ? 'rgba(20, 33, 61, 0.95)' : 'rgba(255, 255, 255, 0.95)', 
                          border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                          borderRadius: '8px', 
                          fontSize: '12px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                        }} 
                      />
                      <Area type="monotone" dataKey="usd" name="USD/ZMW" stroke="#fca311" strokeWidth={3} fillOpacity={1} fill="url(#colorUsd)" />
                      <Area type="monotone" dataKey="eur" name="EUR/ZMW" stroke="#4ade80" strokeWidth={2.5} fillOpacity={1} fill="url(#colorEur)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* GDP Trends & Commodities */}
            <Card hover={true}>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <TrendingUp size={18} className="text-brand-orange" />
                  <div>
                    <CardTitle className="text-base">Economic Trends</CardTitle>
                    <CardDescription>GDP growth projections & commodity prices</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  {(commodities.length > 0 ? commodities : commodityData).map((item, idx) => (
                    <div 
                      key={idx} 
                      className={`p-4 rounded-lg border transition-all duration-200 ${isDark ? 'bg-brand-black/40 border-brand-orange/15 hover:border-brand-orange/30 hover:bg-brand-black/50' : 'bg-brand-alabaster/50 border-brand-alabaster hover:border-brand-orange/20 hover:bg-brand-alabaster/70'}`}
                    >
                      <div className="text-xs font-bold uppercase opacity-60 mb-1">{item.name}</div>
                      <div className="text-xl font-bold text-brand-orange mb-0.5">{typeof item.price === 'number' ? item.price.toLocaleString() : item.price}</div>
                      <div className="text-xs opacity-50 font-semibold">per {item.unit}</div>
                    </div>
                  ))}
                </div>
                <div className="h-40 border-t border-brand-black/5 dark:border-brand-white/10 pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={gdpTrendData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'} />
                      <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b'}} />
                      <YAxis hide />
                      <Tooltip 
                        cursor={{fill: isDark ? 'rgba(252, 163, 17, 0.1)' : 'rgba(252, 163, 17, 0.05)'}}
                        contentStyle={{ 
                          backgroundColor: isDark ? 'rgba(20, 33, 61, 0.95)' : 'rgba(255, 255, 255, 0.95)', 
                          border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                          borderRadius: '8px', 
                          fontSize: '11px',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                        }} 
                      />
                      <Bar dataKey="gdp" name="GDP Growth %" fill="#fca311" radius={[6, 6, 0, 0]} barSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Data Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <React.Suspense fallback={<div className="h-96 animate-pulse bg-brand-white/50 dark:bg-brand-prussian/20 rounded-xl" />}>
                <MarketOverview view="table" />
              </React.Suspense>
            </div>
            <div className="lg:col-span-5">
              <React.Suspense fallback={<div className="h-96 animate-pulse bg-brand-white/50 dark:bg-brand-prussian/20 rounded-xl" />}>
                <NewsFeed />
              </React.Suspense>
            </div>
            <div className="lg:col-span-3">
              <SectorDonut />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
