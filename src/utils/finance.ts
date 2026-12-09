import { BillingCycle, Language, Subscription, Transaction } from '../types/finance';

const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export function formatIDR(amount: number): string {
  return idrFormatter.format(Math.round(amount));
}

export function formatCompactIDR(amount: number, lang: Language): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const val = (abs / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${sign}Rp ${val}${lang === 'id' ? ' jt' : 'M'}`;
  }
  if (abs >= 1_000) {
    const val = Math.round(abs / 1_000);
    return `${sign}Rp ${val}${lang === 'id' ? ' rb' : 'K'}`;
  }
  return formatIDR(amount);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  return toISODate(new Date());
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toISODate(dt);
}

export function addCycleToDate(dateISO: string, cycle: BillingCycle): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (cycle === 'weekly') {
    const dt = new Date(y, m - 1, d + 7);
    return toISODate(dt);
  }
  if (cycle === 'monthly') {
    const targetMonth = m; // 0-indexed next month is m
    const lastDayOfTarget = new Date(y, targetMonth + 1, 0).getDate();
    const dt = new Date(y, targetMonth, Math.min(d, lastDayOfTarget));
    return toISODate(dt);
  }
  // yearly
  const lastDayOfTarget = new Date(y + 1, m, 0).getDate();
  const dt = new Date(y + 1, m - 1, Math.min(d, lastDayOfTarget));
  return toISODate(dt);
}

export function getDaysUntil(dateISO: string, referenceISO = getTodayISO()): number {
  const [y1, m1, d1] = referenceISO.split('-').map(Number);
  const [y2, m2, d2] = dateISO.split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / (1000 * 60 * 60 * 24));
}

export type DueStatus = 'overdue' | 'due-soon' | 'safe' | 'paused';

export function getDueStatus(sub: Subscription, referenceISO = getTodayISO()): DueStatus {
  if (sub.status === 'paused') return 'paused';
  const diff = getDaysUntil(sub.nextBillingDate, referenceISO);
  if (diff < 0) return 'overdue';
  if (diff <= 3) return 'due-soon';
  return 'safe';
}

export function getMonthlyEquivalent(sub: Subscription): number {
  if (sub.billingCycle === 'monthly') return sub.amount;
  if (sub.billingCycle === 'yearly') return sub.amount / 12;
  return (sub.amount * 52) / 12;
}

export function formatReadableDate(dateISO: string, lang: Language): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export function formatMonthLabel(monthKey: string, lang: Language): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

export function formatShortMonthLabel(monthKey: string, lang: Language): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
    month: 'short',
    year: '2-digit',
  }).format(dt);
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function exportTransactionsToCSV(transactions: Transaction[]): string {
  const headers = ['ID', 'Title', 'Type', 'Category', 'Amount (IDR)', 'Date', 'From Subscription', 'Notes'];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = transactions.map((t) => [
    escape(t.id),
    escape(t.title),
    escape(t.type),
    escape(t.category),
    String(t.amount),
    escape(t.date),
    t.isFromSubscription ? 'true' : 'false',
    escape(t.notes ?? ''),
  ]);
  return '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
