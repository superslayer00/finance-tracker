import { balanceSeries, expensesByCategory, formatEuro, monthLabel, shortMonthLabel } from '../finance'
import type { Transaction } from '../types'

interface Props {
  transactions: Transaction[]
  month: string
}

export default function Overview({ transactions, month }: Props) {
  const series = balanceSeries(transactions, month)
  const values = series.map((point) => point.balance)
  const min = Math.min(0, ...values)
  const max = Math.max(0, ...values)
  const span = max - min || 1
  const zero = ((0 - min) / span) * 100

  const expenses = expensesByCategory(transactions, month)
  const totalExpenses = expenses.reduce((total, item) => total + item.amount, 0)
  const maxExpense = Math.max(...expenses.map((item) => item.amount), 1)

  return (
    <div className="overview">
      <section className="panel" aria-labelledby="solde-titre">
        <div className="panel-head">
          <h2 id="solde-titre">Solde sur 12 mois</h2>
          <span className="panel-count">jusqu’à {monthLabel(month).toLowerCase()}</span>
        </div>

        <div
          className="year-chart"
          role="img"
          aria-label={`Solde cumulé de ${monthLabel(series[0].month).toLowerCase()} à ${monthLabel(month).toLowerCase()}`}
        >
          {series.map((point, index) => {
            const height = (Math.abs(point.balance) / span) * 100
            const bottom = point.balance >= 0 ? zero : zero - height
            return (
              <div
                className="year-col"
                key={point.month}
                title={`${monthLabel(point.month)} : ${formatEuro(point.balance)}`}
              >
                <div className="year-track">
                  <span
                    className={`year-bar${index === series.length - 1 ? ' is-current' : ''}`}
                    style={{ bottom: `${bottom}%`, height: `${Math.max(height, 1)}%` }}
                  />
                </div>
                <span className="year-label">{shortMonthLabel(point.month).split(' ')[0]}</span>
              </div>
            )
          })}
        </div>
        <p className="chart-note">Solde cumulé à la fin de chaque mois. Le mois affiché est en jaune.</p>
      </section>

      <section className="panel" aria-labelledby="categories-titre">
        <div className="panel-head">
          <h2 id="categories-titre">Dépenses par catégorie</h2>
          <span className="panel-count">{monthLabel(month)}</span>
        </div>

        {expenses.length === 0 ? (
          <p className="empty">Aucune dépense en {monthLabel(month).toLowerCase()}.</p>
        ) : (
          <div className="cat-list">
            {expenses.map((item) => (
              <div className="cat-row" key={item.category}>
                <span className="cat-name">{item.category}</span>
                <span className="progress">
                  <span style={{ width: `${(item.amount / maxExpense) * 100}%` }} />
                </span>
                <span className="cat-amount mono">
                  {formatEuro(item.amount)}{' '}
                  <span className="muted">· {Math.round((item.amount / totalExpenses) * 100)} %</span>
                </span>
              </div>
            ))}
            <p className="cat-total">
              <span>Total dépenses</span>
              <strong className="mono">{formatEuro(totalExpenses)}</strong>
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
