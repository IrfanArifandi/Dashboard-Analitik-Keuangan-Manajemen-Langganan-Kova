import {
  CheckCircle2,
  Download,
  Plus,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CashFlowChart } from './components/CashFlowChart';
import { CategoryCharts } from './components/CategoryCharts';
import { DataUtilitiesModal } from './components/DataUtilitiesModal';
import { KpiCards } from './components/KpiCards';
import { QuickStartBanner } from './components/QuickStartBanner';
import { Sidebar } from './components/Sidebar';
import { SubscriptionModal } from './components/SubscriptionModal';
import { SubscriptionsSection } from './components/SubscriptionsSection';
import { TransactionModal } from './components/TransactionModal';
import { TransactionsSection } from './components/TransactionsSection';
import { useFinanceStore } from './hooks/useFinanceStore';
import { t } from './i18n/translations';
import { ActiveTab, Subscription, Transaction } from './types/finance';
import {
  downloadTextFile,
  exportTransactionsToCSV,
  formatMonthLabel,
  formatReadableDate,
  getDaysUntil,
  getMonthlyEquivalent,
  getTodayISO,
} from './utils/finance';

export function App() {
  const store = useFinanceStore();
  const { language, theme, transactions, subscriptions, budgetLimits } = store;

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  // Modals
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);
  const [utilitiesOpen, setUtilitiesOpen] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  const showToast = (message: string, isError = false) => {
    setToast({ message, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  };

  // Month selector options derived from transactions + current month
  const availableMonths = useMemo(() => {
    const set = new Set<string>([getTodayISO().slice(0, 7)]);
    for (const tx of transactions) {
      set.add(tx.date.slice(0, 7));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  // Scoped metrics
  const metrics = useMemo(() => {
    const currentMonthKey =
      selectedMonth === 'all' ? getTodayISO().slice(0, 7) : selectedMonth;

    let totalIncome = 0;
    let totalExpense = 0;
    let monthlyIncome = 0;
    let monthlyExpense = 0;

    for (const tx of transactions) {
      const inSelectedPeriod =
        selectedMonth === 'all' || tx.date.startsWith(selectedMonth);
      if (inSelectedPeriod) {
        if (tx.type === 'income') totalIncome += tx.amount;
        else totalExpense += tx.amount;
      }

      if (tx.date.startsWith(currentMonthKey)) {
        if (tx.type === 'income') monthlyIncome += tx.amount;
        else monthlyExpense += tx.amount;
      }
    }

    const activeSubs = subscriptions.filter((s) => s.status === 'active');
    const monthlySubBurden = activeSubs.reduce(
      (sum, sub) => sum + getMonthlyEquivalent(sub),
      0
    );

    const upcomingBills = activeSubs.filter(
      (sub) => getDaysUntil(sub.nextBillingDate) <= 7
    );
    const upcomingTotal = upcomingBills.reduce((sum, s) => sum + s.amount, 0);

    return {
      totalIncome,
      totalExpense,
      monthlyIncome,
      monthlyExpense,
      monthlySubBurden,
      activeSubCount: activeSubs.length,
      upcomingCount: upcomingBills.length,
      upcomingTotal,
    };
  }, [transactions, subscriptions, selectedMonth]);

  const handleOpenAddTx = () => {
    setEditingTx(null);
    setTxModalOpen(true);
  };

  const handleOpenEditTx = (tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  const handleSubmitTx = (values: Omit<Transaction, 'id'>) => {
    if (editingTx) {
      store.updateTransaction(editingTx.id, values);
    } else {
      store.addTransaction(values);
    }
    showToast(t(language, 'txSavedToast'));
  };

  const handleDeleteTx = (id: string) => {
    store.deleteTransaction(id);
    showToast(t(language, 'txDeletedToast'));
  };

  const handleOpenAddSub = () => {
    setEditingSub(null);
    setSubModalOpen(true);
  };

  const handleOpenEditSub = (sub: Subscription) => {
    setEditingSub(sub);
    setSubModalOpen(true);
  };

  const handleSubmitSub = (values: Omit<Subscription, 'id'>) => {
    if (editingSub) {
      store.updateSubscription(editingSub.id, values);
    } else {
      store.addSubscription(values);
    }
    showToast(t(language, 'subSavedToast'));
  };

  const handleDeleteSub = (id: string) => {
    store.deleteSubscription(id);
    showToast(t(language, 'subDeletedToast'));
  };

  const handleMarkSubPaid = (id: string) => {
    const res = store.markSubscriptionPaid(id);
    if (res) {
      showToast(
        t(language, 'subPaidToast', {
          name: res.name,
          nextDate: formatReadableDate(res.nextBillingDate, language),
        })
      );
    }
  };

  const handleLoadDemo = () => {
    store.loadDemoData();
    setSelectedMonth('all');
    showToast(t(language, 'demoLoadedToast'));
  };

  const handleExportCSV = () => {
    const csv = exportTransactionsToCSV(transactions);
    downloadTextFile(`kova-transactions-${getTodayISO()}.csv`, csv, 'text/csv;charset=utf-8;');
  };

  const handleExportJSON = () => {
    const json = store.exportJSONPayload();
    downloadTextFile(`kova-backup-${getTodayISO()}.json`, json, 'application/json');
  };

  const handleImportJSON = (raw: string) => {
    try {
      const res = store.importJSONPayload(raw);
      showToast(
        t(language, 'importSuccess', { tx: res.txCount, sub: res.subCount })
      );
      setUtilitiesOpen(false);
    } catch {
      showToast(t(language, 'importError'), true);
    }
  };

  const handleResetAll = () => {
    store.resetAllData();
    setSelectedMonth('all');
    showToast(t(language, 'resetDoneToast'));
  };

  const pageTitle =
    activeTab === 'overview'
      ? t(language, 'navOverview')
      : activeTab === 'transactions'
      ? t(language, 'navTransactions')
      : activeTab === 'subscriptions'
      ? t(language, 'navSubscriptions')
      : t(language, 'navAnalytics');

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-(--bg-canvas) text-(--text-primary)">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onQuickAdd={handleOpenAddTx}
        onLoadDemo={handleLoadDemo}
        onOpenUtilities={() => setUtilitiesOpen(true)}
        upcomingAlertCount={metrics.upcomingCount}
        language={language}
        onToggleLanguage={() => store.setLanguage(language === 'id' ? 'en' : 'id')}
        theme={theme}
        onToggleTheme={() => store.setTheme(theme === 'light' ? 'dark' : 'light')}
      />

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-24 lg:pb-10 flex flex-col gap-5 max-w-[1400px]">
        {/* Top Workspace Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-(--text-primary)">
              {pageTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs font-bold text-(--text-secondary) bg-(--bg-surface) border border-(--border-subtle) rounded-lg px-3 py-1.5">
              <span>{t(language, 'periodLabel')}:</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label={t(language, 'periodLabel')}
                className="bg-transparent text-(--text-primary) font-extrabold focus:outline-none cursor-pointer"
              >
                <option value="all">{t(language, 'periodAll')}</option>
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLabel(m, language)}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleExportCSV}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-(--bg-surface) border border-(--border-subtle) hover:border-teal-500 text-xs font-bold text-(--text-primary) transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>{t(language, 'exportCsv')}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenAddTx}
              className="hidden sm:inline-flex lg:hidden items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F3D3E] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t(language, 'quickAddBtn')}</span>
            </button>
          </div>
        </div>

        {/* First-time Empty State or Demo Banner */}
        <QuickStartBanner
          isEmpty={transactions.length === 0 && subscriptions.length === 0}
          isDemoMode={store.isDemoMode}
          language={language}
          onLoadDemo={handleLoadDemo}
          onQuickAdd={handleOpenAddTx}
          onResetRequest={() => setUtilitiesOpen(true)}
        />

        {/* KPI Cards always visible on Overview & Analytics */}
        {(activeTab === 'overview' || activeTab === 'analytics') && (
          <KpiCards
            totalIncome={metrics.totalIncome}
            totalExpense={metrics.totalExpense}
            monthlyExpense={metrics.monthlyExpense}
            monthlyIncome={metrics.monthlyIncome}
            monthlySubBurden={metrics.monthlySubBurden}
            activeSubCount={metrics.activeSubCount}
            upcomingCount={metrics.upcomingCount}
            upcomingTotal={metrics.upcomingTotal}
            language={language}
            onJumpToUpcoming={() => setActiveTab('subscriptions')}
          />
        )}

        {/* OVERVIEW VIEW */}
        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              <div className="xl:col-span-7 flex flex-col gap-5">
                <CashFlowChart
                  transactions={transactions}
                  selectedMonth={selectedMonth}
                  language={language}
                  theme={theme}
                />
                <TransactionsSection
                  transactions={transactions}
                  selectedMonth={selectedMonth}
                  mode="recent"
                  language={language}
                  onAddClick={handleOpenAddTx}
                  onEditClick={handleOpenEditTx}
                  onDeleteClick={handleDeleteTx}
                  onViewAllClick={() => setActiveTab('transactions')}
                />
              </div>

              <div className="xl:col-span-5 flex flex-col gap-5">
                <SubscriptionsSection
                  subscriptions={subscriptions}
                  mode="overview"
                  language={language}
                  onAddClick={handleOpenAddSub}
                  onEditClick={handleOpenEditSub}
                  onDeleteClick={handleDeleteSub}
                  onToggleStatus={store.toggleSubscriptionStatus}
                  onMarkPaid={handleMarkSubPaid}
                  onViewAllClick={() => setActiveTab('subscriptions')}
                />
              </div>
            </div>

            <CategoryCharts
              transactions={transactions}
              budgetLimits={budgetLimits}
              selectedMonth={selectedMonth}
              language={language}
              theme={theme}
              onUpdateBudgetLimit={(cat, limit) => {
                store.updateBudgetLimit(cat, limit);
                showToast(t(language, 'budgetUpdatedToast'));
              }}
            />
          </>
        )}

        {/* TRANSACTIONS VIEW */}
        {activeTab === 'transactions' && (
          <TransactionsSection
            transactions={transactions}
            selectedMonth={selectedMonth}
            mode="full"
            language={language}
            onAddClick={handleOpenAddTx}
            onEditClick={handleOpenEditTx}
            onDeleteClick={handleDeleteTx}
          />
        )}

        {/* SUBSCRIPTIONS VIEW */}
        {activeTab === 'subscriptions' && (
          <SubscriptionsSection
            subscriptions={subscriptions}
            mode="full"
            language={language}
            onAddClick={handleOpenAddSub}
            onEditClick={handleOpenEditSub}
            onDeleteClick={handleDeleteSub}
            onToggleStatus={store.toggleSubscriptionStatus}
            onMarkPaid={handleMarkSubPaid}
          />
        )}

        {/* ANALYTICS & BUDGETS VIEW */}
        {activeTab === 'analytics' && (
          <div className="flex flex-col gap-5">
            <CashFlowChart
              transactions={transactions}
              selectedMonth={selectedMonth}
              language={language}
              theme={theme}
            />
            <CategoryCharts
              transactions={transactions}
              budgetLimits={budgetLimits}
              selectedMonth={selectedMonth}
              language={language}
              theme={theme}
              onUpdateBudgetLimit={(cat, limit) => {
                store.updateBudgetLimit(cat, limit);
                showToast(t(language, 'budgetUpdatedToast'));
              }}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      <TransactionModal
        isOpen={txModalOpen}
        editingTx={editingTx}
        language={language}
        onClose={() => setTxModalOpen(false)}
        onSubmitTx={handleSubmitTx}
      />

      <SubscriptionModal
        isOpen={subModalOpen}
        editingSub={editingSub}
        language={language}
        onClose={() => setSubModalOpen(false)}
        onSubmitSub={handleSubmitSub}
      />

      <DataUtilitiesModal
        isOpen={utilitiesOpen}
        language={language}
        onClose={() => setUtilitiesOpen(false)}
        onExportCSV={handleExportCSV}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        onLoadDemo={handleLoadDemo}
        onResetAll={handleResetAll}
      />

      {/* Live Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm px-4 py-3 rounded-xl shadow-lg border flex items-center gap-2.5 text-xs font-bold transition-all duration-150 ${
            toast.isError
              ? 'bg-red-600 text-white border-red-700'
              : 'bg-[#0F3D3E] text-white border-[#14B8A6]/40'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;
