import { Check, Pencil, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  CATEGORIES,
  getCategoryColor,
  getCategoryLabel,
} from '../data/categories';
import { t } from '../i18n/translations';
import { BudgetLimits, Language, Theme, Transaction } from '../types/finance';
import { formatIDR, getTodayISO } from '../utils/finance';

interface CategoryChartsProps {
  transactions: Transaction[];
  budgetLimits: BudgetLimits;
  selectedMonth: string; // 'all' or 'YYYY-MM'
  language: Language;
  theme: Theme;
  onUpdateBudgetLimit: (category: string, limit: number) => void;
}

export function CategoryCharts({
  transactions,
  budgetLimits,
  selectedMonth,
  language,
  theme,
  onUpdateBudgetLimit,
}: CategoryChartsProps) {
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [draftLimit, setDraftLimit] = useState<string>('');

  const scopedExpenses = useMemo(() => {
    return transactions.filter((tx) => {
      if (tx.type !== 'expense') return false;
      if (selectedMonth !== 'all' && !tx.date.startsWith(selectedMonth)) return false;
      return true;
    });
  }, [transactions, selectedMonth]);

  const categoryDistribution = useMemo(() => {
    const totals = new Map<string, number>();
    let grandTotal = 0;
    for (const tx of scopedExpenses) {
      totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
      grandTotal += tx.amount;
    }

    return Array.from(totals.entries())
      .map(([category, amount]) => ({
        category,
        name: getCategoryLabel(category, language),
        value: amount,
        percent: grandTotal > 0 ? Math.round((amount / grandTotal) * 100) : 0,
        color: getCategoryColor(category),
      }))
      .sort((a, b) => b.value - a.value);
  }, [scopedExpenses, language]);

  // Budget progress uses current month expenses when 'all' is selected so monthly limits stay accurate
  const budgetMonthExpenses = useMemo(() => {
    const targetMonth =
      selectedMonth === 'all'
        ? getTodayISO().slice(0, 7)
        : selectedMonth;
    const totals = new Map<string, number>();
    for (const tx of transactions) {
      if (tx.type === 'expense' && tx.date.startsWith(targetMonth)) {
        totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
      }
    }
    return totals;
  }, [transactions, selectedMonth]);

  const expenseCategories = useMemo(
    () => CATEGORIES.filter((c) => c.type === 'expense' || c.type === 'both'),
    []
  );

  const startEdit = (category: string, currentLimit: number) => {
    setEditingCat(category);
    setDraftLimit(String(currentLimit));
  };

  const commitEdit = (category: string) => {
    const parsed = Number(draftLimit.replace(/[^\d]/g, ''));
    if (!Number.isNaN(parsed) && parsed > 0) {
      onUpdateBudgetLimit(category, parsed);
    }
    setEditingCat(null);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
      {/* Donut Chart: Expense Distribution */}
      <div className="bg-(--bg-surface) border border-(--border-subtle) rounded-xl p-5 flex flex-col gap-4">
        <h2 className="text-base font-extrabold text-(--text-primary)">
          {t(language, 'categoryDistTitle')}
        </h2>

        {categoryDistribution.length === 0 ? (
          <div className="h-60 flex items-center justify-center text-sm text-(--text-secondary) border border-dashed border-(--border-subtle) rounded-xl">
            {t(language, 'noExpenseData')}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="h-56 w-full sm:col-span-5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {categoryDistribution.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#132020' : '#FFFFFF',
                      borderColor: theme === 'dark' ? '#233838' : '#DCE4E2',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                    formatter={(value: number) => formatIDR(value)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="sm:col-span-7 flex flex-col gap-2.5 max-h-56 overflow-y-auto pr-1">
              {categoryDistribution.map((item) => (
                <div
                  key={item.category}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-(--text-primary)">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="font-bold text-(--text-primary)">
                      {formatIDR(item.value)}
                    </span>
                    <span className="text-(--text-secondary) w-9 text-right">
                      {item.percent}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Budget Limit Progress Bars (Editable) */}
      <div className="bg-(--bg-surface) border border-(--border-subtle) rounded-xl p-5 flex flex-col gap-4">
        <div>
          <h2 className="text-base font-extrabold text-(--text-primary)">
            {t(language, 'budgetLimitTitle')}
          </h2>
          <p className="text-xs text-(--text-secondary) mt-0.5">
            {t(language, 'budgetEditHint')}
          </p>
        </div>

        <div className="flex flex-col gap-3.5">
          {expenseCategories.map((cat) => {
            const used = budgetMonthExpenses.get(cat.id) ?? 0;
            const limit = budgetLimits[cat.id] ?? cat.defaultLimit ?? 500000;
            const ratio = limit > 0 ? (used / limit) * 100 : 0;
            const clampedWidth = Math.min(100, Math.round(ratio));

            let barColor = 'bg-emerald-600 dark:bg-emerald-500';
            let statusTextColor = 'text-emerald-700 dark:text-emerald-400';
            if (ratio > 90) {
              barColor = 'bg-red-600 dark:bg-red-500';
              statusTextColor = 'text-red-600 dark:text-red-400';
            } else if (ratio >= 75) {
              barColor = 'bg-amber-500';
              statusTextColor = 'text-amber-700 dark:text-amber-400';
            }

            const isEditing = editingCat === cat.id;

            return (
              <div key={cat.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-(--text-primary)">
                    {getCategoryLabel(cat.id, language)}
                  </span>
                  <div className="flex items-center gap-2 tabular-nums">
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={draftLimit}
                          onChange={(e) => setDraftLimit(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(cat.id);
                            if (e.key === 'Escape') setEditingCat(null);
                          }}
                          aria-label={`Limit for ${cat.id}`}
                          className="w-28 px-2 py-0.5 text-xs rounded border border-teal-500 bg-(--bg-surface) text-(--text-primary)"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => commitEdit(cat.id)}
                          aria-label={t(language, 'save')}
                          className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 rounded cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCat(null)}
                          aria-label={t(language, 'cancel')}
                          className="p-1 text-(--text-secondary) hover:bg-(--bg-surface-muted) rounded cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className={`font-bold ${statusTextColor}`}>
                          {Math.round(ratio)}%
                        </span>
                        <span className="text-(--text-secondary)">
                          {formatIDR(used)} /{' '}
                          <button
                            type="button"
                            onClick={() => startEdit(cat.id, limit)}
                            title={t(language, 'budgetEditBtn')}
                            className="inline-flex items-center gap-1 font-bold text-(--text-primary) hover:text-teal-600 dark:hover:text-teal-400 underline decoration-dotted underline-offset-4 cursor-pointer"
                          >
                            <span>{formatIDR(limit)}</span>
                            <Pencil className="w-3 h-3 opacity-60" />
                          </button>
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-(--bg-surface-muted) overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                    style={{ width: `${clampedWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
