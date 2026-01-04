/**
 * Polymarket API Type Definitions
 *
 * Types for Polymarket CLOB API and Gamma API responses and internal data structures.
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

// ============================================
// Gamma API Types (https://gamma-api.polymarket.com)
// ============================================

/**
 * Market data from Gamma API
 * More comprehensive than CLOB API, includes liquidity and volume data
 */
export interface GammaMarket {
  id: string;
  question: string | null;
  conditionId: string;
  slug: string | null;
  resolutionSource: string | null;
  endDate: string | null;
  liquidity: string | null;
  startDate: string | null;
  description: string | null;
  outcomes: string | null; // JSON string of outcomes array
  outcomePrices: string | null; // JSON string of prices array
  volume: string | null;
  active: boolean;
  closed: boolean;
  marketMakerAddress: string | null;
  createdAt: string;
  updatedAt: string;
  new: boolean;
  featured: boolean;
  submitted_by: string | null;
  archived: boolean;
  resolvedBy: string | null;
  restricted: boolean;
  groupItemTitle: string | null;
  groupItemThreshold: string | null;
  questionID: string | null;
  enableOrderBook: boolean;
  orderPriceMinTickSize: number;
  orderMinSize: number;
  volumeNum: number | null;
  liquidityNum: number | null;
  endDateIso: string | null;
  startDateIso: string | null;
  hasReviewedDates: boolean;
  volume24hr: number | null;
  clobTokenIds: string | null; // JSON string of token IDs
  umaBond: string | null;
  umaReward: string | null;
  volume24hrClob: number | null;
  liquidityClob: number | null;
  acceptingOrders: boolean;
  negRisk: boolean;
}

/**
 * Query parameters for Gamma API /markets endpoint
 */
export interface GammaMarketsQuery {
  limit?: number;
  offset?: number;
  order?: string;
  ascending?: boolean;
  closed?: boolean;
  active?: boolean;
  end_date_min?: string;
  end_date_max?: string;
  liquidity_num_min?: number;
  liquidity_num_max?: number;
  volume_num_min?: number;
  volume_num_max?: number;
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

/**
 * Gamma API configuration
 */
export const GAMMA_API_CONFIG = {
  baseUrl: 'https://gamma-api.polymarket.com',
  defaultLimit: 100,
  maxLimit: 100,
};

// ============================================
// CLOB WebSocket Types
// ============================================

/**
 * Order book entry (bid or ask)
 */
export interface OrderBookEntry {
  price: string;
  size: string;
}

/**
 * Aggregated order book data from WebSocket
 */
export interface AggregatedOrderBook {
  market: string;
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  tick_size: string;
  min_order_size: string;
}

/**
 * Price change event from WebSocket
 */
export interface PriceChange {
  market: string;
  price_changes: Array<{
    side: 'buy' | 'sell';
    price: string;
    size: string;
  }>;
}

/**
 * Last trade price event
 */
export interface LastTradePrice {
  market: string;
  price: string;
  size: string;
  side: 'buy' | 'sell';
  timestamp: string;
}

/**
 * Market price snapshot for internal use
 */
export interface MarketPriceSnapshot {
  tokenId: string;
  bestBid: string | null;
  bestAsk: string | null;
  midpoint: string | null;
  spread: string | null;
  lastPrice: string | null;
  updatedAt: Date;
}
