import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { Category } from '../types'
import { formatAmount } from '../utils/format'
import type { CurrencyCode } from '../types'

interface CategoryPieChartProps {
  data: Array<{ category: Category; total: number }>
  currency: CurrencyCode
  /** row : donut à gauche, légende à droite (grandes cartes) ; column sinon. */
  orientation?: 'row' | 'column'
}

/** Répartition des dépenses par catégorie (donut, ordonné par montant). */
export function CategoryPieChart({ data, currency, orientation = 'column' }: CategoryPieChartProps) {
  const chartData = data.map((row) => ({ name: row.category.name, value: row.total, color: row.category.color }))
  const total = chartData.reduce((sum, row) => sum + row.value, 0)

  return (
    <div
      className={`flex min-w-0 flex-col items-center gap-4 ${orientation === 'row' ? 'sm:flex-row' : ''}`}
    >
      <ResponsiveContainer
        width="100%"
        height={220}
        className={orientation === 'row' ? 'max-w-[220px] shrink-0' : 'max-w-[260px]'}
      >
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
            strokeWidth={0}
            isAnimationActive={false}
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [formatAmount(Number(value), currency), '']}
            contentStyle={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 8,
              fontSize: 13,
              color: 'var(--color-text)',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <ul className="w-full min-w-0 space-y-1.5 text-sm">
        {chartData.map((entry) => (
          <li key={entry.name} className="flex min-w-0 items-center justify-between gap-3">
            <span className="flex min-w-0 flex-1 items-center gap-2 text-stone-700 dark:text-stone-300">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden="true" />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="shrink-0 text-right leading-tight tabular-nums text-stone-600 dark:text-stone-400">
              {formatAmount(entry.value, currency)}
              <span className="block text-xs text-stone-400 dark:text-stone-500">
                {total > 0 ? `${Math.round((entry.value / total) * 100)} %` : ''}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
