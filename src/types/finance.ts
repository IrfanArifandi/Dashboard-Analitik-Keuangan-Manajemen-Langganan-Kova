export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // Format ISO: YYYY-MM-DD
  notes?: string;
  isFromSubscription?: boolean;
}

export type BillingCycle = 'weekly' | 'monthly' | 'yearly';
export type SubscriptionStatus = 'active' | 'paused';

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingCycle: BillingCycle;
  nextBillingDate: string; // Format ISO: YYYY-MM-DD
  category: string;
  status: SubscriptionStatus;
}

export type BudgetLimits = Record<string, number>;

export type Language = 'id' | 'en';
export type Theme = 'light' | 'dark';
export type ActiveTab = 'overview' | 'transactions' | 'subscriptions' | 'analytics';
export type SortOption = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export interface AppExportPayload {
  version: number;
  exportedAt: string;
  transactions: Transaction[];
  subscriptions: Subscription[];
  budgetLimits: BudgetLimits;
}
