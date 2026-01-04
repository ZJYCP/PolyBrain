import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import Bottleneck from 'bottleneck';
import {
  GAMMA_API_CONFIG,
  GammaMarket,
  GammaMarketsQuery,
  SimplifiedMarket,
} from './polymarket.types';

/**
 * GammaService - Polymarket Gamma API Client
 *
 * Handles HTTP requests to Gamma API for:
 * - Listing/searching markets (with server-side filtering)
 * - Fetching market metadata
 *
 * This is the preferred API for reading market data due to efficient server-side filtering.
 * For real-time price data, use ClobService with WebSocket instead.
 */
@Injectable()
export class GammaService implements OnModuleInit {
  private readonly logger = new Logger(GammaService.name);
  private client!: AxiosInstance;
  private limiter!: Bottleneck;

  async onModuleInit() {
    // Initialize HTTP client
    this.client = axios.create({
      baseURL: GAMMA_API_CONFIG.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Initialize rate limiter (Gamma API is more permissive)
    this.limiter = new Bottleneck({
      reservoir: 60,
      reservoirRefreshAmount: 60,
      reservoirRefreshInterval: 60 * 1000, // 60 requests per minute
      maxConcurrent: 5,
      minTime: 100,
    });

    this.limiter.on('depleted', () => {
      this.logger.warn('Gamma API rate limiter depleted');
    });

    this.logger.log(`GammaService initialized: ${GAMMA_API_CONFIG.baseUrl}`);
  }

  /**
   * Get active markets with server-side filtering
   * This is much more efficient than CLOB API
   */
  async getActiveMarkets(options?: {
    minLiquidity?: number;
    endDateMin?: Date;
    endDateMax?: Date;
    limit?: number;
  }): Promise<GammaMarket[]> {
    const allMarkets: GammaMarket[] = [];
    let offset = 0;
    const limit = options?.limit || GAMMA_API_CONFIG.defaultLimit;
    let hasMore = true;

    try {
      while (hasMore) {
        const query: GammaMarketsQuery = {
          limit,
          offset,
          closed: false,
          active: true,
          order: 'liquidityNum',
          ascending: false, // High liquidity first
        };

        if (options?.minLiquidity) {
          query.liquidity_num_min = options.minLiquidity;
        }
        if (options?.endDateMin) {
          query.end_date_min = options.endDateMin.toISOString();
        }
        if (options?.endDateMax) {
          query.end_date_max = options.endDateMax.toISOString();
        }

        const response = await this.limiter.schedule(() =>
          this.client.get<GammaMarket[]>('/markets', { params: query })
        );

        const markets = response.data;

        if (markets && markets.length > 0) {
          allMarkets.push(...markets);
          offset += limit;

          if (markets.length < limit) {
            hasMore = false;
          }
        } else {
          hasMore = false;
        }

        // Safety limit
        if (offset > 1000) {
          this.logger.warn('Reached maximum offset limit');
          break;
        }
      }

      this.logger.log(`Fetched ${allMarkets.length} active markets from Gamma API`);
      return allMarkets;
    } catch (error) {
      this.logger.error('Failed to fetch markets from Gamma API', error);
      throw error;
    }
  }

  /**
   * Get a single market by condition ID
   */
  async getMarket(conditionId: string): Promise<GammaMarket | null> {
    try {
      const response = await this.limiter.schedule(() =>
        this.client.get<GammaMarket[]>('/markets', {
          params: { condition_ids: conditionId },
        })
      );

      return response.data?.[0] || null;
    } catch (error) {
      this.logger.error(`Failed to fetch market ${conditionId}`, error);
      return null;
    }
  }

  /**
   * Search markets by keyword
   */
  async searchMarkets(
    keyword: string,
    options?: {
      limit?: number;
      activeOnly?: boolean;
    }
  ): Promise<GammaMarket[]> {
    try {
      const response = await this.limiter.schedule(() =>
        this.client.get<GammaMarket[]>('/markets', {
          params: {
            limit: options?.limit || 20,
            closed: options?.activeOnly !== false ? false : undefined,
            // Note: Gamma API may not support text search directly
            // Consider using event slug or other fields
          },
        })
      );

      // Client-side keyword filter (if API doesn't support text search)
      const markets = response.data || [];
      if (keyword) {
        const lowerKeyword = keyword.toLowerCase();
        return markets.filter(
          m =>
            m.question?.toLowerCase().includes(lowerKeyword) ||
            m.description?.toLowerCase().includes(lowerKeyword)
        );
      }

      return markets;
    } catch (error) {
      this.logger.error(`Failed to search markets: ${keyword}`, error);
      return [];
    }
  }

  /**
   * Transform Gamma market to simplified format
   */
  transformMarket(market: GammaMarket): SimplifiedMarket | null {
    try {
      const endDate = market.endDateIso ? new Date(market.endDateIso) : null;

      if (!endDate || isNaN(endDate.getTime())) {
        return null;
      }

      if (!market.question) {
        return null;
      }

      // Parse outcome prices
      let yesPrice = '0';
      let noPrice = '0';

      if (market.outcomePrices) {
        try {
          const prices = JSON.parse(market.outcomePrices) as string[];
          if (prices.length >= 2) {
            yesPrice = parseFloat(prices[0]).toFixed(6);
            noPrice = parseFloat(prices[1]).toFixed(6);
          }
        } catch {
          // Ignore parse errors
        }
      }

      return {
        id: market.conditionId,
        question: market.question,
        rules: market.description || '',
        endDate,
        yesPrice,
        noPrice,
        liquidity: market.liquidity || '0',
        slug: market.slug || '',
        active: market.active && !market.closed,
      };
    } catch (error) {
      this.logger.error(`Failed to transform market ${market.conditionId}`, error);
      return null;
    }
  }

  /**
   * Get rate limiter status
   */
  async getLimiterStatus() {
    return {
      reservoir: await this.limiter.currentReservoir(),
      queued: this.limiter.queued(),
    };
  }
}
