import {
  ArrowUpDown,
  Pencil,
  Plus,
  Repeat,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORIES, getCategoryLabel } from '../data/categories';
import { t } from '../i18n/translations';
import { Language, SortOption, Transaction, TransactionType } from '../types/finance';
import { formatIDR, formatReadableDate } from '../utils/finance';

interface TransactionsSectionProps {
  transactions: Transaction[];
  selectedMonth: string; // 'all' or 'YYYY-MM'
  mode: 'recent' | 'full';
  language: Language;
  onAddClick: () => void;
  onEditClick: (tx: Transaction) => void;
  onDeleteClick: (id: string) => void;
  onViewAllClick?: () => void;
}

export function TransactionsSection({
  transactions,
  selectedMonth,
  mode,
  language,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onViewAllClick,
}: TransactionsSectionProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');

  const hasActiveFilter =
    search.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    fromDate !== '' ||
    toDate !== '';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = transactions.filter((tx) => {
      if (selectedMonth !== 'all' && !tx.date.startsWith(selectedMonth)) return false;
      if (mode === 'full') {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
        if (fromDate && tx.date < fromDate) return false;
        if (toDate && tx.date > toDate) return false;
        if (q) {
          const catLabel = getCategoryLabel(tx.category, language).toLowerCase();
          const match =
            tx.title.toLowerCase().includes(q) ||
            tx.category.toLowerCase().includes(q) ||
            catLabel.includes(q) ||
            (tx.notes ?? '').toLowerCase().includes(q);
          if (!match) return false;
        }
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'date-desc') return b.date.localeCompare(a.date);
      if (sortBy === 'date-asc') return a.date.localeCompare(b.date);
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      return a.amount - b.amount;
    });

    return mode === 'recent' ? list.slice(0, 6) : list;
  }, [
    transactions,
    selectedMonth,
    mode,
    typeFilter,
    categoryFilter,
    fromDate,
    toDate,
    search,
    sortBy,
    language,
  ]);

  const clearAllFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className="bg-(--bg-surface) border border-(--border-subtle) rounded-xl p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-extrabold text-(--text-primary)">
          {mode === 'recent'
            ? t(language, 'recentTransactions')
            : t(language, 'allTransactions')}
        </h2>

        <div className="flex items-center gap-2">
          {mode === 'recent' && onViewAllClick && (
            <button
              type="button"
              onClick={onViewAllClick}
              className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
            >
              {t(language, 'viewAll')}
            </button>
          )}
          {mode === 'full' && (
            <button
              type="button"
              onClick={onAddClick}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F3D3E] hover:bg-[#185557] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t(language, 'quickAddBtn')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Multi-Criteria Filter & Sort Bar */}
      {mode === 'full' && (
        <div className="flex flex-col gap-3 p-3.5 rounded-xl bg-(--bg-surface-muted) border border-(--border-subtle)">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="w-4 h-4 text-(--text-secondary) absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t(language, 'searchPlaceholder')}
                aria-label={t(language, 'searchPlaceholder')}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary) placeholder:text-(--text-secondary)"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
              aria-label={t(language, 'fieldType')}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
            >
              <option value="all">{t(language, 'filterAllTypes')}</option>
              <option value="income">{t(language, 'filterIncome')}</option>
              <option value="expense">{t(language, 'filterExpense')}</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label={t(language, 'fieldCategory')}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
            >
              <option value="all">{t(language, 'filterAllCategories')}</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {language === 'id' ? cat.labelId : cat.labelEn}
                </option>
              ))}
            </select>

            <div className="relative">
              <ArrowUpDown className="w-3.5 h-3.5 text-(--text-secondary) absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort transactions"
                className="w-full pl-8 pr-3 py-2 text-xs font-semibold rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
              >
                <option value="date-desc">{t(language, 'sortNewest')}</option>
                <option value="date-asc">{t(language, 'sortOldest')}</option>
                <option value="amount-desc">{t(language, 'sortHighest')}</option>
                <option value="amount-asc">{t(language, 'sortLowest')}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-(--text-secondary)">
              <span>{t(language, 'filterFromDate')}:</span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
              />
            </label>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-(--text-secondary)">
              <span>{t(language, 'filterToDate')}:</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
              />
            </label>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{t(language, 'clearFilters')}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="py-10 px-4 text-center border border-dashed border-(--border-subtle) rounded-xl flex flex-col items-center gap-3">
          <p className="text-sm font-medium text-(--text-secondary)">
            {t(language, 'noMatchingTx')}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-3.5 py-1.5 rounded-lg bg-(--bg-surface-muted) hover:bg-(--border-subtle) text-xs font-bold text-(--text-primary) cursor-pointer"
            >
              {t(language, 'clearFilters')}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-(--border-subtle) text-[11px] font-bold uppercase tracking-wider text-(--text-secondary)">
                  <th className="py-2.5 pr-3">{t(language, 'colTitle')}</th>
                  <th className="py-2.5 px-3">{t(language, 'colCategory')}</th>
                  <th className="py-2.5 px-3">{t(language, 'colDate')}</th>
                  <th className="py-2.5 px-3 text-right">{t(language, 'colAmount')}</th>
                  <th className="py-2.5 pl-3 text-right">{t(language, 'colActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-subtle)/60 text-sm">
                {filtered.map((tx) => (
                  <tr
                    key={tx.id}
                    className="group hover:bg-(--bg-surface-muted)/60 transition-colors"
                  >
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-(--text-primary)">
                          {tx.title}
                        </span>
                        {tx.isFromSubscription && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300">
                            <Repeat className="w-2.5 h-2.5" />
                            <span>{t(language, 'autoBadge')}</span>
                          </span>
                        )}
                      </div>
                      {tx.notes && (
                        <div className="text-xs text-(--text-secondary) mt-0.5 line-clamp-1">
                          {tx.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-semibold bg-(--bg-surface-muted) text-(--text-secondary)">
                        {getCategoryLabel(tx.category, language)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs font-medium text-(--text-secondary) whitespace-nowrap">
                      {formatReadableDate(tx.date, language)}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-extrabold tabular-nums whitespace-nowrap ${
                        tx.type === 'income'
                          ? 'text-teal-700 dark:text-teal-400'
                          : 'text-(--text-primary)'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatIDR(tx.amount)}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditClick(tx)}
                          aria-label={`${t(language, 'edit')} ${tx.title}`}
                          className="p-1.5 rounded-lg text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-surface-muted) cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteClick(tx.id)}
                          aria-label={`${t(language, 'delete')} ${tx.title}`}
                          className="p-1.5 rounded-lg text-(--text-secondary) hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden flex flex-col divide-y divide-(--border-subtle)">
            {filtered.map((tx) => (
              <div key={tx.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-sm text-(--text-primary)">
                      {tx.title}
                    </span>
                    {tx.isFromSubscription && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-300">
                        <Repeat className="w-2.5 h-2.5" />
                        <span>{t(language, 'autoBadge')}</span>
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-(--text-secondary) mt-1">
                    {getCategoryLabel(tx.category, language)} ·{' '}
                    {formatReadableDate(tx.date, language)}
                  </div>
                  {tx.notes && (
                    <div className="text-xs text-(--text-secondary) mt-0.5">
                      {tx.notes}
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span
                    className={`text-sm font-extrabold tabular-nums ${
                      tx.type === 'income'
                        ? 'text-teal-700 dark:text-teal-400'
                        : 'text-(--text-primary)'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatIDR(tx.amount)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditClick(tx)}
                      aria-label={t(language, 'edit')}
                      className="p-1 text-(--text-secondary) hover:text-(--text-primary)"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClick(tx.id)}
                      aria-label={t(language, 'delete')}
                      className="p-1 text-(--text-secondary) hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
