import { Module, Global } from '@nestjs/common';
import { GammaService } from './gamma.service';
import { ClobService } from './clob.service';

/**
 * PolymarketModule - Polymarket API Integration Module
 *
 * Provides two services following Polymarket API best practices:
 *
 * - GammaService: HTTP client for listing/searching markets
 *   - Efficient server-side filtering
 *   - Use for: market discovery, metadata, sync
 *
 * - ClobService: WebSocket + HTTP client for real-time data and trading
 *   - Real-time price/order book streaming
 *   - Use for: price monitoring, trading operations
 */
@Global()
@Module({
  providers: [GammaService, ClobService],
  exports: [GammaService, ClobService],
})
export class PolymarketModule {}
