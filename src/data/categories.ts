import { BudgetLimits, Language, TransactionType } from '../types/finance';

export interface CategoryMeta {
  id: string;
  labelId: string;
  labelEn: string;
  type: TransactionType | 'both';
  color: string;
  defaultLimit: number;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'Makan',
    labelId: 'Makan & Minum',
    labelEn: 'Food & Dining',
    type: 'expense',
    color: '#0D9488',
    defaultLimit: 1500000,
  },
  {
    id: 'Transportasi',
    labelId: 'Transportasi',
    labelEn: 'Transportation',
    type: 'expense',
    color: '#0284C7',
    defaultLimit: 600000,
  },
  {
    id: 'Tagihan',
    labelId: 'Tagihan & Utilitas',
    labelEn: 'Bills & Utilities',
    type: 'expense',
    color: '#D97706',
    defaultLimit: 1000000,
  },
  {
    id: 'Langganan',
    labelId: 'Langganan Digital',
    labelEn: 'Subscriptions',
    type: 'expense',
    color: '#7C3AED',
    defaultLimit: 500000,
  },
  {
    id: 'Hiburan',
    labelId: 'Hiburan & Gaya Hidup',
    labelEn: 'Entertainment',
    type: 'expense',
    color: '#E11D48',
    defaultLimit: 500000,
  },
  {
    id: 'Pendidikan',
    labelId: 'Pendidikan & Produktivitas',
    labelEn: 'Education & Work',
    type: 'expense',
    color: '#059669',
    defaultLimit: 750000,
  },
  {
    id: 'Belanja',
    labelId: 'Belanja & Kebutuhan',
    labelEn: 'Shopping & Supplies',
    type: 'expense',
    color: '#EA580C',
    defaultLimit: 800000,
  },
  {
    id: 'Gaji',
    labelId: 'Gaji & Honor',
    labelEn: 'Salary & Income',
    type: 'income',
    color: '#15803D',
    defaultLimit: 0,
  },
  {
    id: 'Freelance',
    labelId: 'Proyek Freelance',
    labelEn: 'Freelance Project',
    type: 'income',
    color: '#0F766E',
    defaultLimit: 0,
  },
  {
    id: 'Uang Saku',
    labelId: 'Uang Saku / Beasiswa',
    labelEn: 'Allowance / Scholarship',
    type: 'income',
    color: '#0369A1',
    defaultLimit: 0,
  },
  {
    id: 'Lainnya',
    labelId: 'Lainnya',
    labelEn: 'Others',
    type: 'both',
    color: '#64748B',
    defaultLimit: 400000,
  },
];

export const DEFAULT_BUDGET_LIMITS: BudgetLimits = CATEGORIES.reduce<BudgetLimits>(
  (acc, cat) => {
    if (cat.defaultLimit > 0) {
      acc[cat.id] = cat.defaultLimit;
    }
    return acc;
  },
  {}
);

export function getCategoryLabel(categoryId: string, lang: Language): string {
  const found = CATEGORIES.find((c) => c.id === categoryId);
  if (!found) return categoryId;
  return lang === 'id' ? found.labelId : found.labelEn;
}

export function getCategoryColor(categoryId: string): string {
  return CATEGORIES.find((c) => c.id === categoryId)?.color ?? '#64748B';
}

export function getCategoriesForType(type: TransactionType): CategoryMeta[] {
  return CATEGORIES.filter((c) => c.type === type || c.type === 'both');
}
