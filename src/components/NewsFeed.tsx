import { useEffect, useState } from 'react'
import Card from './ui/card'
import Badge from './ui/badge'
import { fetchZambianNews, NewsItem } from '../lib/news'

export default function NewsFeed() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState('7d')

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      const data = await fetchZambianNews(timeframe)
      setNews(data)
      setLoading(false)
    }
    loadData()
  }, [timeframe])

  return (
    <Card className="p-3 h-full overflow-hidden">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[10px] font-bold uppercase tracking-widest opacity-70">Intelligence Feed (Zambia)</h2>
        <div className="flex gap-1">
          {['1d', '7d', '30d'].map(tf => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`text-[8px] px-1.5 py-0.5 rounded transition-all font-bold ${
                timeframe === tf 
                ? 'bg-brand-orange text-white' 
                : 'bg-brand-orange/10 text-brand-orange hover:bg-brand-orange/20'
              }`}
            >
              {tf === '1d' ? 'DAY' : tf === '7d' ? 'WEEK' : 'MONTH'}
            </button>
          ))}
        </div>
      </div>
      <div className="mb-2">
        <Badge variant="secondary" className="text-[8px] py-0 px-1 bg-brand-orange/10 text-brand-orange">Political & Economic</Badge>
      </div>

      {loading ? (
        <div className="text-xs text-brand-prussian/50 animate-pulse">Loading intelligence…</div>
      ) : (
        <div className="space-y-2 overflow-y-auto max-h-[500px] pr-1 scrollbar-thin scrollbar-thumb-brand-orange/20">
          {news.map((n, i) => (
            <div key={i} className="group border-b border-brand-orange/5 last:border-0 pb-2 last:pb-0">
              <a 
                href={n.link || '#'} 
                target="_blank" 
                rel="noreferrer" 
                className="text-[11px] font-bold text-brand-prussian dark:text-brand-alabaster group-hover:text-brand-orange transition-colors block leading-tight mb-1"
              >
                {n.title}
              </a>
              <div className="text-[9px] text-brand-prussian/40 dark:text-brand-alabaster/40 flex items-center gap-1.5 font-medium">
                <span className="text-brand-orange/60 font-bold uppercase tracking-tighter">{n.source}</span>
                {n.pubDate && <span>• {new Date(n.pubDate).toLocaleDateString()}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
