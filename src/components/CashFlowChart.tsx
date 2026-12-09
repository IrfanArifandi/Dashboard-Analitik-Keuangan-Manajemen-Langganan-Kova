import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { t } from '../i18n/translations';
import { Language, Theme, Transaction } from '../types/finance';
import {
  formatCompactIDR,
  formatIDR,
  formatShortMonthLabel,
} from '../utils/finance';

interface CashFlowChartProps {
  transactions: Transaction[];
  selectedMonth: string; // 'all' or 'YYYY-MM'
  language: Language;
  theme: Theme;
}

export function CashFlowChart({
  transactions,
  selectedMonth,
  language,
  theme,
}: CashFlowChartProps) {
  const [granularity, setGranularity] = useState<'monthly' | 'daily'>(() =>
    selectedMonth === 'all' ? 'monthly' : 'daily'
  );

  const chartData = useMemo(() => {
    if (transactions.length === 0) return [];

    if (granularity === 'monthly') {
      const grouped = new Map<string, { key: string; income: number; expense: number }>();
      for (const tx of transactions) {
        const monthKey = tx.date.slice(0, 7);
        const existing = grouped.get(monthKey) ?? { key: monthKey, income: 0, expense: 0 };
        if (tx.type === 'income') existing.income += tx.amount;
        else existing.expense += tx.amount;
        grouped.set(monthKey, existing);
      }
      return Array.from(grouped.values())
        .sort((a, b) => a.key.localeCompare(b.key))
        .slice(-6)
        .map((row) => ({
          label: formatShortMonthLabel(row.key, language),
          income: row.income,
          expense: row.expense,
        }));
    }

    // Daily mode: scoped to selectedMonth if chosen, or latest 14 active days
    const scoped =
      selectedMonth === 'all'
        ? transactions
        : transactions.filter((tx) => tx.date.startsWith(selectedMonth));

    const grouped = new Map<string, { key: string; income: number; expense: number }>();
    for (const tx of scoped) {
      const existing = grouped.get(tx.date) ?? { key: tx.date, income: 0, expense: 0 };
      if (tx.type === 'income') existing.income += tx.amount;
      else existing.expense += tx.amount;
      grouped.set(tx.date, existing);
    }

    return Array.from(grouped.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-14)
      .map((row) => ({
        label: row.key.slice(8, 10) + '/' + row.key.slice(5, 7),
        income: row.income,
        expense: row.expense,
      }));
  }, [transactions, selectedMonth, granularity, language]);

  const axisColor = theme === 'dark' ? '#98B0AE' : '#526665';
  const gridColor = theme === 'dark' ? '#233838' : '#E7ECEB';

  return (
    <div className="bg-(--bg-surface) border border-(--border-subtle) rounded-xl p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-(--text-primary)">
          {t(language, 'cashFlowChartTitle')}
        </h2>
        <div
          role="group"
          aria-label="Chart granularity"
          className="inline-flex rounded-lg bg-(--bg-surface-muted) p-0.5 border border-(--border-subtle)"
        >
          <button
            type="button"
            onClick={() => setGranularity('monthly')}
            className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              granularity === 'monthly'
                ? 'bg-(--bg-surface) text-(--text-primary) shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary)'
            }`}
          >
            {t(language, 'granularityMonthly')}
          </button>
          <button
            type="button"
            onClick={() => setGranularity('daily')}
            className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              granularity === 'daily'
                ? 'bg-(--bg-surface) text-(--text-primary) shadow-xs'
                : 'text-(--text-secondary) hover:text-(--text-primary)'
            }`}
          >
            {t(language, 'granularityDaily')}
          </button>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="h-60 flex items-center justify-center text-sm text-(--text-secondary) border border-dashed border-(--border-subtle) rounded-xl">
          {t(language, 'noExpenseData')}
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: axisColor, fontSize: 11, fontWeight: 600 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => formatCompactIDR(Number(v), language)}
                tick={{ fill: axisColor, fontSize: 11, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
                width={68}
              />
              <Tooltip
                cursor={{
                  fill: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(15,61,62,0.04)',
                }}
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#132020' : '#FFFFFF',
                  borderColor: theme === 'dark' ? '#233838' : '#DCE4E2',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
                formatter={(value: number, name: string) => [
                  formatIDR(value),
                  name === 'income' ? t(language, 'incomeLabel') : t(language, 'expenseLabel'),
                ]}
              />
              <Legend
                formatter={(value) =>
                  value === 'income' ? t(language, 'incomeLabel') : t(language, 'expenseLabel')
                }
                wrapperStyle={{ fontSize: '12px', fontWeight: 600 }}
              />
              <Bar
                dataKey="income"
                name="income"
                fill="#0D9488"
                radius={[5, 5, 0, 0]}
                maxBarSize={32}
                isAnimationActive={false}
              />
              <Bar
                dataKey="expense"
                name="expense"
                fill="#D97706"
                radius={[5, 5, 0, 0]}
                maxBarSize={32}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
