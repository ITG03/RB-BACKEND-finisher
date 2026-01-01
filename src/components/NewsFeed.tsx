import React, { useEffect, useState } from 'react'
import Card from './ui/card'
import Badge from './ui/badge'

type NewsItem = { title: string; link?: string; source?: string; pubDate?: string }

export default function NewsFeed() {
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadNews()
  }, [])

  async function loadNews() {
    setLoading(true)
    try {
      const api = import.meta.env.VITE_NEWS_API
      const apiKey = import.meta.env.VITE_NEWS_API_KEY
      if (api && apiKey) {
        // Consumer will provide a news endpoint that accepts apiKey as Bearer or query
        const res = await fetch(api, { headers: { Authorization: `Bearer ${apiKey}` } })
        if (res.ok) {
          const data = await res.json()
          // expecting array at data.articles or data.results
          const items = data.articles || data.results || data.items || data
          const mapped = (Array.isArray(items) ? items : []).slice(0, 8).map((it: any) => ({ title: it.title || it.heading, link: it.url || it.link, source: it.source?.name || it.source, pubDate: it.publishedAt || it.pubDate }))
          setNews(mapped)
          return
        }
      }
    } catch (e) {
      // ignore
    }

    // fallback mock news relevant to Zambia sectors
    setNews([
      { title: 'Zambia mining exports rise amid higher copper prices', source: 'Zambian Mining Daily', pubDate: '2026-01-01' },
      { title: 'Energy sector: new solar projects announced for Lusaka', source: 'Energy Zambia', pubDate: '2026-01-01' },
      { title: 'Local companies list Q4 trade results', source: 'Zambia Business Times', pubDate: '2026-01-01' },
      { title: 'Regional fuel prices steady as crude eases', source: 'Africa Energy News', pubDate: '2026-01-01' },
    ])
    setLoading(false)
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">Sector News (Zambia)</h3>
        <Badge variant="secondary">Top Stories</Badge>
      </div>

      {loading ? (
        <div className="text-slate-500">Loading news…</div>
      ) : (
        <ul className="space-y-3">
          {news.map((n, i) => (
            <li key={i} className="border-b pb-2">
              <a href={n.link || '#'} target="_blank" rel="noreferrer" className="font-medium text-slate-900 hover:text-sky-600">
                {n.title}
              </a>
              <div className="text-xs text-slate-500">
                {n.source} {n.pubDate ? `• ${n.pubDate}` : ''}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
