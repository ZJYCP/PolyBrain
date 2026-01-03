# PolyBrain

> AI-Powered Polymarket Trading Assistant

PolyBrain is an intelligent trading assistant that helps identify high-yield opportunities on Polymarket using AI analysis.

## Tech Stack

| Category | Technology |
|----------|------------|
| **Runtime** | Node.js 20 LTS |
| **Package Manager** | pnpm 8.x (workspaces) |
| **Backend** | NestJS 10.x + TypeScript |
| **Frontend** | Next.js 15.x + React 19 + Tailwind CSS |
| **Database** | PostgreSQL 16 + Prisma ORM |
| **Cache** | Redis 7.x |
| **AI** | OpenAI GPT-4o |

## Prerequisites

- Node.js >= 20.0.0
- pnpm >= 8.0.0
- Docker & Docker Compose (for local databases)

## Getting Started

### 1. Clone and Install

```bash
git clone https://github.com/your-org/polybrain.git
cd polybrain
pnpm install
```

### 2. Setup Environment

```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

### 3. Start Databases

```bash
docker-compose -f docker/docker-compose.yml up -d
```

### 4. Initialize Database (after Story 1.2)

```bash
pnpm db:migrate
pnpm db:seed
```

### 5. Start Development

```bash
# Start all services
pnpm dev

# Or start individually
pnpm dev:api   # Backend at http://localhost:3001
pnpm dev:web   # Frontend at http://localhost:3000
```

## Project Structure

```
polybrain/
├── apps/
│   ├── api/                 # NestJS backend
│   └── web/                 # Next.js frontend
├── packages/
│   ├── core/                # Shared business logic
│   ├── types/               # Shared TypeScript types
│   └── ui/                  # Shared UI components
├── prisma/                  # Database schema
├── docker/                  # Docker configurations
├── docs/                    # Documentation
│   ├── prd.md              # Product Requirements
│   ├── architecture.md     # Technical Architecture
│   └── front-end-spec.md   # UI/UX Specification
├── pnpm-workspace.yaml      # Workspace configuration
├── package.json             # Root package.json
├── tsconfig.base.json       # Shared TypeScript config
└── .env.example             # Environment template
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all services in development mode |
| `pnpm dev:api` | Start backend only (port 3001) |
| `pnpm dev:web` | Start frontend only (port 3000) |
| `pnpm build` | Build all packages |
| `pnpm lint` | Run ESLint |
| `pnpm format` | Format code with Prettier |
| `pnpm typecheck` | Run TypeScript type checking |
| `pnpm test` | Run all tests |
| `pnpm db:migrate` | Run Prisma migrations |
| `pnpm db:studio` | Open Prisma Studio |
| `pnpm clean` | Remove all build artifacts |

## API Endpoints

### Health Check

```
GET http://localhost:3001/health

Response:
{
  "status": "ok",
  "timestamp": "2026-01-03T10:00:00.000Z",
  "version": "0.0.1"
}
```

## Documentation

- [Product Requirements Document](./docs/prd.md)
- [Technical Architecture](./docs/architecture.md)
- [Frontend Specification](./docs/front-end-spec.md)

## Development Workflow

1. **Epic 1**: Infrastructure & Data Pipeline
   - Story 1.1: Project initialization ✅
   - Story 1.2: Database design & ORM ✅
   - Story 1.3: Polymarket API integration ✅
   - Story 1.4: Resolution criteria extraction 🚧 (Next)

2. **Epic 2**: High-Yield Auditor Strategy & Dashboard
   - Story 2.1-2.7: See PRD for details

## License

Private - All rights reserved
