import { Decimal } from 'decimal.js';
import { MarketOutcome } from './market';

/**
 * Strategy type enum
 */
export enum StrategyType {
  HIGH_YIELD_AUDITOR = 'high_yield_auditor',
}

/**
 * Opportunity status enum
 */
export enum OpportunityStatus {
  DETECTED = 'detected',
  ANALYSIS_PENDING = 'analysis_pending',
  ANALYSIS_FAILED = 'analysis_failed',
  CONFIRMED = 'confirmed',
  EXPIRED = 'expired',
  SETTLED = 'settled',
}

/**
 * Opportunity entity interface
 */
export interface Opportunity {
  id: string;
  marketId: string;
  strategyType: StrategyType;
  prediction: MarketOutcome | null;
  confidenceScore: number | null;
  expectedYield: Decimal | null;
  entryPrice: Decimal | null;
  aiReasoning: string | null;
  keyFactors: string[];
  risks: string[];
  ambiguousTerms: string[];
  status: OpportunityStatus;
  actualOutcome: MarketOutcome | null;
  isCorrect: boolean | null;
  detectedAt: Date;
  analyzedAt: Date | null;
  confirmedAt: Date | null;
  settledAt: Date | null;
  expiresAt: Date;
}

/**
 * AI Analysis result
 */
export interface AIAnalysisResult {
  prediction: MarketOutcome;
  confidence: number;
  reasoning: string;
  keyFactors: string[];
  risks: string[];
  ambiguousTerms: string[];
}
