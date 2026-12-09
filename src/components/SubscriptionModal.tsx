import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { getCategoriesForType } from '../data/categories';
import { t } from '../i18n/translations';
import {
  BillingCycle,
  Language,
  Subscription,
  SubscriptionStatus,
} from '../types/finance';
import { getTodayISO } from '../utils/finance';
import { createSubscriptionSchema } from '../utils/schemas';

interface SubscriptionFormValues {
  name: string;
  amount: number;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  category: string;
  status: SubscriptionStatus;
}

interface SubscriptionModalProps {
  isOpen: boolean;
  editingSub: Subscription | null;
  language: Language;
  onClose: () => void;
  onSubmitSub: (values: Omit<Subscription, 'id'>) => void;
}

export function SubscriptionModal({
  isOpen,
  editingSub,
  language,
  onClose,
  onSubmitSub,
}: SubscriptionModalProps) {
  const schema = createSubscriptionSchema({
    titleReq: t(language, 'valTitleReq'),
    amountPos: t(language, 'valAmountPos'),
    dateReq: t(language, 'valDateReq'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SubscriptionFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      amount: 0,
      billingCycle: 'monthly',
      nextBillingDate: getTodayISO(),
      category: 'Langganan',
      status: 'active',
    },
  });

  const categories = getCategoriesForType('expense');

  useEffect(() => {
    if (!isOpen) return;
    if (editingSub) {
      reset({
        name: editingSub.name,
        amount: editingSub.amount,
        billingCycle: editingSub.billingCycle,
        nextBillingDate: editingSub.nextBillingDate,
        category: editingSub.category,
        status: editingSub.status,
      });
    } else {
      reset({
        name: '',
        amount: undefined as unknown as number,
        billingCycle: 'monthly',
        nextBillingDate: getTodayISO(),
        category: 'Langganan',
        status: 'active',
      });
    }
  }, [isOpen, editingSub, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const onFormSubmit = (data: SubscriptionFormValues) => {
    onSubmitSub(data);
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
        aria-labelledby="sub-modal-title"
        className="w-full max-w-md bg-(--bg-surface) border border-(--border-subtle) rounded-2xl shadow-xl p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h2 id="sub-modal-title" className="text-lg font-extrabold text-(--text-primary)">
            {editingSub ? t(language, 'editSubTitle') : t(language, 'addSubTitle')}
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

        <form onSubmit={handleSubmit(onFormSubmit)} noValidate className="flex flex-col gap-3.5">
          <div>
            <label className="block text-xs font-bold text-(--text-secondary) mb-1">
              {t(language, 'fieldSubName')}
            </label>
            <input
              type="text"
              {...register('name')}
              placeholder={t(language, 'fieldSubNamePlaceholder')}
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
              autoFocus
            />
            {errors.name && (
              <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-(--text-secondary) mb-1">
                {t(language, 'fieldAmount')}
              </label>
              <input
                type="number"
                min={1}
                step={1}
                placeholder="99000"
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
                {t(language, 'fieldCycle')}
              </label>
              <select
                {...register('billingCycle')}
                className="w-full px-3 py-2 text-sm rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
              >
                <option value="weekly">{t(language, 'cycleWeekly')}</option>
                <option value="monthly">{t(language, 'cycleMonthly')}</option>
                <option value="yearly">{t(language, 'cycleYearly')}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-(--text-secondary) mb-1">
                {t(language, 'fieldNextBilling')}
              </label>
              <input
                type="date"
                {...register('nextBillingDate')}
                className="w-full px-3 py-2 text-sm rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
              />
              {errors.nextBillingDate && (
                <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                  {errors.nextBillingDate.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-(--text-secondary) mb-1">
                {t(language, 'fieldSubStatus')}
              </label>
              <select
                {...register('status')}
                className="w-full px-3 py-2 text-sm rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
              >
                <option value="active">{t(language, 'statusActive')}</option>
                <option value="paused">{t(language, 'statusPaused')}</option>
              </select>
            </div>
          </div>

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
