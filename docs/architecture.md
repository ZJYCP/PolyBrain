# PolyBrain Fullstack Architecture Document

> **Version**: 1.0
> **Last Updated**: 2026-01-03
> **Author**: Winston (Architect Agent)

---

## 1. Introduction

This document outlines the complete fullstack architecture for **PolyBrain**, including backend systems, frontend implementation, and their integration. It serves as the single source of truth for AI-driven development, ensuring consistency across the entire technology stack.

### 1.1 Starter Template

**N/A** - Greenfield project. Built from scratch using the specified tech stack.

### 1.2 Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2026-01-03 | 1.1 | Upgrade to Prisma 7 with driver adapters | Story 1.2 |
| 2026-01-03 | 1.0 | Initial architecture document | Winston (Architect) |

---

## 2. High Level Architecture

### 2.1 Technical Summary

PolyBrain adopts a **Modular Monolith** architecture, with frontend and backend code unified in a pnpm workspaces Monorepo. The frontend is built on **Next.js 15 App Router** for a responsive Dashboard, while the backend uses **NestJS** for modular API services. The core system is a scheduled task-driven data pipeline: syncing market data from Polymarket CLOB API, analyzing settlement rules via LLM (GPT-4o), and identifying high-yield arbitrage opportunities. The data layer uses **PostgreSQL + Prisma ORM** for persistence and **Redis** for caching. MVP deployment on **Railway**, with future migration path to AWS/GCP.

### 2.2 Platform and Infrastructure

**Platform**: Railway (MVP) / AWS (Production)
**Key Services**: PostgreSQL, Redis, Docker Container
**Regions**: US-West (close to Polymarket user base)

### 2.3 Repository Structure

**Structure**: Monorepo (pnpm workspaces)
**Monorepo Tool**: pnpm workspaces + Turborepo (optional, for build caching)
**Package Organization**: Layered by responsibility

```
polybrain/
├── apps/
│   ├── api/                 # NestJS backend service
│   └── web/                 # Next.js 15 frontend app
├── packages/
│   ├── core/                # Shared business logic
│   ├── types/               # Shared TypeScript types
│   └── ui/                  # Shared UI components (shadcn/ui based)
├── prisma/                  # Database Schema (root level)
├── docker/                  # Docker configs
└── docs/                    # Documentation
```

### 2.4 High Level Architecture Diagram

```mermaid
graph TB
    subgraph Client["Client Layer"]
        Browser[Web Browser]
        TG[Telegram Bot]
    end

    subgraph Frontend["Frontend - Next.js 15"]
        Dashboard[Dashboard SPA]
        SSR[Server Components]
    end

    subgraph Backend["Backend - NestJS"]
        API[REST API]
        Scheduler[Cron Scheduler]

        subgraph Modules["Internal Modules"]
            MarketSync[Market Sync]
            OpportunityDetector[Opportunity Detector]
            AIAnalyzer[AI Analyzer]
            Notifier[Notification Service]
        end
    end

    subgraph External["External Services"]
        Polymarket[Polymarket CLOB API]
        OpenAI[OpenAI GPT-4o]
        TelegramAPI[Telegram Bot API]
    end

    subgraph Data["Data Layer"]
        PG[(PostgreSQL)]
        Redis[(Redis Cache)]
    end

    Browser --> Dashboard
    Dashboard --> SSR
    SSR --> API

    Scheduler --> MarketSync
    Scheduler --> OpportunityDetector

    MarketSync --> Polymarket
    MarketSync --> PG
    MarketSync --> Redis

    OpportunityDetector --> AIAnalyzer
    AIAnalyzer --> OpenAI
    AIAnalyzer --> PG

    OpportunityDetector --> Notifier
    Notifier --> TelegramAPI
    TelegramAPI --> TG

    API --> PG
    API --> Redis
```

### 2.5 Architectural Patterns

| Pattern | Description | Rationale |
|---------|-------------|-----------|
| **Modular Monolith** | Single deployment unit, internally divided by business modules | Fast MVP iteration, avoid distributed complexity; clear module boundaries for future splitting |
| **Repository Pattern** | Abstract data access layer, isolate Prisma implementation | Easy unit testing with mocks, future ORM replacement possible |
| **CQRS-Lite** | Read/write separation, queries via Redis cache | Market data is read-heavy, cache improves Dashboard response |
| **Event-Driven (Internal)** | NestJS EventEmitter for module decoupling | OpportunityDetector finds opportunity → triggers Notifier |
| **Component-Based UI** | React components + shadcn/ui atomic components | High maintainability, unified design language |
| **Server Components First** | Next.js 15 default server rendering | Reduce client JS, first load < 3s |
| **Prompt Engineering Pattern** | Structured LLM Prompt templates + JSON Schema output | Ensure AI returns parseable structured data |

---

## 3. Tech Stack

> This is the **authoritative technology selection table** for the project. All development must use these exact versions.

| Category | Technology | Version | Purpose | Rationale |
|----------|------------|---------|---------|-----------|
| Frontend Language | TypeScript | 5.3+ | Type-safe frontend development | Share types with backend |
| Frontend Framework | Next.js | 15.x | React fullstack framework | App Router, Server Components, Turbopack |
| Frontend Runtime | React | 19.x | UI rendering engine | Next.js 15 native support |
| UI Component Library | shadcn/ui | latest | Customizable component library | Radix UI based, Tailwind native |
| State Management | Zustand | 4.x | Lightweight state management | Simpler than Redux, SSR support |
| CSS Framework | Tailwind CSS | 3.4+ | Atomic CSS | Fast development, pairs with shadcn/ui |
| Backend Language | TypeScript | 5.3+ | Type-safe backend development | Unified language with frontend |
| Backend Runtime | Node.js | 20 LTS | JavaScript runtime | Long-term support, stable |
| Backend Framework | NestJS | 10.x | Enterprise Node.js framework | Modular, DI, built-in scheduling |
| API Style | REST | OpenAPI 3.0 | API specification | Simple, mature tooling ecosystem |
| Database | PostgreSQL | 16.x | Primary database | Reliable, feature-rich, JSON support |
| ORM | Prisma | 7.x | Database access layer | Type-safe, migration management, driver adapters |
| Cache | Redis | 7.x | Cache & deduplication | High performance, TTL support |
| AI/LLM | OpenAI GPT-4o | latest | Rule analysis reasoning | Best reasoning ability, JSON Mode |
| LLM Framework | LangChain.js | 0.1+ | Prompt management | Structured output, retry mechanism |
| Blockchain SDK | @polymarket/clob-client | latest | Polymarket API | Official SDK, complete types |
| Math Library | Decimal.js | 10.x | Precise math calculations | **Mandatory** for financial calculations |
| HTTP Client | Axios | 1.x | HTTP requests | Interceptors, retry, cancellation |
| Rate Limiter | Bottleneck | 2.x | API rate limiting | Prevent Polymarket API ban |
| Validation | Zod | 3.x | Runtime validation | Type inference, API input validation |
| Frontend Testing | Vitest | 1.x | Unit testing | Jest compatible, faster, native ESM |
| Backend Testing | Jest | 29.x | Unit/integration testing | NestJS recommended |
| E2E Testing | (Phase 2) | - | End-to-end testing | Not required for MVP |
| Build Tool | Turbopack | built-in | Frontend build | Next.js 15 built-in |
| Monorepo Tool | pnpm | 8.x | Package management | Disk efficient, native workspaces |
| Container | Docker | 24.x | Containerization | Environment consistency |
| CI/CD | GitHub Actions | - | Automation pipeline | Deep GitHub integration |
| Logging | Pino | 8.x | Structured logging | High performance JSON logs |
| Notification | node-telegram-bot-api | 0.64+ | Telegram push | Lightweight, stable |

---

## 4. Data Models

### 4.1 Entity Relationship Diagram

```mermaid
erDiagram
    Market ||--o{ Opportunity : "generates"
    Opportunity ||--o{ AnalysisLog : "has"
    UserConfig ||--o{ Notification : "triggers"
    Opportunity ||--o{ Notification : "about"

    Market {
        string id PK "Polymarket condition_id"
        text question
        text rules
        string platform
        enum status
        datetime endDate
        decimal yesPrice
        decimal noPrice
        decimal liquidity
        enum outcome
        datetime syncedAt
    }

    Opportunity {
        uuid id PK
        string marketId FK
        enum strategyType
        enum prediction
        int confidenceScore
        decimal expectedYield
        decimal entryPrice
        text aiReasoning
        enum status
        enum actualOutcome
        boolean isCorrect
        datetime expiresAt
    }

    AnalysisLog {
        uuid id PK
        uuid opportunityId FK
        string model
        text promptContent
        text responseContent
        int latencyMs
        int promptTokens
        int completionTokens
        decimal cost
        enum status
    }

    UserConfig {
        uuid id PK
        decimal minYieldThreshold
        int minConfidence
        int maxHoursToExpiry
        decimal minLiquidity
        string telegramChatId
        boolean notificationsEnabled
    }

    Notification {
        uuid id PK
        uuid opportunityId FK
        uuid userConfigId FK
        enum channel
        enum status
        text content
        datetime sentAt
    }
```

### 4.2 TypeScript Interfaces

```typescript
// packages/types/src/market.ts
import { Decimal } from 'decimal.js';

export enum MarketStatus {
  ACTIVE = 'active',
  CLOSED = 'closed',
  RESOLVED = 'resolved',
}

export interface Market {
  id: string;
  question: string;
  rules: string;
  platform: 'polymarket';
  status: MarketStatus;
  endDate: Date;
  yesPrice: Decimal;
  noPrice: Decimal;
  liquidity: Decimal;
  outcome: 'YES' | 'NO' | null;
  createdAt: Date;
  updatedAt: Date;
  syncedAt: Date;
}

// packages/types/src/opportunity.ts
export enum StrategyType {
  HIGH_YIELD_AUDITOR = 'high_yield_auditor',
}

export enum OpportunityStatus {
  DETECTED = 'detected',
  ANALYSIS_PENDING = 'analysis_pending',
  ANALYSIS_FAILED = 'analysis_failed',
  CONFIRMED = 'confirmed',
  EXPIRED = 'expired',
  SETTLED = 'settled',
}

export interface Opportunity {
  id: string;
  marketId: string;
  strategyType: StrategyType;
  prediction: 'YES' | 'NO';
  confidenceScore: number;
  expectedYield: Decimal;
  entryPrice: Decimal;
  aiReasoning: string;
  status: OpportunityStatus;
  actualOutcome: 'YES' | 'NO' | null;
  isCorrect: boolean | null;
  detectedAt: Date;
  expiresAt: Date;
}

// packages/types/src/analysis-log.ts
export interface AIAnalysisResult {
  prediction: 'YES' | 'NO';
  confidence: number;
  reasoning: string;
  keyFactors: string[];
  risks: string[];
  ambiguousTerms: string[];
}
```

---

## 5. API Specification

### 5.1 API Overview

| Endpoint Group | Base Path | Description |
|----------------|-----------|-------------|
| Health | `/health` | Health check |
| Opportunities | `/api/v1/opportunities` | Opportunity CRUD |
| Markets | `/api/v1/markets` | Market data queries |
| Settings | `/api/v1/settings` | User configuration |
| Stats | `/api/v1/stats` | Statistics data |

### 5.2 Key Endpoints

#### GET /api/v1/opportunities

**Parameters:**
- `status`: filter by status (detected, confirmed, expired, settled)
- `minConfidence`: minimum confidence score (0-100)
- `minYield`: minimum annualized yield (%)
- `sortBy`: expectedYield, confidenceScore, expiresAt
- `sortOrder`: asc, desc
- `page`, `pageSize`: pagination

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "market": { ... },
      "prediction": "YES",
      "confidenceScore": 92,
      "expectedYield": "182.5",
      "aiReasoning": "...",
      "status": "confirmed",
      "hoursRemaining": 18.5,
      "tradeUrl": "https://polymarket.com/..."
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "pageSize": 20,
    "hasMore": false
  }
}
```

#### GET /api/v1/opportunities/:id

Returns detailed opportunity with full AI analysis.

#### GET /api/v1/settings

Returns user configuration for filters and notifications.

#### PUT /api/v1/settings

Updates user configuration.

---

## 6. Components

### 6.1 Backend Modules (NestJS)

| Module | Responsibility | Key Services |
|--------|----------------|--------------|
| **MarketSyncModule** | Sync market data from Polymarket (30s interval) | MarketSyncService |
| **OpportunityDetectorModule** | Identify high-yield opportunities | OpportunityDetectorService, YieldCalculator |
| **AIAnalyzerModule** | LLM analysis of settlement rules | AIAnalyzerService, PromptBuilder |
| **NotificationModule** | Send Telegram notifications | NotificationService, TelegramService |
| **MarketModule** | Market data API | MarketController, MarketService |
| **OpportunityModule** | Opportunity API | OpportunityController, OpportunityService |
| **SettingsModule** | User settings API | SettingsController, SettingsService |
| **StatsModule** | Statistics API | StatsController, StatsService |

### 6.2 Frontend Components

```
apps/web/src/
├── app/                      # Next.js 15 App Router
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx
│   │   ├── opportunity/[id]/page.tsx
│   │   ├── stats/page.tsx
│   │   ├── settings/page.tsx
│   │   └── layout.tsx
├── components/               # Page-level components
│   ├── dashboard/
│   ├── opportunity/
│   └── settings/
├── hooks/                    # Custom hooks
│   ├── useOpportunities.ts
│   ├── useOpportunityDetail.ts
│   └── useSettings.ts
├── stores/                   # Zustand stores
│   └── ui-store.ts
└── lib/                      # Utilities
    ├── api-client.ts
    └── utils.ts
```

### 6.3 Shared Packages

| Package | Purpose | Contents |
|---------|---------|----------|
| `@polybrain/types` | Shared TypeScript types | Market, Opportunity, API types |
| `@polybrain/core` | Shared business logic | YieldCalculator, validators, constants |
| `@polybrain/ui` | Shared UI components | shadcn/ui based components |

---

## 7. External APIs

### 7.1 Polymarket CLOB API

- **Base URL**: `https://clob.polymarket.com`
- **Authentication**: None (public data)
- **Rate Limits**: ~100 req/min
- **Key Endpoints**:
  - `GET /markets` - Active markets list
  - `GET /markets/{condition_id}` - Market details
  - `GET /prices` - Market prices

### 7.2 OpenAI API

- **Base URL**: `https://api.openai.com/v1`
- **Authentication**: Bearer Token
- **Model**: gpt-4o
- **Key Endpoints**:
  - `POST /chat/completions` - Chat completion

### 7.3 Telegram Bot API

- **Base URL**: `https://api.telegram.org/bot{token}`
- **Authentication**: Bot Token
- **Key Endpoints**:
  - `POST /sendMessage` - Send notification

---

## 8. Core Workflows

### 8.1 Market Sync Workflow

```mermaid
sequenceDiagram
    participant Cron as Scheduler
    participant MSS as MarketSyncService
    participant PM as Polymarket API
    participant DB as PostgreSQL
    participant Redis as Redis

    Cron->>MSS: Every 30 seconds
    MSS->>PM: getActiveMarkets()
    PM-->>MSS: Market[]
    MSS->>DB: Upsert markets
    MSS->>Redis: Update cache
```

### 8.2 Opportunity Detection Workflow

```mermaid
sequenceDiagram
    participant Event as EventEmitter
    participant ODS as OpportunityDetector
    participant DB as PostgreSQL
    participant AAS as AIAnalyzer
    participant OpenAI as OpenAI

    Event->>ODS: markets.synced
    ODS->>DB: Query expiring markets
    ODS->>AAS: analyzeOpportunity()
    AAS->>OpenAI: Chat completion
    OpenAI-->>AAS: Analysis result
    AAS->>DB: Save analysis log
    ODS->>DB: Update opportunity status
```

---

## 9. Database Schema

### 9.1 Prisma 7 Configuration

> **Prisma 7 Breaking Change**: Database URL is now configured in `prisma.config.ts` instead of `schema.prisma`.

#### Configuration File (apps/api/prisma.config.ts)

```typescript
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: '../../prisma/schema.prisma',
  migrations: {
    path: '../../prisma/migrations',
    seed: 'npx ts-node --compiler-options {"module":"CommonJS"} seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
```

#### Schema File (prisma/schema.prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client"
  output   = "../apps/api/src/generated/prisma"
}

datasource db {
  provider = "postgresql"
  // URL configured in apps/api/prisma.config.ts (Prisma 7+)
}

enum MarketStatus {
  active
  closed
  resolved
}

enum MarketOutcome {
  YES
  NO
}

enum StrategyType {
  high_yield_auditor
}

enum OpportunityStatus {
  detected
  analysis_pending
  analysis_failed
  confirmed
  expired
  settled
}

enum AnalysisStatus {
  success
  failed
  retry
}

enum NotificationChannel {
  telegram
  discord
}

enum NotificationStatus {
  pending
  sent
  failed
}

model Market {
  id          String        @id
  question    String        @db.Text
  rules       String        @db.Text
  platform    String        @default("polymarket")
  status      MarketStatus  @default(active)
  endDate     DateTime      @map("end_date")
  yesPrice    Decimal       @map("yes_price") @db.Decimal(10, 6)
  noPrice     Decimal       @map("no_price") @db.Decimal(10, 6)
  liquidity   Decimal       @db.Decimal(18, 2)
  outcome     MarketOutcome?
  slug        String?
  createdAt   DateTime      @default(now()) @map("created_at")
  updatedAt   DateTime      @updatedAt @map("updated_at")
  syncedAt    DateTime      @default(now()) @map("synced_at")

  opportunities Opportunity[]

  @@index([status])
  @@index([endDate])
  @@index([status, endDate])
  @@map("markets")
}

model Opportunity {
  id              String            @id @default(uuid())
  marketId        String            @map("market_id")
  strategyType    StrategyType      @default(high_yield_auditor) @map("strategy_type")
  prediction      MarketOutcome?
  confidenceScore Int?              @map("confidence_score") @db.SmallInt
  expectedYield   Decimal?          @map("expected_yield") @db.Decimal(10, 2)
  entryPrice      Decimal?          @map("entry_price") @db.Decimal(10, 6)
  aiReasoning     String?           @map("ai_reasoning") @db.Text
  keyFactors      String[]          @map("key_factors")
  risks           String[]
  ambiguousTerms  String[]          @map("ambiguous_terms")
  status          OpportunityStatus @default(detected)
  actualOutcome   MarketOutcome?    @map("actual_outcome")
  isCorrect       Boolean?          @map("is_correct")
  detectedAt      DateTime          @default(now()) @map("detected_at")
  analyzedAt      DateTime?         @map("analyzed_at")
  confirmedAt     DateTime?         @map("confirmed_at")
  settledAt       DateTime?         @map("settled_at")
  expiresAt       DateTime          @map("expires_at")

  market          Market            @relation(fields: [marketId], references: [id], onDelete: Cascade)
  analysisLogs    AnalysisLog[]
  notifications   Notification[]

  @@index([marketId])
  @@index([status])
  @@index([confidenceScore])
  @@index([expectedYield(sort: Desc)])
  @@unique([marketId, strategyType, status])
  @@map("opportunities")
}

model AnalysisLog {
  id               String         @id @default(uuid())
  opportunityId    String         @map("opportunity_id")
  model            String         @default("gpt-4o")
  temperature      Decimal        @default(0.1) @db.Decimal(3, 2)
  promptContent    String         @map("prompt_content") @db.Text
  responseContent  String?        @map("response_content") @db.Text
  latencyMs        Int?           @map("latency_ms")
  promptTokens     Int?           @map("prompt_tokens")
  completionTokens Int?           @map("completion_tokens")
  totalTokens      Int?           @map("total_tokens")
  cost             Decimal?       @db.Decimal(10, 6)
  status           AnalysisStatus @default(success)
  errorMessage     String?        @map("error_message") @db.Text
  retryCount       Int            @default(0) @map("retry_count") @db.SmallInt
  createdAt        DateTime       @default(now()) @map("created_at")

  opportunity      Opportunity    @relation(fields: [opportunityId], references: [id], onDelete: Cascade)

  @@index([opportunityId])
  @@index([status])
  @@map("analysis_logs")
}

model UserConfig {
  id                   String    @id @default(uuid())
  minYieldThreshold    Decimal   @default(5) @map("min_yield_threshold") @db.Decimal(10, 2)
  minConfidence        Int       @default(80) @map("min_confidence") @db.SmallInt
  maxHoursToExpiry     Int       @default(24) @map("max_hours_to_expiry") @db.SmallInt
  minLiquidity         Decimal   @default(1000) @map("min_liquidity") @db.Decimal(18, 2)
  telegramChatId       String?   @map("telegram_chat_id")
  discordWebhookUrl    String?   @map("discord_webhook_url")
  notificationsEnabled Boolean   @default(false) @map("notifications_enabled")
  createdAt            DateTime  @default(now()) @map("created_at")
  updatedAt            DateTime  @updatedAt @map("updated_at")

  notifications        Notification[]

  @@map("user_configs")
}

model Notification {
  id            String              @id @default(uuid())
  opportunityId String              @map("opportunity_id")
  userConfigId  String?             @map("user_config_id")
  channel       NotificationChannel
  status        NotificationStatus  @default(pending)
  title         String?
  content       String              @db.Text
  externalId    String?             @map("external_id")
  errorMessage  String?             @map("error_message") @db.Text
  createdAt     DateTime            @default(now()) @map("created_at")
  sentAt        DateTime?           @map("sent_at")

  opportunity   Opportunity         @relation(fields: [opportunityId], references: [id], onDelete: Cascade)
  userConfig    UserConfig?         @relation(fields: [userConfigId], references: [id], onDelete: SetNull)

  @@index([opportunityId])
  @@index([status])
  @@map("notifications")
}

model SystemConfig {
  key       String   @id
  value     String   @db.Text
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("system_configs")
}
```

---

## 10. Project Structure

```
polybrain/
├── .github/
│   └── workflows/
│       ├── ci.yaml
│       ├── deploy-staging.yaml
│       └── deploy-production.yaml
├── apps/
│   ├── api/                        # NestJS backend
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── common/
│   │   │   ├── config/
│   │   │   ├── generated/          # Prisma generated client (Prisma 7)
│   │   │   │   └── prisma/
│   │   │   ├── prisma/
│   │   │   ├── redis/
│   │   │   ├── modules/
│   │   │   └── integrations/
│   │   ├── test/
│   │   ├── prisma.config.ts        # Prisma 7 configuration
│   │   ├── seed.ts                 # Database seed script
│   │   └── package.json
│   └── web/                        # Next.js frontend
│       ├── src/
│       │   ├── app/
│       │   ├── components/
│       │   ├── hooks/
│       │   ├── lib/
│       │   └── stores/
│       ├── public/
│       └── package.json
├── packages/
│   ├── types/
│   ├── core/
│   ├── ui/
│   └── eslint-config/
├── prisma/                         # Shared Prisma schema
│   ├── schema.prisma
│   └── migrations/
├── docker/
│   ├── api.Dockerfile
│   ├── web.Dockerfile
│   └── docker-compose.yml
├── docs/
│   ├── prd.md
│   └── architecture.md
├── .env.example
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.base.json
└── README.md
```

---

## 11. Development Workflow

### 11.1 Prerequisites

```bash
node --version  # >= 20.0.0
pnpm --version  # >= 8.0.0
docker --version
```

### 11.2 Initial Setup

```bash
# Clone and install
git clone https://github.com/your-org/polybrain.git
cd polybrain
pnpm install

# Setup environment
cp .env.example .env.local

# Start databases
docker-compose up -d postgres redis

# Initialize database
pnpm db:migrate
pnpm db:seed

# Start development
pnpm dev
```

### 11.3 Development Commands

```bash
pnpm dev              # Start all services
pnpm dev:api          # Start backend only (http://localhost:3001)
pnpm dev:web          # Start frontend only (http://localhost:3000)
pnpm test             # Run all tests
pnpm lint             # Run ESLint
pnpm typecheck        # Run TypeScript check
pnpm db:studio        # Open Prisma Studio
pnpm build            # Build all packages
```

---

## 12. Deployment Architecture

### 12.1 Environments

| Environment | Frontend URL | Backend URL | Purpose |
|-------------|--------------|-------------|---------|
| Development | localhost:3000 | localhost:3001 | Local development |
| Staging | staging.polybrain.app | api-staging.polybrain.app | Pre-release testing |
| Production | polybrain.app | api.polybrain.app | Production |

### 12.2 Railway Deployment (MVP)

- Frontend and backend deployed as Docker containers
- PostgreSQL and Redis as Railway add-ons
- GitHub Actions for CI/CD
- Auto-deploy on push to main/develop

---

## 13. Security

### 13.1 Security Measures

| Layer | Measure | Implementation |
|-------|---------|----------------|
| Frontend | XSS Prevention | React auto-escaping + CSP headers |
| Frontend | HTTPS | Railway enforced |
| Backend | Input Validation | class-validator + Zod |
| Backend | Rate Limiting | 100 req/min per IP |
| Backend | CORS | Whitelist domains |
| Backend | SQL Injection | Prisma parameterized queries |
| Secrets | Management | Environment variables only |

### 13.2 Environment Variables

```bash
# Required
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
OPENAI_API_KEY=sk-...

# Optional
TELEGRAM_BOT_TOKEN=...
TELEGRAM_DEFAULT_CHAT_ID=...

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
```

---

## 14. Testing Strategy

### 14.1 Test Pyramid

- **Unit Tests**: Core business logic (YieldCalculator, OpportunityDetector)
- **Integration Tests**: API endpoints, database operations
- **E2E Tests**: Phase 2

### 14.2 Coverage Targets (MVP)

| Layer | Target |
|-------|--------|
| Core business logic | 100% |
| API controllers | 80% |
| Frontend components | 60% |

---

## 15. Coding Standards

### 15.1 Critical Rules

| Rule | Description |
|------|-------------|
| **Type Sharing** | Define types in `packages/types` and import from there |
| **API Calls** | Never make direct HTTP calls - use service layer |
| **Environment Variables** | Access only through ConfigService |
| **Error Handling** | All API routes must use standard error handler |
| **Decimal Math** | **Mandatory Decimal.js** for financial calculations |
| **Logging** | No console.log in production - use Pino |

### 15.2 Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Components | PascalCase | `OpportunityCard.tsx` |
| Hooks | camelCase + use | `useOpportunities.ts` |
| API Routes | kebab-case | `/api/v1/opportunities` |
| DB Tables | snake_case | `analysis_logs` |
| DB Columns | snake_case | `confidence_score` |

---

## 16. Error Handling

### 16.1 Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "OPPORTUNITY_NOT_FOUND",
    "message": "Opportunity with ID ... not found",
    "details": { "id": "..." }
  },
  "timestamp": "2026-01-03T10:00:00.000Z",
  "requestId": "req_abc123"
}
```

### 16.2 Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `BAD_REQUEST` | 400 | Invalid request parameters |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 422 | Request validation failed |
| `TOO_MANY_REQUESTS` | 429 | Rate limit exceeded |
| `INTERNAL_ERROR` | 500 | Unexpected server error |
| `BAD_GATEWAY` | 502 | External service error |

---

## 17. Monitoring

### 17.1 Health Check

```
GET /health

{
  "status": "healthy",
  "timestamp": "2026-01-03T10:00:00.000Z",
  "version": "1.0.0",
  "services": {
    "database": "healthy",
    "redis": "healthy",
    "polymarket": "healthy"
  }
}
```

### 17.2 Key Metrics

| Metric | Alert Threshold |
|--------|-----------------|
| Market sync duration | > 30s |
| AI analysis duration | > 15s |
| AI daily cost | > $10 |
| API error rate | > 1% |
| API P95 latency | > 500ms |

---

## 18. Appendix

### 18.1 Glossary

| Term | Definition |
|------|------------|
| **Polymarket** | Polygon blockchain-based prediction market platform |
| **Resolution Criteria** | Settlement rules defining when/how event outcome is determined |
| **High-Yield Auditor** | Strategy for low-risk arbitrage on nearly-settled markets |
| **CLOB** | Central Limit Order Book |
| **CTF** | Conditional Token Framework |

### 18.2 References

- [Polymarket API Docs](https://docs.polymarket.com/)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Next.js 15 Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)

---

*Document End*
