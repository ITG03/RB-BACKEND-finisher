import React, { useEffect, useState } from 'react'
import Card from './ui/card'
import Badge from './ui/badge'
import { Table, TableHead, TableRow, TableCell, TableBody } from './ui/table'

const CURRENCIES = ['USD', 'EUR', 'ZAR', 'GBP']
const SPREAD = 0.005 // 0.5% buy/sell spread for simulation

function formatNumber(n: number) {
  return n.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 6 })
}

export default function MarketOverview() {
  const [rates, setRates] = useState<Record<string, { rate: number; buy: number; sell: number; high?: number; low?: number }>>({})
  const [commodities, setCommodities] = useState<{ name: string; price: number; change?: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadForex()
    loadCommodities()
    // refresh every 5 minutes
    const t = setInterval(() => {
      loadForex()
      loadCommodities()
    }, 5 * 60 * 1000)
    return () => clearInterval(t)
  }, [])

  async function loadForex() {
    setLoading(true)
    try {
      // Use exchangerate.host free API to fetch latest rates relative to ZMW
      const base = 'ZMW'
      const symbols = CURRENCIES.join(',')
      const res = await fetch(`https://api.exchangerate.host/latest?base=${base}&symbols=${symbols}`)
      if (!res.ok) throw new Error('Forex API error')
      const data = await res.json()

      // also fetch timeseries for last 7 days to compute high/low
      const end = new Date()
      const start = new Date()
      start.setDate(end.getDate() - 7)
      const s = start.toISOString().slice(0, 10)
      const e = end.toISOString().slice(0, 10)
      const tsRes = await fetch(`https://api.exchangerate.host/timeseries?start_date=${s}&end_date=${e}&base=${base}&symbols=${symbols}`)
      const ts = tsRes.ok ? await tsRes.json() : null

      const mapped: Record<string, any> = {}
      for (const cur of CURRENCIES) {
        const rate = (data.rates && data.rates[cur]) || 0
        const buy = rate * (1 + SPREAD)
        const sell = rate * (1 - SPREAD)
        let high: number | undefined = undefined
        let low: number | undefined = undefined
        if (ts && ts.rates) {
          const values: number[] = []
          for (const day in ts.rates) {
            const r = ts.rates[day][cur]
            if (r) values.push(r)
          }
          if (values.length) {
            high = Math.max(...values)
            low = Math.min(...values)
          }
        }
        mapped[cur] = { rate, buy, sell, high, low }
      }

      setRates(mapped)
    } catch (err) {
      // fallback mock data
      const mapped: Record<string, any> = {}
      for (const cur of CURRENCIES) {
        const rate = cur === 'USD' ? 0.051 : cur === 'EUR' ? 0.047 : cur === 'ZAR' ? 0.89 : 0.039
        mapped[cur] = { rate, buy: rate * 1.005, sell: rate * 0.995, high: rate * 1.01, low: rate * 0.99 }
      }
      setRates(mapped)
    } finally {
      setLoading(false)
    }
  }

  async function loadCommodities() {
    try {
      // Try to use a commodity API if provided via env, otherwise use mock values
      const api = import.meta.env.VITE_COMMODITY_API
      if (api) {
        const res = await fetch(api)
        if (res.ok) {
          const data = await res.json()
          // expects { crude, copper, gold }
          setCommodities([
            { name: 'Crude Oil (WTI)', price: data.crude },
            { name: 'Copper', price: data.copper },
            { name: 'Gold', price: data.gold },
          ])
          return
        }
      }
    } catch (e) {
      // ignore
    }

    // fallback mock prices (USD per unit)
    setCommodities([
      { name: 'Crude Oil (WTI)', price: 72.35 },
      { name: 'Copper (per lb)', price: 3.98 },
      { name: 'Gold (per oz)', price: 1965.2 },
    ])
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
      <Card>
        <h2 className="text-lg font-semibold mb-2">Currency Rates (base: ZMW)</h2>
        {loading ? (
          <div className="text-sm text-slate-500">Loading rates…</div>
        ) : (
          <Table>
            <thead>
              <tr>
                <TableHead>Currency</TableHead>
                <TableHead>Rate</TableHead>
                <TableHead>Buy</TableHead>
                <TableHead>Sell</TableHead>
                <TableHead>High (7d)</TableHead>
                <TableHead>Low (7d)</TableHead>
              </tr>
            </thead>
            <TableBody>
              {Object.entries(rates).map(([cur, v]) => (
                <TableRow key={cur}>
                  <TableCell className="font-semibold">{cur}</TableCell>
                  <TableCell>{formatNumber(v.rate)}</TableCell>
                  <TableCell>{formatNumber(v.buy)}</TableCell>
                  <TableCell>{formatNumber(v.sell)}</TableCell>
                  <TableCell>{v.high ? formatNumber(v.high) : '—'}</TableCell>
                  <TableCell>{v.low ? formatNumber(v.low) : '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-2">Commodities</h2>
        <div className="space-y-3">
          {commodities.map((c) => (
            <div key={c.name} className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">{c.name}</div>
                <div className="text-xs text-slate-500">Price (USD)</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">{c.price.toLocaleString(undefined, { style: 'currency', currency: 'USD' })}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold mb-2">Market Status</h2>
        <p className="text-sm text-slate-600 mb-3">Snapshot of currency and commodity markets. For live data, set `VITE_COMMODITY_API` to a commodity price provider.</p>
        <Badge variant="secondary">Updated: {new Date().toLocaleString()}</Badge>
      </Card>
    </div>
  )
}
