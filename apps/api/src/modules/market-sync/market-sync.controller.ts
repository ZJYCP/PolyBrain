import { Controller, Get, Post } from '@nestjs/common';
import { ClobService, GammaService } from '../../integrations/polymarket';
import { MarketSyncService } from './market-sync.service';

/**
 * MarketSyncController - API endpoints for market sync operations
 *
 * Provides endpoints to manually trigger sync and check status.
 */
@Controller('market-sync')
export class MarketSyncController {
  constructor(
    private readonly marketSyncService: MarketSyncService,
    private readonly gammaService: GammaService,
    private readonly clobService: ClobService
  ) {}

  /**
   * GET /api/v1/market-sync/status
   * Get current sync status and statistics
   */
  @Get('status')
  async getStatus() {
    const [syncStatus, marketStats] = await Promise.all([
      this.marketSyncService.getSyncStatus(),
      this.marketSyncService.getMarketStats(),
    ]);

    return {
      success: true,
      data: {
        ...syncStatus,
        ...marketStats,
      },
    };
  }

  /**
   * POST /api/v1/market-sync/trigger
   * Manually trigger a market sync
   */
  @Post('trigger')
  async triggerSync() {
    const result = await this.marketSyncService.triggerSync();

    return {
      success: true,
      data: result,
    };
  }

  /**
   * GET /api/v1/market-sync/test-api
   * Test Polymarket Gamma API connection
   */
  @Get('test-api')
  async testPolymarketApi() {
    const startTime = Date.now();

    try {
      const markets = await this.gammaService.getActiveMarkets({ limit: 100 });

      const duration = Date.now() - startTime;

      // Get first 3 markets as sample
      const sampleMarkets = markets.slice(0, 5).map(m => {
        let prices: string[] = [];
        if (m.outcomePrices) {
          try {
            prices = JSON.parse(m.outcomePrices);
          } catch {
            prices = [];
          }
        }

        return {
          id: m.conditionId,
          question: m.question?.substring(0, 100),
          active: m.active,
          closed: m.closed,
          liquidity: m.liquidity,
          prices: prices.length >= 2 ? { yes: prices[0], no: prices[1] } : null,
        };
      });

      return {
        success: true,
        data: {
          connected: true,
          api: 'Gamma API',
          totalMarkets: markets.length,
          duration: `${duration}ms`,
          sampleMarkets,
        },
      };
    } catch (error) {
      const duration = Date.now() - startTime;

      return {
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Unknown error',
          duration: `${duration}ms`,
          hint: 'Polymarket API may require VPN/proxy access from China',
        },
      };
    }
  }

  /**
   * GET /api/v1/market-sync/limiter-status
   * Get rate limiter status for both services
   */
  @Get('limiter-status')
  async getLimiterStatus() {
    const [gammaStatus, clobStatus] = await Promise.all([
      this.gammaService.getLimiterStatus(),
      this.clobService.getLimiterStatus(),
    ]);

    return {
      success: true,
      data: {
        gamma: {
          reservoir: gammaStatus.reservoir,
          queued: gammaStatus.queued,
          maxReservoir: 60,
          refreshInterval: '60s',
        },
        clob: {
          reservoir: clobStatus.reservoir,
          queued: clobStatus.queued,
          maxReservoir: 100,
          refreshInterval: '60s',
          wsStatus: this.clobService.getStatus(),
        },
      },
    };
  }
}
