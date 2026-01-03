import { PrismaClient, MarketStatus, StrategyType, OpportunityStatus } from './src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

// Initialize Prisma Client with PostgreSQL adapter
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL as string,
});
const prisma = new PrismaClient({ adapter });

/**
 * Seed database with test data
 * Run with: pnpm db:seed
 */
async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data (optional - comment out if you want to keep existing data)
  await prisma.notification.deleteMany();
  await prisma.analysisLog.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.market.deleteMany();
  await prisma.userConfig.deleteMany();
  await prisma.systemConfig.deleteMany();

  // Create test markets (using string for Decimal fields - Prisma converts automatically)
  const markets = await Promise.all([
    prisma.market.create({
      data: {
        id: 'test-market-001',
        question: 'Will Bitcoin exceed $100,000 by end of January 2026?',
        rules: `Resolution Criteria:
- This market resolves YES if Bitcoin (BTC) price exceeds $100,000 USD at any point before January 31, 2026 11:59 PM ET
- Price source: CoinGecko average of top 3 exchanges
- This market resolves NO if the price never exceeds $100,000 USD during the specified period`,
        platform: 'polymarket',
        status: MarketStatus.active,
        endDate: new Date('2026-01-31T23:59:00Z'),
        yesPrice: '0.95',
        noPrice: '0.05',
        liquidity: '50000.00',
        slug: 'bitcoin-100k-jan-2026',
      },
    }),
    prisma.market.create({
      data: {
        id: 'test-market-002',
        question: 'Will Ethereum merge to PoS 2.0 complete by Q1 2026?',
        rules: `Resolution Criteria:
- This market resolves YES if Ethereum successfully completes its PoS 2.0 upgrade by March 31, 2026
- Resolution based on official Ethereum Foundation announcement
- This market resolves NO if the upgrade is not completed by the deadline`,
        platform: 'polymarket',
        status: MarketStatus.active,
        endDate: new Date('2026-03-31T23:59:00Z'),
        yesPrice: '0.72',
        noPrice: '0.28',
        liquidity: '25000.00',
        slug: 'eth-pos-2-q1-2026',
      },
    }),
    prisma.market.create({
      data: {
        id: 'test-market-003',
        question: 'Will AI regulation bill pass in US Congress by February 2026?',
        rules: `Resolution Criteria:
- This market resolves YES if any comprehensive AI regulation bill is signed into law by February 28, 2026
- The bill must include provisions for AI model registration and safety testing
- This market resolves NO otherwise`,
        platform: 'polymarket',
        status: MarketStatus.active,
        endDate: new Date('2026-02-28T23:59:00Z'),
        yesPrice: '0.35',
        noPrice: '0.65',
        liquidity: '15000.00',
        slug: 'ai-regulation-bill-feb-2026',
      },
    }),
  ]);

  console.log(`✅ Created ${markets.length} test markets`);

  // Create test opportunities
  const opportunities = await Promise.all([
    prisma.opportunity.create({
      data: {
        marketId: 'test-market-001',
        strategyType: StrategyType.high_yield_auditor,
        prediction: 'YES',
        confidenceScore: 92,
        expectedYield: '182.50',
        entryPrice: '0.95',
        aiReasoning: `Analysis Summary:
1. Bitcoin has already reached $98,500 as of today
2. Strong institutional buying pressure from ETF inflows
3. Historical January performance is typically bullish
4. Only $1,500 gap remaining to $100K target

Key Factors:
- BlackRock ETF daily inflows averaging $500M+
- Halving supply shock still in effect
- Macroeconomic conditions favorable

Confidence: 92% - Very high certainty based on current price proximity to target`,
        keyFactors: [
          'Current price at $98,500',
          'Strong ETF inflows',
          'Post-halving supply dynamics',
        ],
        risks: ['Sudden market correction', 'Regulatory news impact'],
        ambiguousTerms: [],
        status: OpportunityStatus.confirmed,
        expiresAt: new Date('2026-01-31T23:59:00Z'),
        confirmedAt: new Date(),
      },
    }),
    prisma.opportunity.create({
      data: {
        marketId: 'test-market-002',
        strategyType: StrategyType.high_yield_auditor,
        prediction: 'YES',
        confidenceScore: 68,
        expectedYield: '38.89',
        entryPrice: '0.72',
        aiReasoning: `Analysis Summary:
1. Ethereum Foundation has announced tentative Q1 2026 timeline
2. Testnet deployments proceeding on schedule
3. However, past upgrades have faced delays

Confidence: 68% - Moderate certainty, development progress positive but deadline tight`,
        keyFactors: [
          'Official Q1 2026 target announced',
          'Testnet success rate 94%',
        ],
        risks: [
          'Historical delay patterns',
          'Unforeseen technical issues',
          'Core developer availability',
        ],
        ambiguousTerms: ['PoS 2.0 upgrade'],
        status: OpportunityStatus.detected,
        expiresAt: new Date('2026-03-31T23:59:00Z'),
      },
    }),
  ]);

  console.log(`✅ Created ${opportunities.length} test opportunities`);

  // Create default user config
  await prisma.userConfig.create({
    data: {
      minYieldThreshold: '5.00',
      minConfidence: 80,
      maxHoursToExpiry: 24,
      minLiquidity: '1000.00',
      notificationsEnabled: false,
    },
  });

  console.log('✅ Created default user config');

  // Create system config
  await prisma.systemConfig.createMany({
    data: [
      { key: 'last_sync_time', value: new Date().toISOString() },
      { key: 'market_sync_interval_seconds', value: '30' },
      { key: 'ai_analysis_enabled', value: 'true' },
    ],
  });

  console.log('✅ Created system config entries');

  console.log('🎉 Database seeding completed!');
  console.log(`
Summary:
- Markets: ${markets.length}
- Opportunities: ${opportunities.length}
- User Config: 1
- System Config: 3
  `);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
