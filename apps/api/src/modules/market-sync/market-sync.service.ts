import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma';
import { GammaService, MarketSyncResult, SimplifiedMarket } from '../../integrations/polymarket';
import { MarketStatus } from '../../generated/prisma/client';

// Batch size for database operations
const BATCH_SIZE = 50;

/**
 * MarketSyncService - Scheduled Market Data Synchronization
 *
 * Synchronizes market data from Polymarket Gamma API to local database.
 * Uses Gamma API for efficient server-side filtering (only active markets).
 * Uses batch transactions to avoid connection pool exhaustion.
 * Runs every 30 seconds via NestJS cron scheduler.
 */
@Injectable()
export class MarketSyncService {
  private readonly logger = new Logger(MarketSyncService.name);
  private isSyncing = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly gammaService: GammaService,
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
      this.logger.log('Starting market sync via Gamma API...');

      // Fetch active markets with server-side filtering
      const markets = await this.gammaService.getActiveMarkets({
        endDateMin: new Date(),
      });
      result.totalFetched = markets.length;

      if (markets.length === 0) {
        this.logger.warn('No active markets found');
        return result;
      }

      // Transform and filter markets
      const now = new Date();
      const validMarkets: SimplifiedMarket[] = [];

      for (const market of markets) {
        const simplified = this.gammaService.transformMarket(market);
        if (!simplified) {
          result.totalSkipped++;
          continue;
        }
        if (simplified.endDate < now) {
          result.totalSkipped++;
          continue;
        }
        validMarkets.push(simplified);
      }

      // Process in batches using transactions
      for (let i = 0; i < validMarkets.length; i += BATCH_SIZE) {
        const batch = validMarkets.slice(i, i + BATCH_SIZE);

        try {
          // Use transaction for batch upsert
          await this.prisma.$transaction(
            batch.map(simplified =>
              this.prisma.market.upsert({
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
              })
            )
          );

          result.totalSynced += batch.length;
        } catch (error) {
          result.totalFailed += batch.length;
          this.logger.error(`Failed to sync batch starting at index ${i}: ${error}`);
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
      limiterStatus: await this.gammaService.getLimiterStatus(),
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
