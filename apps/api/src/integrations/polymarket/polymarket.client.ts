import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClobClient } from '@polymarket/clob-client';
import Bottleneck from 'bottleneck';
import {
  PolymarketMarket,
  PolymarketMarketsResponse,
  SimplifiedMarket,
  PolymarketClientConfig,
  DEFAULT_POLYMARKET_CONFIG,
} from './polymarket.types';

/**
 * PolymarketClient - Polymarket CLOB API Client with Rate Limiting
 *
 * Wraps @polymarket/clob-client with Bottleneck rate limiting.
 * Provides methods to fetch market data from Polymarket.
 */
@Injectable()
export class PolymarketClient implements OnModuleInit {
  private readonly logger = new Logger(PolymarketClient.name);
  private clobClient!: ClobClient;
  private limiter!: Bottleneck;
  private config: PolymarketClientConfig;

  constructor(private readonly configService: ConfigService) {
    this.config = {
      ...DEFAULT_POLYMARKET_CONFIG,
      apiUrl:
        this.configService.get<string>('POLYMARKET_API_URL') ||
        DEFAULT_POLYMARKET_CONFIG.apiUrl,
    };
  }

  async onModuleInit() {
    // Initialize CLOB Client (read-only, no authentication needed)
    this.clobClient = new ClobClient(
      this.config.apiUrl,
      this.config.chainId,
      undefined, // No signer needed for read-only operations
    );

    // Initialize rate limiter
    this.limiter = new Bottleneck({
      reservoir: this.config.reservoir,
      reservoirRefreshAmount: this.config.reservoir,
      reservoirRefreshInterval: this.config.reservoirRefreshInterval,
      maxConcurrent: this.config.maxConcurrent,
      minTime: this.config.minTime,
    });

    // Log rate limiter events
    this.limiter.on('depleted', () => {
      this.logger.warn('Rate limiter reservoir depleted, requests will be queued');
    });

    this.logger.log(
      `Polymarket client initialized: ${this.config.apiUrl} (rate limit: ${this.config.reservoir} req/min)`,
    );
  }

  /**
   * Get all active markets from Polymarket
   * Handles pagination automatically
   */
  async getActiveMarkets(): Promise<PolymarketMarket[]> {
    const allMarkets: PolymarketMarket[] = [];
    let nextCursor: string | undefined;
    let pageCount = 0;

    try {
      do {
        const response = await this.limiter.schedule(() =>
          this.clobClient.getMarkets(nextCursor),
        ) as PolymarketMarketsResponse;

        if (response.data && response.data.length > 0) {
          // Filter for active markets only
          const activeMarkets = response.data.filter(
            (market) => market.active && !market.closed && !market.archived,
          );
          allMarkets.push(...activeMarkets);
        }

        nextCursor = response.next_cursor || undefined;
        pageCount++;

        // Safety limit to prevent infinite loops
        if (pageCount > 100) {
          this.logger.warn('Reached maximum page limit (100), stopping pagination');
          break;
        }
      } while (nextCursor);

      this.logger.debug(
        `Fetched ${allMarkets.length} active markets in ${pageCount} pages`,
      );

      return allMarkets;
    } catch (error) {
      this.logger.error('Failed to fetch active markets', error);
      throw error;
    }
  }

  /**
   * Get a single market by condition ID
   */
  async getMarket(conditionId: string): Promise<PolymarketMarket | null> {
    try {
      const market = await this.limiter.schedule(() =>
        this.clobClient.getMarket(conditionId),
      );
      return market as PolymarketMarket;
    } catch (error) {
      this.logger.error(`Failed to fetch market ${conditionId}`, error);
      return null;
    }
  }

  /**
   * Transform Polymarket API market to simplified internal format
   */
  transformMarket(market: PolymarketMarket): SimplifiedMarket | null {
    try {
      // Find YES and NO token prices
      const yesToken = market.tokens.find(
        (t) => t.outcome.toLowerCase() === 'yes',
      );
      const noToken = market.tokens.find(
        (t) => t.outcome.toLowerCase() === 'no',
      );

      if (!yesToken || !noToken) {
        this.logger.warn(
          `Market ${market.condition_id} missing YES/NO tokens, skipping`,
        );
        return null;
      }

      // Parse end date
      const endDate = market.end_date_iso
        ? new Date(market.end_date_iso)
        : null;

      if (!endDate || isNaN(endDate.getTime())) {
        this.logger.warn(
          `Market ${market.condition_id} has invalid end date, skipping`,
        );
        return null;
      }

      // Extract liquidity (use minimum_order_size as proxy if not available)
      // Note: actual liquidity calculation may need order book data
      const liquidity = market.minimum_order_size?.toString() || '0';

      return {
        id: market.condition_id,
        question: market.question,
        rules: market.description || '',
        endDate,
        yesPrice: yesToken.price.toFixed(6),
        noPrice: noToken.price.toFixed(6),
        liquidity,
        slug: market.market_slug,
        active: market.active && !market.closed,
      };
    } catch (error) {
      this.logger.error(
        `Failed to transform market ${market.condition_id}`,
        error,
      );
      return null;
    }
  }

  /**
   * Get current rate limiter status
   */
  async getLimiterStatus(): Promise<{
    reservoir: number | null;
    queued: number;
  }> {
    return {
      reservoir: await this.limiter.currentReservoir(),
      queued: this.limiter.queued(),
    };
  }
}
