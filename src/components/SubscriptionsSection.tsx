import {
  CheckCircle2,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { useMemo } from 'react';
import { getCategoryLabel } from '../data/categories';
import { t } from '../i18n/translations';
import { BillingCycle, Language, Subscription } from '../types/finance';
import {
  formatIDR,
  formatReadableDate,
  getDaysUntil,
  getDueStatus,
  getMonthlyEquivalent,
} from '../utils/finance';

interface SubscriptionsSectionProps {
  subscriptions: Subscription[];
  mode: 'overview' | 'full';
  language: Language;
  onAddClick: () => void;
  onEditClick: (sub: Subscription) => void;
  onDeleteClick: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onMarkPaid: (id: string) => void;
  onViewAllClick?: () => void;
}

function cycleLabel(cycle: BillingCycle, lang: Language): string {
  if (cycle === 'weekly') return t(lang, 'cycleWeekly');
  if (cycle === 'monthly') return t(lang, 'cycleMonthly');
  return t(lang, 'cycleYearly');
}

export function SubscriptionsSection({
  subscriptions,
  mode,
  language,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onToggleStatus,
  onMarkPaid,
  onViewAllClick,
}: SubscriptionsSectionProps) {
  const { activeSorted, pausedList } = useMemo(() => {
    const active = subscriptions
      .filter((s) => s.status === 'active')
      .sort((a, b) => a.nextBillingDate.localeCompare(b.nextBillingDate));
    const paused = subscriptions
      .filter((s) => s.status === 'paused')
      .sort((a, b) => a.name.localeCompare(b.name));
    return { activeSorted: active, pausedList: paused };
  }, [subscriptions]);

  const visibleActive = mode === 'overview' ? activeSorted.slice(0, 5) : activeSorted;

  const renderBadge = (sub: Subscription) => {
    const status = getDueStatus(sub);
    const days = getDaysUntil(sub.nextBillingDate);

    if (status === 'paused') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {t(language, 'badgePaused')}
        </span>
      );
    }
    if (status === 'overdue') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300">
          {t(language, 'badgeOverdue')}
        </span>
      );
    }
    if (status === 'due-soon') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
          {days === 0
            ? t(language, 'badgeDueToday')
            : t(language, 'badgeDueSoon', { days })}
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
        {t(language, 'badgeSafe', { days })}
      </span>
    );
  };

  const renderSubRow = (sub: Subscription) => {
    const monthlyEq = getMonthlyEquivalent(sub);

    return (
      <div
        key={sub.id}
        className="p-3.5 rounded-xl border border-(--border-subtle) bg-(--bg-surface-muted)/55 hover:border-teal-400/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold text-sm text-(--text-primary)">
              {sub.name}
            </span>
            {renderBadge(sub)}
          </div>
          <div className="mt-1.5 flex flex-col gap-0.5 text-xs text-(--text-secondary) tabular-nums">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-bold text-(--text-primary)">
                {formatIDR(sub.amount)}
              </span>
              <span>/ {cycleLabel(sub.billingCycle, language)}</span>
              {sub.billingCycle !== 'monthly' && (
                <span className="text-teal-700 dark:text-teal-400 font-semibold">
                  ({t(language, 'monthlyEq', { amt: formatIDR(monthlyEq) })})
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{formatReadableDate(sub.nextBillingDate, language)}</span>
              {mode === 'full' && (
                <span className="px-1.5 py-0.5 rounded bg-(--bg-surface) border border-(--border-subtle) text-[11px] font-semibold">
                  {getCategoryLabel(sub.category, language)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {sub.status === 'active' && (
            <button
              type="button"
              onClick={() => onMarkPaid(sub.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F3D3E] hover:bg-[#185557] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>{t(language, 'markPaidBtn')}</span>
            </button>
          )}

          {mode === 'full' && (
            <>
              <button
                type="button"
                onClick={() => onToggleStatus(sub.id)}
                title={
                  sub.status === 'active'
                    ? t(language, 'pauseBtn')
                    : t(language, 'resumeBtn')
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-surface-muted) text-xs font-semibold text-(--text-secondary) cursor-pointer"
              >
                {sub.status === 'active' ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>{t(language, 'pauseBtn')}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-teal-600" />
                    <span>{t(language, 'resumeBtn')}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onEditClick(sub)}
                aria-label={`${t(language, 'edit')} ${sub.name}`}
                className="p-1.5 rounded-lg text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-surface-muted) cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteClick(sub.id)}
                aria-label={`${t(language, 'delete')} ${sub.name}`}
                className="p-1.5 rounded-lg text-(--text-secondary) hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-(--bg-surface) border border-(--border-subtle) rounded-xl p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-(--text-primary)">
          {mode === 'overview'
            ? t(language, 'upcomingTitle')
            : t(language, 'activeSubsTitle')}
        </h2>
        <div className="flex items-center gap-2">
          {mode === 'overview' && onViewAllClick && (
            <button
              type="button"
              onClick={onViewAllClick}
              className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
            >
              {t(language, 'viewAll')}
            </button>
          )}
          {subscriptions.length > 0 && (
            <button
              type="button"
              onClick={onAddClick}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#14B8A6] hover:bg-[#0D9488] text-[#082626] hover:text-white text-xs font-extrabold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{t(language, 'addSubBtn')}</span>
            </button>
          )}
        </div>
      </div>

      {subscriptions.length === 0 ? (
        <div className="py-8 px-4 text-center border border-dashed border-(--border-subtle) rounded-xl flex flex-col items-center gap-3">
          <p className="text-sm font-bold text-(--text-primary)">
            {t(language, 'emptySubTitle')}
          </p>
          <p className="text-xs text-(--text-secondary) max-w-md">
            {t(language, 'emptySubDesc')}
          </p>
          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F3D3E] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t(language, 'emptySubAction')}</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {visibleActive.map(renderSubRow)}

          {mode === 'full' && pausedList.length > 0 && (
            <div className="mt-4 pt-4 border-t border-(--border-subtle) flex flex-col gap-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                {t(language, 'pausedSubsTitle')} ({pausedList.length})
              </h3>
              {pausedList.map(renderSubRow)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
