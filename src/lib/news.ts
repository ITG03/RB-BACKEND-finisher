export type NewsItem = {
  id?: string | number;
  title: string;
  link?: string;
  source: string;
  pubDate?: string;
  category?: string;
  time?: string;
  impact?: 'Positive' | 'Neutral' | 'Negative';
};

const NEWS_API_URL = 'https://newsdata.io/api/1/news';
const BASE_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const DEFAULT_API_KEY = 'pub_63914945486847493a778c13f6110f0896263';

// Retry helper with exponential backoff
async function fetchWithRetry(url: string, options: RequestInit = {}, maxRetries: number = 3): Promise<Response> {
  let lastError: Error | null = null;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, { ...options, signal: AbortSignal.timeout(10000) });
      if (response.ok || response.status === 404) {
        return response;
      }
      // Don't retry on 5xx errors immediately, use exponential backoff
      if (response.status >= 500) {
        throw new Error(`Server error: ${response.status}`);
      }
      return response;
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (i < maxRetries - 1) {
        // Exponential backoff: 500ms, 1s, 2s
        const delay = Math.min(500 * Math.pow(2, i), 5000);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError || new Error('Fetch failed');
}

export async function fetchZambianNews(timeframe: string = '7d'): Promise<NewsItem[]> {
  try {
    // Primary: Google Search via local proxy with retry logic
    // timeframe can be '1d', '7d', '30d' -> map to Google News 'd', 'w', 'm'
    let when = 'w';
    if (timeframe === '1d') when = 'd';
    if (timeframe === '30d') when = 'm';

    const query = 'Zambia+economy+politics+commodity+market';
    try {
      const searchRes = await fetchWithRetry(`${BASE_API_URL}/api/intelligence/search?q=${query}&when=${when}`);
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        if (searchData.length > 0) {
          return searchData.slice(0, 15).map((it: any, idx: number) => ({
            id: idx,
            title: it.title,
            link: it.link,
            source: it.source || 'Google News',
            pubDate: it.pubDate,
            category: it.title.toLowerCase().includes('politics') || it.title.toLowerCase().includes('govt') ? 'Political' : 'Economic',
            time: timeframe === '1d' ? 'Today' : timeframe === '7d' ? 'This Week' : 'This Month',
            impact: idx % 3 === 0 ? 'Positive' : 'Neutral'
          }));
        }
      }
    } catch (err) {
      console.warn('Google Search fetch failed, falling back to NewsData.io:', err);
    }
  } catch (err) {
    console.error('Google Search fetch error:', err);
  }

  try {
    const apiKey = import.meta.env.VITE_NEWS_API_KEY || DEFAULT_API_KEY;
    const url = `${NEWS_API_URL}?apikey=${apiKey}&q=Zambia&category=politics,business&language=en&country=zm`;
    
    const res = await fetchWithRetry(url);
    if (res.ok) {
      const data = await res.json();
      const results = data.results || [];
      
      if (results.length > 0) {
        return results.map((it: any, idx: number) => ({
          id: it.article_id || idx,
          title: it.title,
          link: it.link,
          source: it.source_id || 'Zambia News',
          pubDate: it.pubDate,
          category: it.category ? it.category[0] : 'Intelligence',
          time: it.pubDate ? new Date(it.pubDate).toLocaleDateString() : 'Recent',
          impact: idx % 3 === 0 ? 'Positive' : 'Neutral'
        }));
      }
    }
  } catch (error) {
    console.error('Error fetching Zambian news:', error);
  }

  // Final fallback
  return [
    { id: 1, title: 'Zambia Opens Mining Tax Payments to the Yuan', source: 'Lusaka Times', pubDate: new Date().toISOString(), category: 'Economic', time: 'Today', impact: 'Positive' },
    { id: 2, title: 'BOZ maintains monetary policy rate at 11.0 percent', source: 'Zambia Daily Mail', pubDate: new Date().toISOString(), category: 'Economic', time: 'This Week', impact: 'Neutral' },
    { id: 3, title: 'Government announces new agricultural tech incentives', source: 'ZNBC', pubDate: new Date().toISOString(), category: 'Political', time: 'This Week', impact: 'Positive' }
  ];
}
