import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_BUDGET_LIMITS } from '../data/categories';
import { createDemoSeedData } from '../data/demoData';
import {
  AppExportPayload,
  BudgetLimits,
  Language,
  Subscription,
  Theme,
  Transaction,
} from '../types/finance';
import { addCycleToDate, createId, getTodayISO } from '../utils/finance';
import { importPayloadSchema } from '../utils/schemas';

const KEYS = {
  tx: 'fintrack_transactions',
  sub: 'fintrack_subscriptions',
  budget: 'fintrack_budgets',
  theme: 'fintrack_theme',
  lang: 'fintrack_lang',
  demo: 'fintrack_is_demo',
} as const;

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useFinanceStore() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = readJSON<Transaction[]>(KEYS.tx, []);
    if (saved.length === 0 && typeof window !== 'undefined' && window.location.search.includes('demo=1')) {
      return createDemoSeedData().transactions;
    }
    return saved;
  });
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => {
    const saved = readJSON<Subscription[]>(KEYS.sub, []);
    if (saved.length === 0 && typeof window !== 'undefined' && window.location.search.includes('demo=1')) {
      return createDemoSeedData().subscriptions;
    }
    return saved;
  });
  const [budgetLimits, setBudgetLimits] = useState<BudgetLimits>(() => {
    const saved = readJSON<BudgetLimits | null>(KEYS.budget, null);
    if (!saved && typeof window !== 'undefined' && window.location.search.includes('demo=1')) {
      return createDemoSeedData().budgetLimits;
    }
    return saved ?? DEFAULT_BUDGET_LIMITS;
  });
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    const saved = readJSON<boolean>(KEYS.demo, false);
    if (!saved && typeof window !== 'undefined' && window.location.search.includes('demo=1')) {
      return true;
    }
    return saved;
  });
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(KEYS.lang);
    return saved === 'en' ? 'en' : 'id';
  });
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem(KEYS.theme);
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    localStorage.setItem(KEYS.tx, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(KEYS.sub, JSON.stringify(subscriptions));
  }, [subscriptions]);

  useEffect(() => {
    localStorage.setItem(KEYS.budget, JSON.stringify(budgetLimits));
  }, [budgetLimits]);

  useEffect(() => {
    localStorage.setItem(KEYS.demo, JSON.stringify(isDemoMode));
  }, [isDemoMode]);

  useEffect(() => {
    localStorage.setItem(KEYS.lang, language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem(KEYS.theme, theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const addTransaction = useCallback((input: Omit<Transaction, 'id'>) => {
    const created: Transaction = { ...input, id: createId('tx') };
    setTransactions((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateTransaction = useCallback((id: string, input: Omit<Transaction, 'id'>) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, ...input } : tx))
    );
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  const addSubscription = useCallback((input: Omit<Subscription, 'id'>) => {
    const created: Subscription = { ...input, id: createId('sub') };
    setSubscriptions((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateSubscription = useCallback((id: string, input: Omit<Subscription, 'id'>) => {
    setSubscriptions((prev) =>
      prev.map((sub) => (sub.id === id ? { ...sub, ...input } : sub))
    );
  }, []);

  const deleteSubscription = useCallback((id: string) => {
    setSubscriptions((prev) => prev.filter((sub) => sub.id !== id));
  }, []);

  const toggleSubscriptionStatus = useCallback((id: string) => {
    setSubscriptions((prev) =>
      prev.map((sub) =>
        sub.id === id
          ? { ...sub, status: sub.status === 'active' ? 'paused' : 'active' }
          : sub
      )
    );
  }, []);

  const markSubscriptionPaid = useCallback(
    (id: string): { name: string; nextBillingDate: string } | null => {
      const target = subscriptions.find((s) => s.id === id);
      if (!target) return null;

      const nextBillingDate = addCycleToDate(target.nextBillingDate, target.billingCycle);
      setSubscriptions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, nextBillingDate } : s))
      );

      const newTx: Transaction = {
        id: createId('tx'),
        title: target.name,
        amount: target.amount,
        type: 'expense',
        category: target.category,
        date: getTodayISO(),
        isFromSubscription: true,
        notes:
          language === 'id'
            ? `Pembayaran otomatis langganan (${target.billingCycle})`
            : `Auto-logged subscription payment (${target.billingCycle})`,
      };
      setTransactions((prev) => [newTx, ...prev]);

      return { name: target.name, nextBillingDate };
    },
    [subscriptions, language]
  );

  const updateBudgetLimit = useCallback((category: string, limit: number) => {
    setBudgetLimits((prev) => ({
      ...prev,
      [category]: Math.max(0, Math.round(limit)),
    }));
  }, []);

  const loadDemoData = useCallback(() => {
    const seed = createDemoSeedData();
    setTransactions(seed.transactions);
    setSubscriptions(seed.subscriptions);
    setBudgetLimits(seed.budgetLimits);
    setIsDemoMode(true);
  }, []);

  const resetAllData = useCallback(() => {
    setTransactions([]);
    setSubscriptions([]);
    setBudgetLimits(DEFAULT_BUDGET_LIMITS);
    setIsDemoMode(false);
  }, []);

  const exportJSONPayload = useCallback((): string => {
    const payload: AppExportPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      transactions,
      subscriptions,
      budgetLimits,
    };
    return JSON.stringify(payload, null, 2);
  }, [transactions, subscriptions, budgetLimits]);

  const importJSONPayload = useCallback((rawText: string) => {
    const parsed = JSON.parse(rawText);
    const validated = importPayloadSchema.parse(parsed);
    setTransactions(validated.transactions);
    setSubscriptions(validated.subscriptions);
    if (validated.budgetLimits) {
      setBudgetLimits((prev) => ({ ...prev, ...validated.budgetLimits }));
    }
    setIsDemoMode(false);
    return {
      txCount: validated.transactions.length,
      subCount: validated.subscriptions.length,
    };
  }, []);

  return {
    transactions,
    subscriptions,
    budgetLimits,
    isDemoMode,
    language,
    theme,
    setLanguage,
    setTheme,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    toggleSubscriptionStatus,
    markSubscriptionPaid,
    updateBudgetLimit,
    loadDemoData,
    resetAllData,
    exportJSONPayload,
    importJSONPayload,
  };
}
