# PolyBrain 产品需求文档 (PRD)

> **版本**: 1.0
> **最后更新**: 2026-01-03
> **作者**: PM Agent (John)

---

## 1. 目标与背景

### 1.1 Goals

- 构建一个基于 AI 的 Polymarket 智能交易辅助系统
- MVP 阶段专注于"高息审计员"策略，实现确定性套利机会的自动发现与提醒
- 提供直观的 Web Dashboard，实时展示市场机会与 AI 分析结果
- 验证 AI 在预测市场中判断"即将结算"事件的准确率与可行性
- 建立可扩展的技术架构，支持后续策略模块的接入

### 1.2 Background Context

Polymarket 是一个基于区块链的预测市场平台，用户可以对各种事件（政治、体育、加密货币等）的结果进行交易。在事件即将结算（<24h）且结果已基本确定的情况下，市场上常存在 1-3% 的价差机会。人类交易员受限于：

1. **信息过载**：无法 24/7 监控数千个市场
2. **规则模糊**：难以快速解读每个市场的结算规则
3. **执行延迟**：手动操作可能错过最佳时机

PolyBrain 旨在通过 AI 自动化解决这些问题，从"高息审计员"策略切入，逐步扩展到更复杂的交易策略。

### 1.3 Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2026-01-03 | 1.0 | 初始 PRD 创建，定义 MVP 范围 | PM Agent |

---

## 2. 需求规格

### 2.1 功能需求 (Functional Requirements)

#### 核心功能

- **FR1**: 系统应能通过 Polymarket API 获取所有活跃市场的实时数据（价格、流动性、到期时间）
- **FR2**: 系统应能自动识别"即将结算"的市场（到期时间 < 24 小时）
- **FR3**: 系统应能抓取并解析每个市场的 Resolution Criteria（结算规则）
- **FR4**: 系统应调用 LLM 分析市场结算规则，判断结果是否已确定
- **FR5**: 系统应计算每个机会的预期收益率（考虑价格、Gas 费、时间成本）
- **FR6**: 系统应在 Web Dashboard 上展示所有检测到的套利机会，按收益率排序

#### 用户交互

- **FR7**: 用户应能通过 Dashboard 查看当前所有高息机会的列表
- **FR8**: 用户应能点击任意机会查看 AI 的详细分析理由（Chain of Thought）
- **FR9**: 用户应能配置监控参数（最小收益率阈值、最小流动性、到期时间范围）
- **FR10**: 用户应能一键复制交易链接，跳转到 Polymarket 手动执行交易
- **FR11**: 系统应支持 Telegram/Discord 消息推送，通知用户新的高息机会

#### 数据管理

- **FR12**: 系统应记录所有检测到的机会及其最终结果，用于后续准确率分析
- **FR13**: 用户应能在 Dashboard 查看历史机会的统计数据（命中率、平均收益等）

### 2.2 非功能需求 (Non-Functional Requirements)

- **NFR1**: 市场数据刷新频率应 ≤ 30 秒，确保机会的时效性
- **NFR2**: LLM 分析响应时间应 < 10 秒，保证用户体验
- **NFR3**: 系统应支持至少 500 个市场的并发监控
- **NFR4**: Web Dashboard 首屏加载时间应 < 3 秒
- **NFR5**: 系统应在 LLM API 失败时具备重试机制（最多 3 次，指数退避）
- **NFR6**: 敏感配置（API Keys）应通过环境变量管理，不得硬编码
- **NFR7**: 系统应记录所有 AI 决策的完整日志，支持事后审计

---

## 3. 用户界面设计目标

### 3.1 Overall UX Vision

采用**深色专业终端风格** (Dark Mode)，营造专业量化交易的氛围。界面简洁高效，核心信息一目了然，避免视觉干扰。

### 3.2 Key Interaction Paradigms

- **信息层级清晰**: 机会列表 → 详情面板 → AI 分析
- **零学习成本**: 首次用户无需培训即可理解界面
- **一键操作**: 从发现机会到执行交易的最短路径

### 3.3 Core Screens and Views

| 屏幕 | 描述 |
|------|------|
| **Dashboard 首页** | 显示当前活跃的高息机会列表，按收益率排序 |
| **机会详情页** | 展示单个市场的完整信息、AI 分析理由、交易入口 |
| **设置页面** | 配置监控参数、通知偏好、API 连接状态 |
| **历史统计页** | 展示历史机会的命中率、收益统计、趋势图表 |

### 3.4 Accessibility

WCAG AA 基础合规（色彩对比度、键盘导航）

### 3.5 Branding

- 主色调：深蓝/紫色渐变（#1a1a2e → #16213e）
- 强调色：青绿色 (#00d9ff) 用于正向指标
- 警告色：橙红色 (#ff6b6b) 用于风险提示
- 字体：JetBrains Mono（代码/数字）+ Inter（正文）

### 3.6 Target Device and Platforms

Web Responsive - 优先桌面端体验，兼容平板

---

## 4. 技术假设

### 4.1 Repository Structure

**Monorepo** - 使用 pnpm workspaces 管理前后端代码

```
polybrain/
├── apps/
│   ├── api/          # NestJS 后端服务
│   └── web/          # Next.js 前端应用
├── packages/
│   ├── core/         # 共享业务逻辑
│   ├── types/        # 共享 TypeScript 类型
│   └── ui/           # 共享 UI 组件库
└── tools/            # 构建脚本、配置
```

### 4.2 Service Architecture

**模块化单体 (Modular Monolith)** - MVP 阶段采用单一 NestJS 服务，内部按模块划分：

| 模块 | 职责 |
|------|------|
| `market-sync` | 定时同步 Polymarket 市场数据 |
| `opportunity-detector` | 识别高息机会 |
| `ai-analyzer` | 调用 LLM 分析结算规则 |
| `notification` | 推送通知（Telegram/Discord） |
| `api` | RESTful API 供前端调用 |

### 4.3 Testing Requirements

- **单元测试**: 核心业务逻辑 100% 覆盖（机会检测算法、收益计算）
- **集成测试**: API 端点、数据库操作
- **E2E 测试**: MVP 阶段暂不要求，Phase 2 引入

### 4.4 Additional Technical Assumptions

- **后端**: Node.js 20 LTS + NestJS + TypeScript
- **前端**: Next.js 14 + React + Tailwind CSS + shadcn/ui
- **数据库**: PostgreSQL (Prisma ORM) + Redis (缓存)
- **AI**: OpenAI GPT-4o (主推理) + Claude 3.5 Sonnet (规则验证，可选)
- **区块链**: Ethers.js v6 + @polymarket/clob-client
- **部署**: Docker + Railway/Fly.io (MVP) → AWS/GCP (生产)
- **数学计算**: 强制使用 Decimal.js，禁止原生浮点数计算金额

---

## 5. Epic List

> MVP 范围控制在 2 个 Epic，聚焦核心价值验证

### Epic 1: 基础设施与数据管道
建立项目骨架、数据库、Polymarket API 集成，实现市场数据的自动同步与存储。

### Epic 2: 高息审计员策略与 Dashboard
实现核心的"高息审计员"策略，包括 AI 分析、机会检测、Web Dashboard 展示与通知推送。

---

## 6. Epic Details

### Epic 1: 基础设施与数据管道

**目标**: 建立一个稳定的数据采集系统，能够自动同步 Polymarket 市场数据并持久化存储，为后续策略模块提供可靠的数据基础。

---

#### Story 1.1: 项目初始化与开发环境搭建

**As a** 开发者,
**I want** 一个配置完善的 Monorepo 项目结构,
**so that** 我可以在一致的开发环境中高效开发前后端代码。

**Acceptance Criteria:**
1. 使用 pnpm workspaces 初始化 Monorepo 结构
2. 创建 `apps/api` (NestJS) 和 `apps/web` (Next.js) 两个应用
3. 配置 TypeScript、ESLint、Prettier 统一代码风格
4. 配置 `.env.example` 模板，包含必要的环境变量占位符
5. 创建 README.md，包含本地开发启动说明
6. 后端 `/health` 端点返回 `{ status: "ok" }`

---

#### Story 1.2: 数据库设计与 ORM 配置

**As a** 系统,
**I want** 一个结构良好的数据库架构,
**so that** 可以持久化存储市场数据和机会记录。

**Acceptance Criteria:**
1. 使用 Prisma 定义 `Market`、`Opportunity`、`AnalysisLog` 三张核心表
2. `Market` 表包含：id、question、rules、platform、status、endDate、lastPrice、liquidity
3. `Opportunity` 表包含：id、marketId、strategyType、aiReasoning、confidenceScore、expectedYield、status
4. 数据库迁移脚本可正常执行 (`prisma migrate dev`)
5. 种子脚本可插入测试数据 (`prisma db seed`)

---

#### Story 1.3: Polymarket API 集成与市场同步

**As a** 系统,
**I want** 自动从 Polymarket 获取市场数据,
**so that** 策略模块可以基于实时数据进行分析。

**Acceptance Criteria:**
1. 集成 `@polymarket/clob-client` SDK
2. 实现 `MarketSyncService`，能够获取所有活跃市场列表
3. 实现定时任务（Cron），每 30 秒同步市场数据
4. 市场数据正确存入数据库，包含价格、流动性、到期时间
5. 实现 API 速率限制保护（使用 bottleneck 库）
6. 错误处理：API 失败时记录日志并在下次周期重试

---

#### Story 1.4: 结算规则抓取与存储

**As a** 系统,
**I want** 获取每个市场的 Resolution Criteria,
**so that** AI 可以分析规则判断事件结果。

**Acceptance Criteria:**
1. 从 Polymarket API 或页面抓取市场的 Resolution Criteria
2. 规则内容存储到 `Market.rules` 字段
3. 支持规则的增量更新（仅当规则变化时更新）
4. 规则抓取失败的市场标记为 `rules_pending`，不阻塞其他市场

---

### Epic 2: 高息审计员策略与 Dashboard

**目标**: 实现核心的"高息审计员"策略，通过 AI 分析识别即将结算且结果已确定的市场机会，并通过 Web Dashboard 和消息推送呈现给用户。

---

#### Story 2.1: 高息机会检测算法

**As a** 系统,
**I want** 自动识别符合"高息审计员"条件的市场,
**so that** 只有高质量的机会进入 AI 分析流程。

**Acceptance Criteria:**
1. 实现 `OpportunityDetectorService`
2. 筛选条件：到期时间 < 24h、YES 或 NO 价格 > $0.95、流动性 > $1000
3. 检测到的候选机会写入 `Opportunity` 表，状态为 `detected`
4. 提供可配置的筛选参数（通过环境变量或数据库配置）

---

#### Story 2.2: AI 规则分析与置信度评分

**As a** 系统,
**I want** 调用 LLM 分析市场规则并判断结果确定性,
**so that** 用户可以信任系统推荐的机会。

**Acceptance Criteria:**
1. 实现 `AiAnalyzerService`，使用 LangChain.js 管理 Prompt
2. Prompt 包含：市场问题、结算规则、当前价格、相关新闻（可选）
3. LLM 返回结构化 JSON：`{ prediction: "YES"|"NO", confidence: 0-100, reasoning: string }`
4. 置信度 > 80 的机会标记为 `high_confidence`
5. 完整的 AI 分析记录存入 `AnalysisLog` 表（包含 prompt、response、latency）
6. API 失败时实现指数退避重试（最多 3 次）

---

#### Story 2.3: 收益率计算与排序

**As a** 用户,
**I want** 看到每个机会的预期年化收益率,
**so that** 我可以快速比较和选择最优机会。

**Acceptance Criteria:**
1. 实现 `YieldCalculator` 工具类
2. 收益率公式：`(1 - price) / price * (365 / hoursRemaining * 24) * 100`
3. 使用 Decimal.js 进行所有计算，避免浮点数精度问题
4. 考虑 Gas 费用对净收益的影响（可配置 Gas 成本参数）
5. 机会列表按年化收益率降序排列

---

#### Story 2.4: Dashboard 机会列表页

**As a** 用户,
**I want** 在 Web 界面查看所有高息机会,
**so that** 我可以快速发现和评估套利机会。

**Acceptance Criteria:**
1. 创建 Next.js 页面 `/dashboard`
2. 展示机会列表，每条包含：市场问题（截断）、当前价格、预期收益率、到期时间、置信度
3. 支持按收益率、置信度、到期时间排序
4. 实现自动刷新（每 30 秒）或手动刷新按钮
5. 空状态展示友好提示"暂无高息机会"
6. 响应式设计，桌面端优先

---

#### Story 2.5: 机会详情页与 AI 分析展示

**As a** 用户,
**I want** 查看单个机会的完整分析,
**so that** 我可以理解 AI 的推理过程并做出决策。

**Acceptance Criteria:**
1. 创建详情页 `/opportunity/[id]`
2. 展示完整市场信息：问题、规则原文、当前价格、历史价格图（可选）
3. 展示 AI 分析：预测结果、置信度、推理过程（Chain of Thought）
4. 提供"前往交易"按钮，跳转到 Polymarket 对应市场页面
5. 展示风险提示："AI 分析仅供参考，投资需谨慎"

---

#### Story 2.6: 用户设置与通知配置

**As a** 用户,
**I want** 配置我的监控偏好和通知方式,
**so that** 系统只推送我关心的机会。

**Acceptance Criteria:**
1. 创建设置页面 `/settings`
2. 可配置项：最小收益率阈值、最小置信度、到期时间范围
3. 支持 Telegram Bot Token 配置（用于推送通知）
4. 配置保存到数据库，与用户会话关联（或本地存储 MVP）
5. 配置变更立即生效

---

#### Story 2.7: Telegram 通知推送

**As a** 用户,
**I want** 通过 Telegram 接收新机会通知,
**so that** 我不需要一直盯着 Dashboard。

**Acceptance Criteria:**
1. 实现 `NotificationService`，支持 Telegram Bot API
2. 新的高置信度机会（>80）自动推送通知
3. 通知内容包含：市场问题、预期收益率、置信度、Dashboard 链接
4. 支持通知去重（同一机会 1 小时内不重复推送）
5. 通知发送失败时记录日志，不阻塞主流程

---

## 7. 风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| Polymarket API 变更/限制 | 数据无法获取 | 实现 API 版本监控，预留爬虫备选方案 |
| LLM 幻觉导致误判 | 资金损失 | MVP 仅做信号提示，不自动交易；记录所有决策供审计 |
| Gas 费波动影响收益 | 实际收益低于预期 | 动态获取 Gas 价格，低于阈值时暂停推荐 |
| 规则模糊导致结算争议 | 预测错误 | AI 高亮模糊词汇，低置信度时标记警告 |

---

## 8. 成功指标 (KPIs)

| 指标 | MVP 目标 | 测量方式 |
|------|----------|----------|
| AI 预测准确率 | > 85% | 对比预测结果与实际结算 |
| 机会覆盖率 | > 70% | 检测到的机会 / 实际存在的高息机会 |
| 系统可用性 | > 99% | 监控服务在线时长 |
| 平均响应时间 | < 5s | AI 分析请求到结果返回 |

---

## 9. Next Steps

### 9.1 Architect Prompt

> 请基于此 PRD 创建技术架构文档。重点关注：
> 1. Monorepo 项目结构详细设计
> 2. NestJS 模块划分与依赖关系
> 3. Polymarket API 集成的技术细节
> 4. LLM 调用的 Prompt 工程与错误处理
> 5. 数据库 Schema 的完整定义

### 9.2 UX Expert Prompt

> 请基于此 PRD 创建 UI/UX 设计规范。重点关注：
> 1. Dashboard 机会列表的信息层级设计
> 2. 深色主题的色彩系统与组件库
> 3. 移动端适配策略
> 4. 关键用户流程的交互原型

---

## 附录 A: 术语表

| 术语 | 定义 |
|------|------|
| **Polymarket** | 基于 Polygon 区块链的预测市场平台 |
| **Resolution Criteria** | 市场结算规则，定义何时/如何判定事件结果 |
| **高息审计员** | 针对即将结算、结果已定的市场进行低风险套利的策略 |
| **CLOB** | Central Limit Order Book，中央限价订单簿 |
| **CTF** | Conditional Token Framework，条件代币框架 |

---

*文档结束*
