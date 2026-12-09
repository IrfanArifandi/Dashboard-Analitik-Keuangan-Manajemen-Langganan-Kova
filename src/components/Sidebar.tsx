import {
  BarChart3,
  CreditCard,
  Database,
  LayoutDashboard,
  ListOrdered,
  Moon,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react';
import { t } from '../i18n/translations';
import { ActiveTab, Language, Theme } from '../types/finance';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onQuickAdd: () => void;
  onLoadDemo: () => void;
  onOpenUtilities: () => void;
  upcomingAlertCount: number;
  language: Language;
  onToggleLanguage: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

function KovaLogo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const sizeClass = size === 'sm' ? 'w-7 h-7 rounded-md' : 'w-8 h-8 rounded-lg';
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={`${sizeClass} shrink-0 ring-1 ring-[#1E6A6D]`}
    >
      <rect width="32" height="32" rx="8" fill="#0F3D3E" />
      <path
        d="M8 21L14 15L18 18L24 10"
        stroke="#14B8A6"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="24" cy="10" r="2.5" fill="#F59E0B" />
    </svg>
  );
}

export function Sidebar({
  activeTab,
  onSelectTab,
  onQuickAdd,
  onLoadDemo,
  onOpenUtilities,
  upcomingAlertCount,
  language,
  onToggleLanguage,
  theme,
  onToggleTheme,
}: SidebarProps) {
  const navItems: { id: ActiveTab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: t(language, 'navOverview'), icon: LayoutDashboard },
    { id: 'transactions', label: t(language, 'navTransactions'), icon: ListOrdered },
    {
      id: 'subscriptions',
      label: t(language, 'navSubscriptions'),
      icon: CreditCard,
      badge: upcomingAlertCount > 0 ? upcomingAlertCount : undefined,
    },
    { id: 'analytics', label: t(language, 'navAnalytics'), icon: BarChart3 },
  ];

  return (
    <>
      {/* Desktop Left Navigation Rail */}
      <aside
        aria-label="Primary Navigation"
        className="hidden lg:block lg:w-64 lg:shrink-0 bg-[#0F3D3E] dark:bg-[#082425] text-[#E6F2F1] border-r border-[#185557]/60"
      >
        <div className="sticky top-0 h-screen p-5 flex flex-col justify-between overflow-y-auto">
        <div>
          <div className="flex items-center gap-2.5 px-1">
            <KovaLogo size="md" />
            <div>
              <div className="text-lg font-extrabold tracking-tight text-white leading-tight">
                {t(language, 'appName')}
              </div>
              <div className="text-xs text-[#99C2C0] font-medium">
                {t(language, 'appSubtitle')}
              </div>
            </div>
          </div>

          <button
            id="primary-cta"
            type="button"
            onClick={onQuickAdd}
            className="mt-6 w-full flex items-center justify-center gap-2 bg-[#14B8A6] hover:bg-[#2DD4BF] active:scale-[0.99] text-[#082626] font-extrabold text-sm py-2.5 px-4 rounded-xl transition-colors duration-150 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{t(language, 'quickAddBtn')}</span>
          </button>

          <nav className="mt-6 flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors duration-150 cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#185557] text-white shadow-sm'
                      : 'text-[#B8D6D4] hover:bg-[#185557]/55 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-400 text-[#111B1B] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2.5 pt-4 border-t border-[#185557]">
          <button
            type="button"
            onClick={onLoadDemo}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#185557] hover:bg-[#1E6A6D] text-white text-xs font-bold transition-colors duration-150 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#5EEAD4]" />
            <span>{t(language, 'loadDemoBtn')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenUtilities}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#246A6C] hover:bg-[#185557]/60 text-[#D1E8E6] text-xs font-semibold transition-colors duration-150 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span>{t(language, 'exportCsv')} / JSON</span>
          </button>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label="Toggle Language"
              className="px-2.5 py-2 rounded-lg bg-[#0B2D2E] hover:bg-[#185557] text-xs font-bold text-[#D1E8E6] transition-colors cursor-pointer"
            >
              {language === 'id' ? 'ID → EN' : 'EN → ID'}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle Theme"
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#0B2D2E] hover:bg-[#185557] text-xs font-bold text-[#D1E8E6] transition-colors cursor-pointer"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>{t(language, 'darkMode')}</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                  <span>{t(language, 'lightMode')}</span>
                </>
              )}
            </button>
          </div>
        </div>
        </div>
      </aside>

      {/* Mobile Sticky Header + Tabs */}
      <div className="lg:hidden sticky top-0 z-30">
        <header className="bg-[#0F3D3E] dark:bg-[#082425] text-white px-4 py-3 flex items-center justify-between border-b border-[#185557]">
          <div className="flex items-center gap-2">
            <KovaLogo size="sm" />
            <span className="font-extrabold text-sm tracking-tight">
              {t(language, 'appName')}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#185557] text-[#5EEAD4] text-[11px] font-bold cursor-pointer"
              aria-label={t(language, 'loadDemoBtn')}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Demo</span>
            </button>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="px-2 py-1.5 rounded-lg bg-[#185557] text-xs font-bold cursor-pointer"
            >
              {language.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg bg-[#185557] cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-amber-300" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenUtilities}
              aria-label="Data utilities"
              className="p-2 rounded-lg bg-[#185557] cursor-pointer"
            >
              <Database className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onQuickAdd}
              aria-label={t(language, 'quickAddBtn')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#14B8A6] text-[#082626] text-xs font-extrabold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        </header>
      </div>

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-(--bg-surface) border-t border-(--border-subtle) px-1 py-1.5 grid grid-cols-4 gap-1 shadow-lg"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 px-1 py-1 rounded-lg text-[11px] font-bold leading-tight text-center transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#0F766E] dark:text-[#2DD4BF] bg-teal-50/70 dark:bg-teal-950/50'
                  : 'text-(--text-secondary)'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="absolute top-0.5 right-2 min-w-[16px] h-4 px-1 flex items-center justify-center text-[10px] font-extrabold rounded-full bg-amber-400 text-[#111B1B] tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
