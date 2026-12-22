import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CATEGORY_COLORS, balanceSeries, expensesByCategory, formatEuro, monthLabel } from '../finance'
import type { Transaction } from '../types'

interface Props {
  transactions: Transaction[]
  month: string
}

const tooltipStyle = {
  background: '#f6f1e7',
  border: '1px solid rgba(29, 26, 22, 0.3)',
  borderRadius: 0,
  fontSize: 13,
  fontFamily: 'Instrument Sans, sans-serif',
  color: '#1d1a16',
}

export default function Charts({ transactions, month }: Props) {
  const series = balanceSeries(transactions, month)
  const expenses = expensesByCategory(transactions, month)
  const totalExpenses = expenses.reduce((total, item) => total + item.amount, 0)

  return (
    <section aria-labelledby="annee" className="mt-16">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ink pb-2">
        <h2 id="annee" className="font-display text-2xl font-semibold">
          Sur un an
        </h2>
        <span className="text-xs text-muted">12 mois jusqu’à {monthLabel(month).toLowerCase()}</span>
      </div>

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <h3 className="label">Évolution du solde</h3>
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="rgba(29, 26, 22, 0.12)" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={{ stroke: 'rgba(29, 26, 22, 0.35)' }}
                  tick={{ fill: '#6b6357', fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={66}
                  tick={{ fill: '#6b6357', fontSize: 11 }}
                  tickFormatter={(value) => `${Math.round(Number(value))} €`}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [formatEuro(Number(value)), 'Solde']}
                />
                <Line
                  type="monotone"
                  dataKey="balance"
                  stroke="#1e5b45"
                  strokeWidth={2.5}
                  dot={{ r: 2.5, fill: '#f6f1e7', stroke: '#1e5b45', strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: '#1e5b45', stroke: '#f6f1e7', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="min-w-0">
          <h3 className="label">Dépenses par catégorie</h3>
          {expenses.length === 0 ? (
            <p className="mt-4 border-b border-line pb-6 text-sm text-muted">
              Aucune dépense en {monthLabel(month).toLowerCase()}.
            </p>
          ) : (
            <>
              <div className="relative mt-2">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={expenses}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={2}
                      stroke="#f6f1e7"
                      strokeWidth={2}
                    >
                      {expenses.map((item) => (
                        <Cell key={item.category} fill={CATEGORY_COLORS[item.category] ?? '#6b6357'} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value) => [formatEuro(Number(value)), 'Dépenses']}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">Total</span>
                  <span className="font-display text-lg font-semibold tabular-nums">{formatEuro(totalExpenses)}</span>
                </div>
              </div>
              <ul className="mt-4 space-y-2">
                {expenses.map((item) => (
                  <li
                    key={item.category}
                    className="flex items-baseline justify-between gap-4 border-b border-line pb-2 text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="inline-block h-2.5 w-2.5"
                        style={{ background: CATEGORY_COLORS[item.category] ?? '#6b6357' }}
                        aria-hidden="true"
                      />
                      {item.category}
                    </span>
                    <span className="tabular-nums">
                      {formatEuro(item.amount)}{' '}
                      <span className="text-xs text-muted">· {Math.round((item.amount / totalExpenses) * 100)} %</span>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
