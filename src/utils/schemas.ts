import { z } from 'zod';

export function createTransactionSchema(messages: {
  titleReq: string;
  amountPos: string;
  dateReq: string;
}) {
  return z.object({
    title: z.string().trim().min(1, messages.titleReq),
    amount: z.coerce
      .number({ invalid_type_error: messages.amountPos })
      .positive(messages.amountPos),
    type: z.enum(['income', 'expense']),
    category: z.string().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, messages.dateReq),
    notes: z.string().optional(),
  });
}

export function createSubscriptionSchema(messages: {
  titleReq: string;
  amountPos: string;
  dateReq: string;
}) {
  return z.object({
    name: z.string().trim().min(1, messages.titleReq),
    amount: z.coerce
      .number({ invalid_type_error: messages.amountPos })
      .positive(messages.amountPos),
    billingCycle: z.enum(['weekly', 'monthly', 'yearly']),
    nextBillingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, messages.dateReq),
    category: z.string().min(1),
    status: z.enum(['active', 'paused']),
  });
}

export const importPayloadSchema = z.object({
  transactions: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      amount: z.number().nonnegative(),
      type: z.enum(['income', 'expense']),
      category: z.string(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      notes: z.string().optional(),
      isFromSubscription: z.boolean().optional(),
    })
  ),
  subscriptions: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      amount: z.number().nonnegative(),
      billingCycle: z.enum(['weekly', 'monthly', 'yearly']),
      nextBillingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      category: z.string(),
      status: z.enum(['active', 'paused']),
    })
  ),
  budgetLimits: z.record(z.string(), z.number().nonnegative()).optional(),
});
