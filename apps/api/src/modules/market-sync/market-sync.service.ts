import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma';
import { PolymarketClient, MarketSyncResult } from '../../integrations/polymarket';
import { MarketStatus } from '../../generated/prisma/client';

/**
 * MarketSyncService - Scheduled Market Data Synchronization
 *
 * Synchronizes market data from Polymarket CLOB API to local database.
 * Runs every 30 seconds via NestJS cron scheduler.
 */
@Injectable()
export class MarketSyncService {
  private readonly logger = new Logger(MarketSyncService.name);
  private isSyncing = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly polymarket: PolymarketClient,
  ) {}

  /**
   * Main sync job - runs every 30 seconds
   */
  @Cron(CronExpression.EVERY_30_SECONDS)
  async syncMarkets(): Promise<MarketSyncResult> {
    // Prevent concurrent sync operations
    if (this.isSyncing) {
      this.logger.warn('Previous sync still in progress, skipping this cycle');
      return {
        totalFetched: 0,
        totalSynced: 0,
        totalSkipped: 0,
        totalFailed: 0,
        duration: 0,
      };
    }

    this.isSyncing = true;
    const startTime = Date.now();

    const result: MarketSyncResult = {
      totalFetched: 0,
      totalSynced: 0,
      totalSkipped: 0,
      totalFailed: 0,
      duration: 0,
    };

    try {
      this.logger.log('Starting market sync...');

      // Fetch all active markets from Polymarket
      const markets = await this.polymarket.getActiveMarkets();
      result.totalFetched = markets.length;

      if (markets.length === 0) {
        this.logger.warn('No active markets found');
        return result;
      }

      // Process each market
      for (const market of markets) {
        try {
          const simplified = this.polymarket.transformMarket(market);

          if (!simplified) {
            result.totalSkipped++;
            continue;
          }

          // Skip markets that have already ended
          if (simplified.endDate < new Date()) {
            result.totalSkipped++;
            continue;
          }

          // Upsert market to database
          await this.prisma.market.upsert({
            where: { id: simplified.id },
            create: {
              id: simplified.id,
              question: simplified.question,
              rules: simplified.rules,
              platform: 'polymarket',
              status: simplified.active ? MarketStatus.active : MarketStatus.closed,
              endDate: simplified.endDate,
              yesPrice: simplified.yesPrice,
              noPrice: simplified.noPrice,
              liquidity: simplified.liquidity,
              slug: simplified.slug,
            },
            update: {
              question: simplified.question,
              rules: simplified.rules,
              status: simplified.active ? MarketStatus.active : MarketStatus.closed,
              endDate: simplified.endDate,
              yesPrice: simplified.yesPrice,
              noPrice: simplified.noPrice,
              liquidity: simplified.liquidity,
              slug: simplified.slug,
              syncedAt: new Date(),
            },
          });

          result.totalSynced++;
        } catch (error) {
          result.totalFailed++;
          this.logger.error(
            `Failed to sync market ${market.condition_id}: ${error}`,
          );
        }
      }

      result.duration = Date.now() - startTime;

      this.logger.log(
        `Market sync completed: ${result.totalSynced} synced, ` +
          `${result.totalSkipped} skipped, ${result.totalFailed} failed ` +
          `(${result.duration}ms)`,
      );

      // Update system config with last sync time
      await this.updateLastSyncTime();

      return result;
    } catch (error) {
      result.duration = Date.now() - startTime;
      this.logger.error('Market sync failed', error);

      // Don't throw - let the next cron cycle retry
      return result;
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Manual sync trigger (for API endpoint or testing)
   */
  async triggerSync(): Promise<MarketSyncResult> {
    return this.syncMarkets();
  }

  /**
   * Get sync status
   */
  async getSyncStatus(): Promise<{
    isSyncing: boolean;
    lastSyncTime: string | null;
    limiterStatus: { reservoir: number | null; queued: number };
  }> {
    const lastSyncConfig = await this.prisma.systemConfig.findUnique({
      where: { key: 'last_sync_time' },
    });

    return {
      isSyncing: this.isSyncing,
      lastSyncTime: lastSyncConfig?.value || null,
      limiterStatus: await this.polymarket.getLimiterStatus(),
    };
  }

  /**
   * Update last sync time in system config
   */
  private async updateLastSyncTime(): Promise<void> {
    try {
      await this.prisma.systemConfig.upsert({
        where: { key: 'last_sync_time' },
        create: {
          key: 'last_sync_time',
          value: new Date().toISOString(),
        },
        update: {
          value: new Date().toISOString(),
        },
      });
    } catch (error) {
      this.logger.error('Failed to update last sync time', error);
    }
  }

  /**
   * Get market statistics
   */
  async getMarketStats(): Promise<{
    totalMarkets: number;
    activeMarkets: number;
    closedMarkets: number;
  }> {
    const [total, active, closed] = await Promise.all([
      this.prisma.market.count(),
      this.prisma.market.count({ where: { status: MarketStatus.active } }),
      this.prisma.market.count({ where: { status: MarketStatus.closed } }),
    ]);

    return {
      totalMarkets: total,
      activeMarkets: active,
      closedMarkets: closed,
    };
  }
}
