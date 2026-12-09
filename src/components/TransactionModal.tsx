import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { getCategoriesForType } from '../data/categories';
import { t } from '../i18n/translations';
import { Language, Transaction, TransactionType } from '../types/finance';
import { getTodayISO } from '../utils/finance';
import { createTransactionSchema } from '../utils/schemas';

interface TransactionFormValues {
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  notes?: string;
}

interface TransactionModalProps {
  isOpen: boolean;
  editingTx: Transaction | null;
  language: Language;
  onClose: () => void;
  onSubmitTx: (values: Omit<Transaction, 'id'>) => void;
}

const PRESETS = [
  { labelId: 'Makan Siang', labelEn: 'Lunch', amount: 35000, type: 'expense' as const, category: 'Makan' },
  { labelId: 'Kopi Kerja', labelEn: 'Coffee', amount: 25000, type: 'expense' as const, category: 'Makan' },
  { labelId: 'Transportasi', labelEn: 'Commute', amount: 20000, type: 'expense' as const, category: 'Transportasi' },
  { labelId: 'Honor Freelance', labelEn: 'Freelance Fee', amount: 1500000, type: 'income' as const, category: 'Freelance' },
];

export function TransactionModal({
  isOpen,
  editingTx,
  language,
  onClose,
  onSubmitTx,
}: TransactionModalProps) {
  const schema = createTransactionSchema({
    titleReq: t(language, 'valTitleReq'),
    amountPos: t(language, 'valAmountPos'),
    dateReq: t(language, 'valDateReq'),
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      amount: 0,
      type: 'expense',
      category: 'Makan',
      date: getTodayISO(),
      notes: '',
    },
  });

  const selectedType = watch('type');
  const categories = getCategoriesForType(selectedType);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTx) {
      reset({
        title: editingTx.title,
        amount: editingTx.amount,
        type: editingTx.type,
        category: editingTx.category,
        date: editingTx.date,
        notes: editingTx.notes ?? '',
      });
    } else {
      reset({
        title: '',
        amount: undefined as unknown as number,
        type: 'expense',
        category: 'Makan',
        date: getTodayISO(),
        notes: '',
      });
    }
  }, [isOpen, editingTx, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTypeSwitch = (newType: TransactionType) => {
    setValue('type', newType);
    const valid = getCategoriesForType(newType);
    if (!valid.some((c) => c.id === watch('category'))) {
      setValue('category', valid[0]?.id ?? 'Lainnya');
    }
  };

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    setValue('type', preset.type);
    setValue('title', language === 'id' ? preset.labelId : preset.labelEn, {
      shouldValidate: true,
    });
    setValue('amount', preset.amount, { shouldValidate: true });
    setValue('category', preset.category);
  };

  const onFormSubmit = (data: TransactionFormValues) => {
    onSubmitTx({
      title: data.title,
      amount: data.amount,
      type: data.type,
      category: data.category,
      date: data.date,
      notes: data.notes?.trim() ? data.notes.trim() : undefined,
      isFromSubscription: editingTx?.isFromSubscription,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
        className="w-full max-w-md bg-(--bg-surface) border border-(--border-subtle) rounded-2xl shadow-xl p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h2 id="tx-modal-title" className="text-lg font-extrabold text-(--text-primary)">
            {editingTx ? t(language, 'editTxTitle') : t(language, 'addTxTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(language, 'close')}
            className="p-1.5 rounded-lg text-(--text-secondary) hover:bg-(--bg-surface-muted) cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!editingTx && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-(--text-secondary) mr-1">
              {t(language, 'quickPresets')}
            </span>
            {PRESETS.map((p) => (
              <button
                key={p.labelId}
                type="button"
                onClick={() => applyPreset(p)}
                className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-(--bg-surface-muted) hover:bg-teal-100 dark:hover:bg-teal-950/60 text-(--text-primary) transition-colors cursor-pointer"
              >
                {language === 'id' ? p.labelId : p.labelEn}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit(onFormSubmit)} noValidate className="flex flex-col gap-3.5">
          {/* Type Switcher */}
          <div>
            <span className="block text-xs font-bold text-(--text-secondary) mb-1.5">
              {t(language, 'fieldType')}
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-(--bg-surface-muted) border border-(--border-subtle)">
              <button
                type="button"
                onClick={() => handleTypeSwitch('expense')}
                className={`py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  selectedType === 'expense'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-(--text-secondary)'
                }`}
              >
                {t(language, 'filterExpense')}
              </button>
              <button
                type="button"
                onClick={() => handleTypeSwitch('income')}
                className={`py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  selectedType === 'income'
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-(--text-secondary)'
                }`}
              >
                {t(language, 'filterIncome')}
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-(--text-secondary) mb-1">
              {t(language, 'fieldTitle')}
            </label>
            <input
              type="text"
              {...register('title')}
              placeholder={t(language, 'fieldTitlePlaceholder')}
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
              autoFocus
            />
            {errors.title && (
              <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Amount + Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-(--text-secondary) mb-1">
                {t(language, 'fieldAmount')}
              </label>
              <input
                type="number"
                min={1}
                step={1}
                placeholder="50000"
                {...register('amount')}
                className="w-full px-3 py-2 text-sm rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary) tabular-nums"
              />
              {errors.amount && (
                <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                  {errors.amount.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-(--text-secondary) mb-1">
                {t(language, 'fieldDate')}
              </label>
              <input
                type="date"
                {...register('date')}
                className="w-full px-3 py-2 text-sm rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
              />
              {errors.date && (
                <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                  {errors.date.message}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-(--text-secondary) mb-1">
              {t(language, 'fieldCategory')}
            </label>
            <select
              {...register('category')}
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {language === 'id' ? cat.labelId : cat.labelEn}
                </option>
              ))}
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-(--text-secondary) mb-1">
              {t(language, 'fieldNotes')}
            </label>
            <input
              type="text"
              {...register('notes')}
              placeholder={t(language, 'fieldNotesPlaceholder')}
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-(--border-subtle) text-xs font-bold text-(--text-secondary) hover:bg-(--bg-surface-muted) cursor-pointer"
            >
              {t(language, 'cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#0F3D3E] hover:bg-[#185557] text-white text-xs font-extrabold cursor-pointer"
            >
              {t(language, 'save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
