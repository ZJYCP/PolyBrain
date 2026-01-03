/**
 * Application constants
 */

/**
 * Default filter thresholds
 */
export const DEFAULT_THRESHOLDS = {
  /** Minimum confidence score (0-100) */
  MIN_CONFIDENCE: 80,

  /** Minimum expected yield percentage */
  MIN_YIELD: 5,

  /** Maximum hours to market expiry */
  MAX_HOURS_TO_EXPIRY: 24,

  /** Minimum liquidity in USD */
  MIN_LIQUIDITY: 1000,

  /** High yield price threshold (price > this = potential opportunity) */
  HIGH_YIELD_PRICE_THRESHOLD: 0.95,
} as const;

/**
 * API configuration
 */
export const API_CONFIG = {
  /** Market sync interval in milliseconds */
  MARKET_SYNC_INTERVAL_MS: 30 * 1000, // 30 seconds

  /** API rate limit (requests per minute) */
  RATE_LIMIT_RPM: 100,

  /** Default page size for listings */
  DEFAULT_PAGE_SIZE: 20,

  /** Maximum page size */
  MAX_PAGE_SIZE: 100,
} as const;

/**
 * AI configuration
 */
export const AI_CONFIG = {
  /** Default model */
  DEFAULT_MODEL: 'gpt-4o',

  /** Default temperature for analysis */
  DEFAULT_TEMPERATURE: 0.1,

  /** Maximum retries for AI calls */
  MAX_RETRIES: 3,

  /** Retry delay base in milliseconds */
  RETRY_DELAY_MS: 1000,
} as const;

/**
 * Notification configuration
 */
export const NOTIFICATION_CONFIG = {
  /** Deduplication window in hours */
  DEDUP_WINDOW_HOURS: 1,
} as const;
