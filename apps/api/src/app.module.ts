import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma';
import { PolymarketModule } from './integrations/polymarket';
import { MarketSyncModule } from './modules/market-sync';

@Module({
  imports: [
    // Global configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Task scheduling (cron jobs)
    ScheduleModule.forRoot(),

    // Database module (global)
    PrismaModule,

    // External API integrations
    PolymarketModule,

    // Health check module
    HealthModule,

    // Feature modules
    MarketSyncModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
