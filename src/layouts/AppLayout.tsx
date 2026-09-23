import { NavLink, Outlet } from 'react-router-dom'
import { useFinance } from '../context/FinanceContext'

/**
 * Layout de l'application :
 * - desktop  : barre latérale fixe avec la navigation ;
 * - mobile   : barre supérieure (logo + réglages) et navigation en bas d'écran.
 */

const navItems = [
  {
    to: '/',
    label: 'Tableau de bord',
    icon: (
      <path d="M3 12h4l2.5-6 4 12L16 12h5" fill="none" />
    ),
  },
  {
    to: '/transactions',
    label: 'Transactions',
    icon: <path d="M8 4v13m0 0-3.5-3.5M8 17l3.5-3.5M16 20V7m0 0-3.5 3.5M16 7l3.5 3.5" fill="none" />,
  },
  {
    to: '/budgets',
    label: 'Budgets',
    icon: <path d="M12 3a9 9 0 1 0 9 9h-9V3Z" fill="none" />,
  },
  {
    to: '/objectifs',
    label: 'Objectifs',
    icon: (
      <>
        <circle cx="12" cy="12" r="8.5" fill="none" />
        <circle cx="12" cy="12" r="4" fill="none" />
        <circle cx="12" cy="12" r="0.5" fill="currentColor" />
      </>
    ),
  },
  {
    to: '/analytics',
    label: 'Analyse',
    icon: <path d="M5 20v-8m7 8V4m7 16v-5" fill="none" />,
  },
]

export function AppLayout() {
  const { settings, updateSettings } = useFinance()
  const isDark = settings.theme === 'dark'

  const toggleTheme = () => updateSettings({ theme: isDark ? 'light' : 'dark' })

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 ${
      isActive
        ? 'bg-teal-800/10 text-teal-900 dark:bg-teal-400/10 dark:text-teal-300'
        : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100'
    }`

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[13rem_1fr]">
      {/* Barre latérale (desktop) */}
      <aside className="hidden border-r border-stone-200 bg-[var(--color-bg-subtle)] lg:flex lg:flex-col dark:border-stone-800">
        <div className="flex items-center gap-2.5 px-5 pt-6 pb-8">
          <Logo />
          <span className="text-sm leading-tight font-semibold text-stone-900 dark:text-stone-100">
            Finance
            <br />
            Tracker
          </span>
        </div>
        <nav aria-label="Navigation principale" className="flex-1 space-y-1 px-3">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={navLinkClass}>
              <Icon>{item.icon}</Icon>
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/parametres" className={navLinkClass}>
            <Icon>
              <path d="M5 7h9m4 0h1M5 12h3m4 0h9M5 17h13m2 0h0" fill="none" />
            </Icon>
            Paramètres
          </NavLink>
        </nav>
        <div className="px-5 pb-6">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 text-sm text-stone-500 hover:text-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 dark:text-stone-400 dark:hover:text-stone-100"
            aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
          >
            <Icon>{isDark ? <SunIcon /> : <MoonIcon />}</Icon>
            {isDark ? 'Mode clair' : 'Mode sombre'}
          </button>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        {/* Barre supérieure (mobile) */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200 bg-[var(--color-bg-subtle)] px-4 py-3 lg:hidden dark:border-stone-800">
          <div className="flex items-center gap-2">
            <Logo small />
            <span className="font-semibold text-stone-900 dark:text-stone-100">Finance Tracker</span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
            className="rounded-md p-2 text-stone-500 hover:bg-stone-200/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 dark:text-stone-400 dark:hover:bg-stone-800"
          >
            <Icon>{isDark ? <SunIcon /> : <MoonIcon />}</Icon>
          </button>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-24 sm:px-6 lg:pt-8 lg:pb-10">
          <Outlet />
        </main>

        {/* Navigation basse (mobile) */}
        <nav
          aria-label="Navigation principale"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-stone-200 bg-white/95 backdrop-blur lg:hidden dark:border-stone-800 dark:bg-stone-900/95"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 ${
                  isActive
                    ? 'text-teal-800 dark:text-teal-300'
                    : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100'
                }`
              }
            >
              <Icon>{item.icon}</Icon>
              {item.label === 'Tableau de bord' ? 'Accueil' : item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function SunIcon() {
  return (
    <>
      <circle cx="12" cy="12" r="4" fill="none" />
      <path d="M12 2.5v2m0 15v2M2.5 12h2m15 0h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" fill="none" />
    </>
  )
}

function MoonIcon() {
  return <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" fill="none" />
}

function Logo({ small = false }: { small?: boolean }) {
  return (
    <span
      className={`flex items-center justify-center rounded-md bg-teal-800 text-stone-50 dark:bg-teal-600 ${small ? 'h-7 w-7' : 'h-8 w-8'}`}
      aria-hidden="true"
    >
      <svg width={small ? 15 : 17} height={small ? 15 : 17} viewBox="0 0 24 24" fill="none">
        <path
          d="M4 15c2.5 0 2.5-6 5-6s2.5 8 5 8 2.5-10 5-10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
