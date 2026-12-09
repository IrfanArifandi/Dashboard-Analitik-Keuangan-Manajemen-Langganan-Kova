import { Plus, Sparkles } from 'lucide-react';
import { t } from '../i18n/translations';
import { Language } from '../types/finance';

interface QuickStartBannerProps {
  isEmpty: boolean;
  isDemoMode: boolean;
  language: Language;
  onLoadDemo: () => void;
  onQuickAdd: () => void;
  onResetRequest: () => void;
}

export function QuickStartBanner({
  isEmpty,
  isDemoMode,
  language,
  onLoadDemo,
  onQuickAdd,
  onResetRequest,
}: QuickStartBannerProps) {
  if (isEmpty) {
    return (
      <section className="bg-(--bg-surface) border border-(--border-subtle) rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="text-lg sm:text-xl font-extrabold text-(--text-primary)">
            {t(language, 'emptyTitle')}
          </h2>
          <p className="mt-2 text-sm text-(--text-secondary) leading-relaxed max-w-[65ch]">
            {t(language, 'emptyDesc')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            id="quick-demo-btn"
            type="button"
            onClick={onLoadDemo}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D3E] hover:bg-[#185557] text-white text-sm font-bold transition-colors cursor-pointer shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-[#5EEAD4]" />
            <span>{t(language, 'emptyDemoAction')}</span>
          </button>
          <button
            type="button"
            onClick={onQuickAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14B8A6] hover:bg-[#0D9488] text-[#082626] hover:text-white text-sm font-extrabold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{t(language, 'emptyAddAction')}</span>
          </button>
        </div>
      </section>
    );
  }

  if (isDemoMode) {
    return (
      <div className="bg-teal-50/80 dark:bg-teal-950/35 border border-teal-200 dark:border-teal-800/60 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-semibold text-teal-900 dark:text-teal-200 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
          <span>{t(language, 'demoLoadedBanner')}</span>
        </span>
        <button
          type="button"
          onClick={onResetRequest}
          className="font-bold text-teal-800 dark:text-teal-300 hover:underline cursor-pointer"
        >
          {t(language, 'resetData')}
        </button>
      </div>
    );
  }

  return null;
}
