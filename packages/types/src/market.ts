import { Decimal } from 'decimal.js';

/**
 * Market status enum
 */
export enum MarketStatus {
  ACTIVE = 'active',
  CLOSED = 'closed',
  RESOLVED = 'resolved',
}

/**
 * Market outcome enum
 */
export enum MarketOutcome {
  YES = 'YES',
  NO = 'NO',
}

/**
 * Market entity interface
 */
export interface Market {
  id: string;
  question: string;
  rules: string;
  platform: 'polymarket';
  status: MarketStatus;
  endDate: Date;
  yesPrice: Decimal;
  noPrice: Decimal;
  liquidity: Decimal;
  outcome: MarketOutcome | null;
  slug?: string;
  createdAt: Date;
  updatedAt: Date;
  syncedAt: Date;
}

/**
 * Market create input
 */
export interface MarketCreateInput {
  id: string;
  question: string;
  rules: string;
  endDate: Date;
  yesPrice: string | number;
  noPrice: string | number;
  liquidity: string | number;
  slug?: string;
}
