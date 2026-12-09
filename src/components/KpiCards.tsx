import { ArrowDownRight, BellRing, CalendarClock, Wallet } from 'lucide-react';
import { t } from '../i18n/translations';
import { Language } from '../types/finance';
import { formatIDR } from '../utils/finance';

interface KpiCardsProps {
  totalIncome: number;
  totalExpense: number;
  monthlyExpense: number;
  monthlyIncome: number;
  monthlySubBurden: number;
  activeSubCount: number;
  upcomingCount: number;
  upcomingTotal: number;
  language: Language;
  onJumpToUpcoming: () => void;
}

export function KpiCards({
  totalIncome,
  totalExpense,
  monthlyExpense,
  monthlyIncome,
  monthlySubBurden,
  activeSubCount,
  upcomingCount,
  upcomingTotal,
  language,
  onJumpToUpcoming,
}: KpiCardsProps) {
  const balance = totalIncome - totalExpense;
  const spendRatio =
    monthlyIncome > 0 ? Math.round((monthlyExpense / monthlyIncome) * 100) : null;

  return (
    <section
      aria-label="Key Financial Metrics"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {/* Active Balance */}
      <div className="bg-(--bg-surface) border border-(--border-subtle) rounded-xl p-5 transition-colors">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-(--text-secondary)">
            {t(language, 'kpiBalance')}
          </span>
          <span className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center">
            <Wallet className="w-4 h-4" />
          </span>
        </div>
        <div
          className={`mt-2.5 text-2xl font-extrabold tracking-tight tabular-nums ${
            balance < 0 ? 'text-red-600 dark:text-red-400' : 'text-(--text-primary)'
          }`}
        >
          {formatIDR(balance)}
        </div>
        <p className="mt-2 text-xs font-semibold text-teal-700 dark:text-teal-400 leading-relaxed">
          {t(language, 'kpiBalanceSub', {
            income: formatIDR(totalIncome),
            expense: formatIDR(totalExpense),
          })}
        </p>
      </div>

      {/* Period / Month Expenses */}
      <div className="bg-(--bg-surface) border border-(--border-subtle) rounded-xl p-5 transition-colors">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-(--text-secondary)">
            {t(language, 'kpiMonthlyExpense')}
          </span>
          <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 flex items-center justify-center">
            <ArrowDownRight className="w-4 h-4" />
          </span>
        </div>
        <div className="mt-2.5 text-2xl font-extrabold tracking-tight tabular-nums text-(--text-primary)">
          {formatIDR(monthlyExpense)}
        </div>
        <p className="mt-2 text-xs font-semibold text-(--text-secondary)">
          {spendRatio !== null
            ? t(language, 'kpiMonthlyExpenseSub', { pct: spendRatio })
            : t(language, 'kpiMonthlyExpenseNoIncome')}
        </p>
      </div>

      {/* Normalized Monthly Subscription Burden */}
      <div className="bg-(--bg-surface) border border-(--border-subtle) rounded-xl p-5 transition-colors">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-(--text-secondary)">
            {t(language, 'kpiSubBurden')}
          </span>
          <span className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 flex items-center justify-center">
            <CalendarClock className="w-4 h-4" />
          </span>
        </div>
        <div className="mt-2.5 text-2xl font-extrabold tracking-tight tabular-nums text-(--text-primary)">
          {formatIDR(monthlySubBurden)}
        </div>
        <p className="mt-2 text-xs font-semibold text-(--text-secondary)">
          {t(language, 'kpiSubBurdenSub', { count: activeSubCount })}
        </p>
      </div>

      {/* Upcoming Bills <= 7 Days */}
      <button
        type="button"
        onClick={onJumpToUpcoming}
        className={`text-left bg-(--bg-surface) border rounded-xl p-5 transition-colors cursor-pointer ${
          upcomingCount > 0
            ? 'border-amber-300 dark:border-amber-700/70 hover:border-amber-400'
            : 'border-(--border-subtle) hover:border-teal-400'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-(--text-secondary)">
            {t(language, 'kpiUpcomingBills')}
          </span>
          <span
            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              upcomingCount > 0
                ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
                : 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
            }`}
          >
            <BellRing className="w-4 h-4" />
          </span>
        </div>
        <div
          className={`mt-2.5 text-2xl font-extrabold tracking-tight tabular-nums ${
            upcomingCount > 0
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-(--text-primary)'
          }`}
        >
          {upcomingCount > 0
            ? t(language, 'kpiUpcomingCount', { count: upcomingCount })
            : t(language, 'kpiUpcomingNone')}
        </div>
        <p
          className={`mt-2 text-xs font-semibold ${
            upcomingCount > 0
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-(--text-secondary)'
          }`}
        >
          {upcomingCount > 0
            ? t(language, 'kpiUpcomingSub', { total: formatIDR(upcomingTotal) })
            : t(language, 'kpiUpcomingSafeSub')}
        </p>
      </button>
    </section>
  );
}
