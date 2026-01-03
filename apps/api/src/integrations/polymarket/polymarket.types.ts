/**
 * Polymarket API Type Definitions
 *
 * Types for Polymarket CLOB API responses and internal data structures.
 */

/**
 * Token information from Polymarket API
 */
export interface PolymarketToken {
  token_id: string;
  outcome: string; // 'Yes' or 'No'
  price: number;
  winner: boolean;
}

/**
 * Market data from Polymarket CLOB API
 */
export interface PolymarketMarket {
  condition_id: string;
  question_id: string;
  question: string;
  description: string;
  market_slug: string;
  end_date_iso: string;
  game_start_time: string | null;
  seconds_delay: number;
  fpmm: string;
  maker_base_fee: number;
  taker_base_fee: number;
  notifications_enabled: boolean;
  neg_risk: boolean;
  neg_risk_market_id: string;
  neg_risk_request_id: string;
  icon: string;
  image: string;
  tags: string[];
  rewards: {
    rates: Array<{
      asset_address: string;
      rewards_daily_rate: number;
    }>;
    min_size: number;
    max_spread: number;
  };
  is_50_50_outcome: boolean;
  tokens: PolymarketToken[];
  minimum_order_size: number;
  minimum_tick_size: number;
  active: boolean;
  closed: boolean;
  archived: boolean;
  accepting_orders: boolean;
  accepting_order_timestamp: string | null;
  enable_order_book: boolean;
}

/**
 * Paginated response from Polymarket API
 */
export interface PolymarketMarketsResponse {
  data: PolymarketMarket[];
  next_cursor: string;
  count: number;
}

/**
 * Simplified market data for internal use
 */
export interface SimplifiedMarket {
  id: string;
  question: string;
  rules: string;
  endDate: Date;
  yesPrice: string;
  noPrice: string;
  liquidity: string;
  slug: string;
  active: boolean;
}

/**
 * Market sync result statistics
 */
export interface MarketSyncResult {
  totalFetched: number;
  totalSynced: number;
  totalSkipped: number;
  totalFailed: number;
  duration: number;
}

/**
 * Configuration for Polymarket client
 */
export interface PolymarketClientConfig {
  apiUrl: string;
  chainId: number;
  maxConcurrent: number;
  minTime: number;
  reservoir: number;
  reservoirRefreshInterval: number;
}

/**
 * Default configuration values
 */
export const DEFAULT_POLYMARKET_CONFIG: PolymarketClientConfig = {
  apiUrl: 'https://clob.polymarket.com',
  chainId: 137, // Polygon mainnet
  maxConcurrent: 5,
  minTime: 200, // 200ms minimum between requests
  reservoir: 100, // 100 requests per minute
  reservoirRefreshInterval: 60 * 1000, // 1 minute
};
