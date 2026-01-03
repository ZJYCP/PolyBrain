import { Controller, Get, Post } from '@nestjs/common';
import { MarketSyncService } from './market-sync.service';
import { PolymarketClient } from '../../integrations/polymarket';

/**
 * MarketSyncController - API endpoints for market sync operations
 *
 * Provides endpoints to manually trigger sync and check status.
 */
@Controller('market-sync')
export class MarketSyncController {
  constructor(
    private readonly marketSyncService: MarketSyncService,
    private readonly polymarketClient: PolymarketClient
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
   * Test Polymarket API connection
   */
  @Get('test-api')
  async testPolymarketApi() {
    const startTime = Date.now();

    try {
      // Test fetching markets
      console.log('Starting Polymarket API test');
      const markets = await this.polymarketClient.getActiveMarkets();
      const duration = Date.now() - startTime;

      // Get first 3 markets as sample
      const sampleMarkets = markets.slice(0, 3).map(m => ({
        id: m.condition_id,
        question: m.question?.substring(0, 100),
        active: m.active,
        tokens: m.tokens?.map(t => ({
          outcome: t.outcome,
          price: t.price,
        })),
      }));

      return {
        success: true,
        data: {
          connected: true,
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
   * Get rate limiter status
   */
  @Get('limiter-status')
  async getLimiterStatus() {
    const status = await this.polymarketClient.getLimiterStatus();

    return {
      success: true,
      data: {
        reservoir: status.reservoir,
        queued: status.queued,
        maxReservoir: 100,
        refreshInterval: '60s',
      },
    };
  }
}
