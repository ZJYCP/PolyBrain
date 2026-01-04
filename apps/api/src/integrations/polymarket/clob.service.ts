import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClobClient } from '@polymarket/clob-client';
import { RealTimeDataClient, ConnectionStatus } from '@polymarket/real-time-data-client';
import { EventEmitter } from 'events';
import Bottleneck from 'bottleneck';
import {
  DEFAULT_POLYMARKET_CONFIG,
  PolymarketClientConfig,
  PolymarketMarket,
  AggregatedOrderBook,
  MarketPriceSnapshot,
} from './polymarket.types';

/**
 * ClobService - Polymarket CLOB API Client
 *
 * Handles:
 * - WebSocket real-time price/order book streaming
 * - HTTP calls for individual market lookups
 * - Trading operations (when authenticated)
 *
 * Use GammaService for listing/searching markets.
 * Use ClobService for real-time price data and trading.
 */
@Injectable()
export class ClobService extends EventEmitter implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ClobService.name);
  private clobClient!: ClobClient;
  private wsClient: RealTimeDataClient | null = null;
  private limiter!: Bottleneck;
  private config: PolymarketClientConfig;

  // Price cache for subscribed markets
  private priceCache = new Map<string, MarketPriceSnapshot>();
  private subscribedTokens = new Set<string>();
  private isConnected = false;

  constructor(private readonly configService: ConfigService) {
    super();
    this.config = {
      ...DEFAULT_POLYMARKET_CONFIG,
      apiUrl:
        this.configService.get<string>('POLYMARKET_API_URL') || DEFAULT_POLYMARKET_CONFIG.apiUrl,
    };
  }

  async onModuleInit() {
    // Initialize CLOB HTTP Client (read-only without signer)
    this.clobClient = new ClobClient(
      this.config.apiUrl,
      this.config.chainId,
      undefined // No signer for read-only operations
    );

    // Initialize rate limiter for HTTP calls
    this.limiter = new Bottleneck({
      reservoir: this.config.reservoir,
      reservoirRefreshAmount: this.config.reservoir,
      reservoirRefreshInterval: this.config.reservoirRefreshInterval,
      maxConcurrent: this.config.maxConcurrent,
      minTime: this.config.minTime,
    });

    this.limiter.on('depleted', () => {
      this.logger.warn('CLOB rate limiter depleted');
    });

    this.logger.log(`ClobService initialized: ${this.config.apiUrl}`);
  }

  async onModuleDestroy() {
    await this.disconnectWebSocket();
  }

  /**
   * Connect to WebSocket for real-time price updates
   */
  async connectWebSocket(): Promise<void> {
    if (this.isConnected) {
      this.logger.warn('WebSocket already connected');
      return;
    }

    return new Promise((resolve, reject) => {
      try {
        this.wsClient = new RealTimeDataClient({
          onConnect: () => {
            this.isConnected = true;
            this.logger.log('WebSocket connected to Polymarket');

            // Re-subscribe to previously subscribed tokens
            if (this.subscribedTokens.size > 0) {
              this.subscribeToMarkets(Array.from(this.subscribedTokens));
            }

            this.emit('connected');
            resolve();
          },
          onMessage: (_, message) => {
            this.handleWebSocketMessage(message);
          },
          onStatusChange: status => {
            if (status === ConnectionStatus.DISCONNECTED) {
              this.isConnected = false;
              this.logger.warn('WebSocket disconnected');
              this.emit('disconnected');
            }
          },
          autoReconnect: true,
        });

        this.wsClient.connect();
      } catch (error) {
        this.logger.error('Failed to connect WebSocket', error);
        reject(error);
      }
    });
  }

  /**
   * Disconnect WebSocket
   */
  async disconnectWebSocket(): Promise<void> {
    if (this.wsClient) {
      try {
        // Note: RealTimeDataClient may not have a disconnect method
        // This is a placeholder for proper cleanup
        this.wsClient = null;
        this.isConnected = false;
        this.logger.log('WebSocket disconnected');
      } catch (error) {
        this.logger.error('Error disconnecting WebSocket', error);
      }
    }
  }

  /**
   * Subscribe to real-time price updates for markets
   * @param tokenIds - Array of CLOB token IDs (not condition IDs)
   */
  subscribeToMarkets(tokenIds: string[]): void {
    if (!this.wsClient || !this.isConnected) {
      // Store for later subscription when connected
      tokenIds.forEach(id => this.subscribedTokens.add(id));
      this.logger.warn('WebSocket not connected, tokens queued for subscription');
      return;
    }

    // Add to subscribed set
    tokenIds.forEach(id => this.subscribedTokens.add(id));

    this.wsClient.subscribe({
      subscriptions: [
        {
          topic: 'clob_market',
          type: 'agg_orderbook',
          filters: JSON.stringify(tokenIds),
        },
        {
          topic: 'clob_market',
          type: 'price_change',
          filters: JSON.stringify(tokenIds),
        },
        {
          topic: 'clob_market',
          type: 'last_trade_price',
          filters: JSON.stringify(tokenIds),
        },
      ],
    });

    this.logger.log(`Subscribed to ${tokenIds.length} markets`);
  }

  /**
   * Unsubscribe from markets
   */
  unsubscribeFromMarkets(tokenIds: string[]): void {
    tokenIds.forEach(id => {
      this.subscribedTokens.delete(id);
      this.priceCache.delete(id);
    });
    // Note: RealTimeDataClient may not support unsubscribe
    // Would need to reconnect with new subscription list
    this.logger.log(`Unsubscribed from ${tokenIds.length} markets`);
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleWebSocketMessage(message: { type: string; payload: unknown }): void {
    try {
      switch (message.type) {
        case 'agg_orderbook': {
          const book = message.payload as AggregatedOrderBook;
          this.updatePriceFromOrderBook(book);
          this.emit('orderbook', book);
          break;
        }
        case 'price_change': {
          const change = message.payload as {
            market: string;
            price_changes: Array<{ side: string; price: string; size: string }>;
          };
          this.emit('price_change', change);
          break;
        }
        case 'last_trade_price': {
          const trade = message.payload as {
            market: string;
            price: string;
            size: string;
            side: string;
          };
          this.updateLastTradePrice(trade);
          this.emit('trade', trade);
          break;
        }
        case 'market_resolved': {
          const resolved = message.payload as { market: string };
          this.emit('market_resolved', resolved);
          break;
        }
      }
    } catch (error) {
      this.logger.error('Error handling WebSocket message', error);
    }
  }

  /**
   * Update price cache from order book
   */
  private updatePriceFromOrderBook(book: AggregatedOrderBook): void {
    const bestBid = book.bids[0]?.price || null;
    const bestAsk = book.asks[0]?.price || null;

    let midpoint: string | null = null;
    let spread: string | null = null;

    if (bestBid && bestAsk) {
      const bid = parseFloat(bestBid);
      const ask = parseFloat(bestAsk);
      midpoint = ((bid + ask) / 2).toFixed(6);
      spread = (ask - bid).toFixed(6);
    }

    const existing = this.priceCache.get(book.market);
    this.priceCache.set(book.market, {
      tokenId: book.market,
      bestBid,
      bestAsk,
      midpoint,
      spread,
      lastPrice: existing?.lastPrice || null,
      updatedAt: new Date(),
    });
  }

  /**
   * Update last trade price in cache
   */
  private updateLastTradePrice(trade: { market: string; price: string }): void {
    const existing = this.priceCache.get(trade.market);
    if (existing) {
      existing.lastPrice = trade.price;
      existing.updatedAt = new Date();
    } else {
      this.priceCache.set(trade.market, {
        tokenId: trade.market,
        bestBid: null,
        bestAsk: null,
        midpoint: null,
        spread: null,
        lastPrice: trade.price,
        updatedAt: new Date(),
      });
    }
  }

  /**
   * Get cached price for a token
   */
  getCachedPrice(tokenId: string): MarketPriceSnapshot | null {
    return this.priceCache.get(tokenId) || null;
  }

  /**
   * Get all cached prices
   */
  getAllCachedPrices(): Map<string, MarketPriceSnapshot> {
    return new Map(this.priceCache);
  }

  // ============================================
  // HTTP Methods (for individual lookups)
  // ============================================

  /**
   * Get a single market by condition ID
   */
  async getMarket(conditionId: string): Promise<PolymarketMarket | null> {
    try {
      const market = await this.limiter.schedule(() => this.clobClient.getMarket(conditionId));
      return market as PolymarketMarket;
    } catch (error) {
      this.logger.error(`Failed to fetch market ${conditionId}`, error);
      return null;
    }
  }

  /**
   * Get order book for a token (HTTP fallback)
   */
  async getOrderBook(tokenId: string): Promise<{
    bids: Array<{ price: string; size: string }>;
    asks: Array<{ price: string; size: string }>;
  } | null> {
    try {
      const book = await this.limiter.schedule(() => this.clobClient.getOrderBook(tokenId));
      return book as {
        bids: Array<{ price: string; size: string }>;
        asks: Array<{ price: string; size: string }>;
      };
    } catch (error) {
      this.logger.error(`Failed to fetch order book for ${tokenId}`, error);
      return null;
    }
  }

  /**
   * Get current price via HTTP (use WebSocket for real-time)
   */
  async getPrice(tokenId: string, side: 'BUY' | 'SELL'): Promise<string | null> {
    try {
      const { Side } = await import('@polymarket/clob-client');
      const price = await this.limiter.schedule(() =>
        this.clobClient.getPrice(tokenId, side === 'BUY' ? Side.BUY : Side.SELL)
      );
      return price?.toString() || null;
    } catch (error) {
      this.logger.error(`Failed to get price for ${tokenId}`, error);
      return null;
    }
  }

  /**
   * Get midpoint price
   */
  async getMidpoint(tokenId: string): Promise<string | null> {
    try {
      const midpoint = await this.limiter.schedule(() => this.clobClient.getMidpoint(tokenId));
      return midpoint?.toString() || null;
    } catch (error) {
      this.logger.error(`Failed to get midpoint for ${tokenId}`, error);
      return null;
    }
  }

  // ============================================
  // Service Status
  // ============================================

  /**
   * Get connection status
   */
  getStatus(): {
    wsConnected: boolean;
    subscribedCount: number;
    cachedPricesCount: number;
  } {
    return {
      wsConnected: this.isConnected,
      subscribedCount: this.subscribedTokens.size,
      cachedPricesCount: this.priceCache.size,
    };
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
