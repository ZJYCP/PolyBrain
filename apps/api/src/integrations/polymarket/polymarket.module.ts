import { Module, Global } from '@nestjs/common';
import { PolymarketClient } from './polymarket.client';

/**
 * PolymarketModule - Polymarket API Integration Module
 *
 * Provides PolymarketClient for fetching market data from Polymarket CLOB API.
 * Marked as global so it can be used across all modules.
 */
@Global()
@Module({
  providers: [PolymarketClient],
  exports: [PolymarketClient],
})
export class PolymarketModule {}
