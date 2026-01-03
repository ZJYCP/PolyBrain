-- CreateEnum
CREATE TYPE "MarketStatus" AS ENUM ('active', 'closed', 'resolved');

-- CreateEnum
CREATE TYPE "MarketOutcome" AS ENUM ('YES', 'NO');

-- CreateEnum
CREATE TYPE "StrategyType" AS ENUM ('high_yield_auditor');

-- CreateEnum
CREATE TYPE "OpportunityStatus" AS ENUM ('detected', 'analysis_pending', 'analysis_failed', 'confirmed', 'expired', 'settled');

-- CreateEnum
CREATE TYPE "AnalysisStatus" AS ENUM ('success', 'failed', 'retry');

-- CreateEnum
CREATE TYPE "NotificationChannel" AS ENUM ('telegram', 'discord');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('pending', 'sent', 'failed');

-- CreateTable
CREATE TABLE "markets" (
    "id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "rules" TEXT NOT NULL,
    "platform" TEXT NOT NULL DEFAULT 'polymarket',
    "status" "MarketStatus" NOT NULL DEFAULT 'active',
    "end_date" TIMESTAMP(3) NOT NULL,
    "yes_price" DECIMAL(10,6) NOT NULL,
    "no_price" DECIMAL(10,6) NOT NULL,
    "liquidity" DECIMAL(18,2) NOT NULL,
    "outcome" "MarketOutcome",
    "slug" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "synced_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "markets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "opportunities" (
    "id" TEXT NOT NULL,
    "market_id" TEXT NOT NULL,
    "strategy_type" "StrategyType" NOT NULL DEFAULT 'high_yield_auditor',
    "prediction" "MarketOutcome",
    "confidence_score" SMALLINT,
    "expected_yield" DECIMAL(10,2),
    "entry_price" DECIMAL(10,6),
    "ai_reasoning" TEXT,
    "key_factors" TEXT[],
    "risks" TEXT[],
    "ambiguous_terms" TEXT[],
    "status" "OpportunityStatus" NOT NULL DEFAULT 'detected',
    "actual_outcome" "MarketOutcome",
    "is_correct" BOOLEAN,
    "detected_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "analyzed_at" TIMESTAMP(3),
    "confirmed_at" TIMESTAMP(3),
    "settled_at" TIMESTAMP(3),
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "opportunities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analysis_logs" (
    "id" TEXT NOT NULL,
    "opportunity_id" TEXT NOT NULL,
    "model" TEXT NOT NULL DEFAULT 'gpt-4o',
    "temperature" DECIMAL(3,2) NOT NULL DEFAULT 0.1,
    "prompt_content" TEXT NOT NULL,
    "response_content" TEXT,
    "latency_ms" INTEGER,
    "prompt_tokens" INTEGER,
    "completion_tokens" INTEGER,
    "total_tokens" INTEGER,
    "cost" DECIMAL(10,6),
    "status" "AnalysisStatus" NOT NULL DEFAULT 'success',
    "error_message" TEXT,
    "retry_count" SMALLINT NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analysis_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_configs" (
    "id" TEXT NOT NULL,
    "min_yield_threshold" DECIMAL(10,2) NOT NULL DEFAULT 5,
    "min_confidence" SMALLINT NOT NULL DEFAULT 80,
    "max_hours_to_expiry" SMALLINT NOT NULL DEFAULT 24,
    "min_liquidity" DECIMAL(18,2) NOT NULL DEFAULT 1000,
    "telegram_chat_id" TEXT,
    "discord_webhook_url" TEXT,
    "notifications_enabled" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "opportunity_id" TEXT NOT NULL,
    "user_config_id" TEXT,
    "channel" "NotificationChannel" NOT NULL,
    "status" "NotificationStatus" NOT NULL DEFAULT 'pending',
    "title" TEXT,
    "content" TEXT NOT NULL,
    "external_id" TEXT,
    "error_message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sent_at" TIMESTAMP(3),

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_configs" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_configs_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "markets_status_idx" ON "markets"("status");

-- CreateIndex
CREATE INDEX "markets_end_date_idx" ON "markets"("end_date");

-- CreateIndex
CREATE INDEX "markets_status_end_date_idx" ON "markets"("status", "end_date");

-- CreateIndex
CREATE INDEX "opportunities_market_id_idx" ON "opportunities"("market_id");

-- CreateIndex
CREATE INDEX "opportunities_status_idx" ON "opportunities"("status");

-- CreateIndex
CREATE INDEX "opportunities_confidence_score_idx" ON "opportunities"("confidence_score");

-- CreateIndex
CREATE INDEX "opportunities_expected_yield_idx" ON "opportunities"("expected_yield" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "opportunities_market_id_strategy_type_status_key" ON "opportunities"("market_id", "strategy_type", "status");

-- CreateIndex
CREATE INDEX "analysis_logs_opportunity_id_idx" ON "analysis_logs"("opportunity_id");

-- CreateIndex
CREATE INDEX "analysis_logs_status_idx" ON "analysis_logs"("status");

-- CreateIndex
CREATE INDEX "notifications_opportunity_id_idx" ON "notifications"("opportunity_id");

-- CreateIndex
CREATE INDEX "notifications_status_idx" ON "notifications"("status");

-- AddForeignKey
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_market_id_fkey" FOREIGN KEY ("market_id") REFERENCES "markets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "analysis_logs" ADD CONSTRAINT "analysis_logs_opportunity_id_fkey" FOREIGN KEY ("opportunity_id") REFERENCES "opportunities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_opportunity_id_fkey" FOREIGN KEY ("opportunity_id") REFERENCES "opportunities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_config_id_fkey" FOREIGN KEY ("user_config_id") REFERENCES "user_configs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
