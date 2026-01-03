import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma';

@Module({
  imports: [
    // Global configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // Database module (global)
    PrismaModule,

    // Health check module
    HealthModule,

    // Feature modules will be added here
    // MarketModule,
    // OpportunityModule,
    // etc.
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
