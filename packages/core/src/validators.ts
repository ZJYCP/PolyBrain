import { z } from 'zod';

/**
 * Pagination query schema
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * Opportunity filter schema
 */
export const opportunityFilterSchema = z.object({
  status: z
    .enum([
      'detected',
      'analysis_pending',
      'analysis_failed',
      'confirmed',
      'expired',
      'settled',
    ])
    .optional(),
  minConfidence: z.coerce.number().int().min(0).max(100).optional(),
  minYield: z.coerce.number().min(0).optional(),
  maxHoursToExpiry: z.coerce.number().min(0).optional(),
});

/**
 * Settings update schema
 */
export const settingsUpdateSchema = z.object({
  minYieldThreshold: z.coerce.number().min(0).max(1000).optional(),
  minConfidence: z.coerce.number().int().min(0).max(100).optional(),
  maxHoursToExpiry: z.coerce.number().int().min(1).max(168).optional(),
  minLiquidity: z.coerce.number().min(0).optional(),
  telegramChatId: z.string().optional(),
  discordWebhookUrl: z.string().url().optional().or(z.literal('')),
  notificationsEnabled: z.boolean().optional(),
});

/**
 * Type inference helpers
 */
export type PaginationInput = z.infer<typeof paginationSchema>;
export type OpportunityFilterInput = z.infer<typeof opportunityFilterSchema>;
export type SettingsUpdateInput = z.infer<typeof settingsUpdateSchema>;
