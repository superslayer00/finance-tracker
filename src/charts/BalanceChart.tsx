import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { CurrencyCode } from '../types'

interface BalanceChartProps {
  data: Array<{ month: string; Solde: number }>
  currency: CurrencyCode
}

/** Évolution du solde cumulé, mois par mois. */
export function BalanceChart({ data, currency }: BalanceChartProps) {
  const symbol = currency === 'EUR' ? '€' : currency
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={{ stroke: 'var(--color-chart-grid)' }}
          tick={{ fontSize: 12, fill: 'var(--color-chart-text)' }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={54}
          domain={['auto', 'auto']}
          tick={{ fontSize: 12, fill: 'var(--color-chart-text)' }}
          tickFormatter={(value: number) => `${value} ${symbol}`}
        />
        <Tooltip
          formatter={(value) => [`${Number(value).toFixed(2)} ${symbol}`, 'Solde']}
          contentStyle={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            fontSize: 13,
            color: 'var(--color-text)',
          }}
        />
        <Line
          type="monotone"
          dataKey="Solde"
          stroke="#0d5c60"
          strokeWidth={2}
          dot={{ r: 3, fill: '#0d5c60' }}
          activeDot={{ r: 5 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
