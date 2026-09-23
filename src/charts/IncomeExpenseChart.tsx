import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { CurrencyCode } from '../types'

interface IncomeExpenseChartProps {
  data: Array<{ month: string; Revenus: number; Dépenses: number }>
  currency: CurrencyCode
}

/**
 * Revenus vs dépenses, mois par mois.
 * Les couleurs suivent la convention de l'app : bleu pétrole = revenus,
 * corail = dépenses.
 */
export function IncomeExpenseChart({ data, currency }: IncomeExpenseChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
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
          tick={{ fontSize: 12, fill: 'var(--color-chart-text)' }}
          tickFormatter={(value: number) => `${value} €`}
        />
        <Tooltip
          formatter={(value) => [`${Number(value).toFixed(2)} ${currency === 'EUR' ? '€' : currency}`, '']}
          contentStyle={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 8,
            fontSize: 13,
            color: 'var(--color-text)',
          }}
        />
        <Legend wrapperStyle={{ fontSize: 13 }} />
        <Bar dataKey="Revenus" fill="#0d5c60" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
        <Bar dataKey="Dépenses" fill="#c96f4a" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  )
}
