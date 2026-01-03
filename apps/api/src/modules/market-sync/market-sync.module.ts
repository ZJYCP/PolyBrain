import { Module } from '@nestjs/common';
import { MarketSyncController } from './market-sync.controller';
import { MarketSyncService } from './market-sync.service';

/**
 * MarketSyncModule - Market Data Synchronization Module
 *
 * Provides scheduled market data synchronization from Polymarket.
 * Depends on PrismaModule and PolymarketModule (both global).
 */
@Module({
  controllers: [MarketSyncController],
  providers: [MarketSyncService],
  exports: [MarketSyncService],
})
export class MarketSyncModule {}
