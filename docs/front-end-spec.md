# PolyBrain 前端设计规范

> **Version**: 1.0
> **Last Updated**: 2026-01-03
> **Author**: Sally (UX Expert Agent)

---

## 1. 简介

### 1.1 文档目的

本文档定义 PolyBrain 前端应用的完整设计规范，包括用户体验目标、信息架构、用户流程、组件库、视觉风格、响应式策略、可访问性要求及性能标准。作为设计与开发的权威参考，确保产品体验的一致性。

### 1.2 UX 目标

| 目标 | 描述 | 成功指标 |
|-----|------|---------|
| **即时价值感知** | 用户首次访问即理解产品价值 | 首屏展示核心机会，3 秒内理解 |
| **决策效率最大化** | 最少点击完成"发现→评估→行动" | 机会详情到交易 ≤ 2 次点击 |
| **信任透明度** | 展示 AI 推理过程，建立信任 | AI 分析完整可见，风险明确标注 |
| **专业终端体验** | 营造量化交易的专业氛围 | 深色主题、高信息密度、流畅动画 |

### 1.3 目标用户画像

| Persona | 描述 | 核心需求 |
|---------|------|---------|
| **Alex - 加密交易员** | 28岁，全职交易员，日均交易 5-10 次 | 快速发现机会、一键交易、实时通知 |
| **Jordan - 兼职投资者** | 35岁，软件工程师，业余关注 Polymarket | 简单易懂、移动端查看、风险提示 |
| **Sam - 量化研究员** | 32岁，数据科学家，研究预测市场 | 完整数据、AI 推理细节、历史统计 |

### 1.4 设计原则

1. **信息密度优先**: 单屏展示最大化有效信息
2. **渐进式披露**: 核心信息直接展示，细节按需展开
3. **零学习成本**: 界面自解释，首次用户无需教程
4. **一致性**: 组件行为、交互模式全局统一
5. **容错设计**: 防止误操作，提供撤销机会

---

## 2. 信息架构 (IA)

### 2.1 站点地图

```
PolyBrain Web App
│
├── / (Landing → Redirect to /dashboard)
│
├── /dashboard                    [核心页面]
│   ├── 机会列表 (主视图)
│   ├── 筛选器面板
│   └── 快速统计卡片
│
├── /opportunity/[id]             [详情页]
│   ├── 市场信息区
│   ├── AI 分析面板
│   ├── 价格/流动性图表
│   └── 操作区 (交易链接)
│
├── /stats                        [统计页]
│   ├── 准确率趋势图
│   ├── 收益分布图
│   └── 历史机会表格
│
├── /settings                     [设置页]
│   ├── 筛选偏好设置
│   ├── 通知配置
│   └── API 连接状态
│
└── /health (API Only)            [健康检查]
```

### 2.2 导航结构

**主导航 (侧边栏/底部 Tab)**:
| 项目 | 图标 | 路由 | 描述 |
|-----|------|------|------|
| Dashboard | `LayoutDashboard` | /dashboard | 机会总览 |
| Stats | `BarChart3` | /stats | 历史统计 |
| Settings | `Settings` | /settings | 偏好设置 |

**次级导航**: 无 (MVP 扁平结构)

### 2.3 内容层级

```
机会卡片 (OpportunityCard)
├── L1: 核心信息 (始终可见)
│   ├── 市场问题 (截断 80 字符)
│   ├── 预期收益率 (大字加粗)
│   ├── 置信度徽章
│   └── 剩余时间
│
├── L2: 补充信息 (悬停/展开)
│   ├── 当前价格 (YES/NO)
│   ├── 流动性
│   └── AI 推理摘要 (前 100 字符)
│
└── L3: 完整详情 (点击进入详情页)
    ├── 完整市场规则
    ├── AI 完整推理
    ├── 风险因素
    └── 历史价格图表
```

---

## 3. 用户流程 (User Flows)

### 3.1 核心流程：发现并评估机会

```mermaid
flowchart TD
    A[进入 Dashboard] --> B{有高息机会?}
    B -->|是| C[浏览机会列表]
    B -->|否| D[显示空状态提示]

    C --> E[查看机会卡片]
    E --> F{需要更多信息?}

    F -->|否| G[点击 '前往交易']
    F -->|是| H[点击卡片进入详情]

    H --> I[阅读 AI 分析]
    I --> J{决定投资?}

    J -->|是| G
    J -->|否| K[返回列表]

    G --> L[跳转 Polymarket]
    L --> M[完成交易]

    D --> N[调整筛选条件]
    N --> B
```

### 3.2 筛选流程

```mermaid
flowchart LR
    A[点击筛选按钮] --> B[展开筛选面板]
    B --> C[调整参数]
    C --> D[实时更新列表]
    D --> E{满意结果?}
    E -->|是| F[关闭面板]
    E -->|否| C
    F --> G[保存为默认]
```

### 3.3 设置通知流程

```mermaid
flowchart TD
    A[进入 Settings] --> B[Telegram 配置区]
    B --> C[输入 Bot Token]
    C --> D[点击测试连接]
    D --> E{连接成功?}
    E -->|是| F[保存配置]
    E -->|否| G[显示错误提示]
    G --> C
    F --> H[启用通知开关]
    H --> I[设置阈值]
    I --> J[保存完成]
```

### 3.4 查看历史统计流程

```mermaid
flowchart TD
    A[进入 Stats 页面] --> B[加载统计数据]
    B --> C[展示准确率卡片]
    C --> D[展示趋势图表]
    D --> E{需要筛选?}
    E -->|是| F[选择时间范围]
    F --> G[更新图表]
    G --> E
    E -->|否| H[查看详细表格]
    H --> I[点击单条记录]
    I --> J[跳转历史机会详情]
```

### 3.5 实时刷新流程

```mermaid
flowchart LR
    A[Dashboard 加载] --> B[启动 30s 定时器]
    B --> C[自动获取新数据]
    C --> D{有新机会?}
    D -->|是| E[高亮新卡片]
    D -->|否| F[静默更新]
    E --> G[显示 Toast 通知]
    F --> B
    G --> B
```

---

## 4. 组件库与设计系统

### 4.1 设计系统策略

PolyBrain 采用 **shadcn/ui** 作为基础组件库，结合 **Tailwind CSS** 和 **Radix UI** 原语构建：

- **代码所有权**: 组件直接复制到项目中，可完全自定义
- **无运行时依赖**: 无需安装 npm 包，减少 bundle 体积
- **类型安全**: 完整的 TypeScript 支持
- **可访问性内置**: Radix UI 提供 WCAG AA 级别支持

### 4.2 组件层级结构

```
packages/ui/
├── primitives/           # 基础原语 (来自 Radix UI)
│   ├── button.tsx
│   ├── dialog.tsx
│   ├── dropdown-menu.tsx
│   ├── tooltip.tsx
│   └── ...
├── components/           # 业务无关组件
│   ├── Badge.tsx
│   ├── Card.tsx
│   ├── DataTable.tsx
│   ├── Skeleton.tsx
│   └── ...
└── domain/              # PolyBrain 专属业务组件
    ├── OpportunityCard.tsx
    ├── ConfidenceBadge.tsx
    ├── YieldDisplay.tsx
    ├── MarketStatusBadge.tsx
    ├── PriceDisplay.tsx
    ├── TimeRemaining.tsx
    └── AIReasoningPanel.tsx
```

### 4.3 核心业务组件

#### OpportunityCard 机会卡片

```tsx
interface OpportunityCardProps {
  opportunity: Opportunity;
  variant?: 'compact' | 'expanded';
  showActions?: boolean;
  onTradeClick?: () => void;
}
```

**视觉规范**:
| 元素 | 规格 |
|------|------|
| 卡片背景 | `bg-slate-900/50 backdrop-blur` |
| 边框 | `border border-slate-700/50` |
| 圆角 | `rounded-xl` (12px) |
| 内边距 | `p-4` (16px) |
| 悬停效果 | `hover:border-cyan-500/30 transition-colors` |

**状态变体**:
- **Default**: 标准展示
- **Highlight**: 高收益率 (>50%) 青绿色发光边框
- **Warning**: 即将到期 (<2h) 橙色脉冲动画
- **Expired**: 灰度化 + 0.6 透明度

#### ConfidenceBadge 置信度徽章

```tsx
interface ConfidenceBadgeProps {
  score: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}
```

**颜色映射**:
| 置信度范围 | 颜色 | Tailwind Class |
|-----------|------|----------------|
| 90-100 | 翠绿 | `text-emerald-400 bg-emerald-400/10` |
| 80-89 | 青绿 | `text-cyan-400 bg-cyan-400/10` |
| 70-79 | 琥珀 | `text-amber-400 bg-amber-400/10` |
| <70 | 红色 | `text-red-400 bg-red-400/10` |

#### YieldDisplay 收益率展示

```tsx
interface YieldDisplayProps {
  value: Decimal;
  format?: 'percentage' | 'decimal';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSign?: boolean;
}
```

**排版规范**:
| 尺寸 | 字体大小 | 字重 |
|-----|---------|-----|
| sm | 14px | medium |
| md | 18px | semibold |
| lg | 24px | bold |
| xl | 32px | extrabold (Dashboard Hero) |

#### MarketStatusBadge 市场状态徽章

```tsx
type MarketStatus = 'active' | 'closed' | 'resolved';

interface MarketStatusBadgeProps {
  status: MarketStatus;
  outcome?: 'YES' | 'NO';
}
```

**状态样式**:
| 状态 | 颜色 | 图标 |
|-----|------|-----|
| active | 绿色脉冲点 | `●` |
| closed | 琥珀静态 | `○` |
| resolved (YES) | 翠绿 | `✓` |
| resolved (NO) | 红色 | `✗` |

#### PriceDisplay 价格展示

```tsx
interface PriceDisplayProps {
  yesPrice: Decimal;
  noPrice: Decimal;
  highlight?: 'yes' | 'no' | 'none';
  showDelta?: boolean;
}
```

#### TimeRemaining 剩余时间

```tsx
interface TimeRemainingProps {
  expiresAt: Date;
  variant?: 'text' | 'countdown' | 'progress';
  urgencyThreshold?: number; // 小时
}
```

**紧迫度指示**:
| 剩余时间 | 样式 |
|---------|------|
| > 24h | 普通白色文字 |
| 12-24h | 琥珀色 |
| 2-12h | 橙色 + 轻微脉冲 |
| < 2h | 红色 + 强脉冲动画 |

#### AIReasoningPanel AI 推理面板

```tsx
interface AIReasoningPanelProps {
  reasoning: string;
  keyFactors: string[];
  risks: string[];
  ambiguousTerms: string[];
  model: string;
  latencyMs: number;
}
```

**布局结构**:
```
┌─────────────────────────────────────────┐
│ 🤖 AI 分析  │ GPT-4o │ 1.2s           │
├─────────────────────────────────────────┤
│ 推理过程                                │
│ ─────────────────────────────────────── │
│ [Markdown 渲染的推理文本]               │
├─────────────────────────────────────────┤
│ ✓ 关键因素          ⚠️ 风险点          │
│ • Factor 1          • Risk 1           │
│ • Factor 2          • Risk 2           │
├─────────────────────────────────────────┤
│ 📌 模糊条款警告                         │
│ [ambiguous term 1] [ambiguous term 2]  │
└─────────────────────────────────────────┘
```

### 4.4 通用 UI 组件

| 组件 | 来源 | 自定义程度 |
|-----|------|----------|
| Button | shadcn/ui | 添加 `loading` 状态 |
| Card | shadcn/ui | 深色主题适配 |
| Dialog | shadcn/ui | 动画增强 |
| Dropdown | shadcn/ui | 原生使用 |
| Skeleton | shadcn/ui | 脉冲动画 |
| Toast | shadcn/ui | 位置改为右下角 |
| DataTable | TanStack Table + shadcn | 高度自定义 |
| Tooltip | shadcn/ui | 原生使用 |
| Badge | shadcn/ui | 添加业务变体 |

---

## 5. 品牌与样式指南

### 5.1 设计理念

PolyBrain 采用 **深色专业终端风格 (Dark Terminal Aesthetic)**，融合：

- **金融终端的专业感** - 信息密度高、数据可视化清晰
- **加密货币的未来感** - 渐变色彩、发光效果、玻璃拟态
- **极简主义的克制** - 避免视觉噪音，聚焦核心信息

### 5.2 色彩系统

#### 主色板 (Primary Palette)

| 名称 | Hex | CSS 变量 | 用途 |
|-----|-----|---------|------|
| **Deep Navy** | `#1a1a2e` | `--color-bg-primary` | 页面主背景 |
| **Midnight Blue** | `#16213e` | `--color-bg-secondary` | 卡片背景 |
| **Slate Dark** | `#0f172a` | `--color-bg-tertiary` | 输入框背景 |

#### 强调色 (Accent Colors)

| 名称 | Hex | 用途 | Tailwind |
|-----|-----|------|----------|
| **Cyber Cyan** | `#00d9ff` | 正向指标、CTA 按钮 | `cyan-400` |
| **Neon Green** | `#10b981` | 成功状态、盈利 | `emerald-500` |
| **Warning Coral** | `#ff6b6b` | 风险提示、负向 | `red-400` |
| **Alert Amber** | `#f59e0b` | 警告、注意 | `amber-500` |
| **Purple Glow** | `#8b5cf6` | 高亮、特殊状态 | `violet-500` |

#### 语义色 (Semantic Colors)

```css
:root {
  /* 状态颜色 */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
  --color-info: #3b82f6;

  /* 文字颜色 */
  --color-text-primary: #f8fafc;    /* slate-50 */
  --color-text-secondary: #94a3b8;  /* slate-400 */
  --color-text-muted: #64748b;      /* slate-500 */
  --color-text-disabled: #475569;   /* slate-600 */

  /* 边框 */
  --color-border-default: #334155;  /* slate-700 */
  --color-border-hover: #475569;    /* slate-600 */
  --color-border-focus: #00d9ff;    /* cyan-400 */
}
```

#### 渐变色 (Gradients)

| 名称 | 定义 | 用途 |
|-----|------|------|
| **Hero Gradient** | `linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)` | 页面背景 |
| **Card Glow** | `linear-gradient(180deg, rgba(0,217,255,0.05) 0%, transparent 100%)` | 高亮卡片 |
| **CTA Gradient** | `linear-gradient(90deg, #00d9ff 0%, #10b981 100%)` | 主要按钮 |
| **Text Highlight** | `linear-gradient(90deg, #00d9ff, #8b5cf6)` | 高收益率数字 |

### 5.3 字体系统

#### 字体族

| 用途 | 字体 | 备选 |
|-----|------|-----|
| **数字/代码** | JetBrains Mono | Fira Code, monospace |
| **正文/UI** | Inter | system-ui, sans-serif |

#### 字体尺寸 (Type Scale)

| Token | Size | Line Height | 用途 |
|-------|------|-------------|------|
| `text-xs` | 12px | 16px | 辅助信息、标签 |
| `text-sm` | 14px | 20px | 次要文本 |
| `text-base` | 16px | 24px | 正文 |
| `text-lg` | 18px | 28px | 小标题 |
| `text-xl` | 20px | 28px | 卡片标题 |
| `text-2xl` | 24px | 32px | 页面标题 |
| `text-3xl` | 30px | 36px | Hero 数字 |
| `text-4xl` | 36px | 40px | Dashboard 核心指标 |

### 5.4 间距系统 (Spacing)

采用 **4px 基础单位**，遵循 Tailwind 默认 spacing scale：

| Token | Value | 使用场景 |
|-------|-------|---------|
| `space-1` | 4px | 紧凑元素内边距 |
| `space-2` | 8px | 图标与文字间距 |
| `space-3` | 12px | 列表项间距 |
| `space-4` | 16px | 卡片内边距 |
| `space-6` | 24px | Section 间距 |
| `space-8` | 32px | 区块间距 |
| `space-12` | 48px | 页面 Section 间距 |

### 5.5 阴影与层级 (Elevation)

| 层级 | 阴影 | 用途 |
|-----|------|------|
| **Level 0** | none | 页面背景 |
| **Level 1** | `0 1px 3px rgba(0,0,0,0.3)` | 卡片 |
| **Level 2** | `0 4px 6px rgba(0,0,0,0.4)` | 悬浮卡片 |
| **Level 3** | `0 10px 15px rgba(0,0,0,0.5)` | 模态框 |
| **Glow** | `0 0 20px rgba(0,217,255,0.3)` | 高亮效果 |

### 5.6 圆角系统 (Border Radius)

| Token | Value | 用途 |
|-------|-------|------|
| `rounded-sm` | 4px | 小按钮、徽章 |
| `rounded` | 6px | 输入框 |
| `rounded-lg` | 8px | 下拉菜单 |
| `rounded-xl` | 12px | 卡片 |
| `rounded-2xl` | 16px | 模态框 |
| `rounded-full` | 9999px | 头像、圆形按钮 |

### 5.7 图标系统

**图标库**: Lucide Icons (React)

**尺寸规范**:
| 场景 | 尺寸 | Class |
|-----|------|-------|
| 内联文字 | 16px | `w-4 h-4` |
| 按钮内 | 18px | `w-[18px] h-[18px]` |
| 独立展示 | 24px | `w-6 h-6` |
| Hero 图标 | 32px | `w-8 h-8` |

**关键图标映射**:
| 概念 | 图标 |
|-----|------|
| 机会 | `Sparkles` |
| 收益 | `TrendingUp` |
| 置信度 | `Shield` / `ShieldCheck` |
| 时间 | `Clock` |
| 交易 | `ArrowRightLeft` |
| 设置 | `Settings` |
| 刷新 | `RefreshCw` |
| AI | `Bot` / `Brain` |

### 5.8 Tailwind 配置

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#1a1a2e',
          midnight: '#16213e',
          cyan: '#00d9ff',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(0,217,255,0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(0,217,255,0.6)' },
        }
      }
    }
  }
}
```

---

## 6. 响应式设计与可访问性

### 6.1 响应式策略

PolyBrain 采用 **Desktop-First** 响应式策略：
- **主要用户场景**: 交易员在桌面端执行操作
- **数据密度需求**: 机会列表需要足够空间展示关键指标

### 6.2 断点系统 (Breakpoints)

| 断点 | 宽度 | 设备 | 优先级 |
|-----|------|------|--------|
| `sm` | ≥640px | 大屏手机 (横屏) | 低 |
| `md` | ≥768px | 平板竖屏 | 中 |
| `lg` | ≥1024px | 平板横屏 / 小笔记本 | 高 |
| `xl` | ≥1280px | 标准桌面 | **主要** |
| `2xl` | ≥1536px | 大屏显示器 | 增强 |

### 6.3 布局网格系统

#### 桌面端 (≥1280px)

```
┌─────────────────────────────────────────────────────────┐
│  Nav Bar (fixed, h-16)                                  │
├────────────┬────────────────────────────────────────────┤
│            │                                            │
│  Sidebar   │            Main Content                    │
│  (w-64)    │           (flex-1, max-w-7xl)              │
│            │                                            │
└────────────┴────────────────────────────────────────────┘
```

#### 平板端 (768px - 1279px)

```
┌─────────────────────────────────────────┐
│  Nav Bar (fixed, h-14)                  │
├─────────────────────────────────────────┤
│         Main Content (full width)       │
├─────────────────────────────────────────┤
│  Bottom Tab Bar (fixed, h-16)           │
└─────────────────────────────────────────┘
```

**侧边栏行为**: 收起为抽屉式 (Drawer)

#### 移动端 (<768px)

```
┌──────────────────────────┐
│  Nav Bar (h-14)          │
├──────────────────────────┤
│    Main Content (px-4)   │
├──────────────────────────┤
│  Bottom Tab Bar (h-16)   │
└──────────────────────────┘
```

### 6.4 触摸优化

#### 触摸目标尺寸

| 元素 | 最小尺寸 | 推荐尺寸 |
|-----|---------|---------|
| 按钮 | 44×44px | 48×48px |
| 链接 | 44×24px | - |
| 图标按钮 | 44×44px | 48×48px |
| 表格行 (可点击) | 48px 高 | 56px 高 |

#### 手势支持

| 手势 | 操作 |
|-----|------|
| **下拉刷新** | 刷新机会列表 |
| **左滑卡片** | 快速操作菜单 |
| **长按** | 复制交易链接 |

### 6.5 可访问性 (WCAG 2.1 AA)

#### 合规清单

| 准则 | 要求 | 实现方式 |
|-----|------|---------|
| **1.1.1** | 非文本内容替代 | 所有图标添加 `aria-label` |
| **1.3.1** | 信息与关系 | 语义化 HTML + ARIA landmarks |
| **1.4.3** | 对比度 (最小) | 文本对比度 ≥ 4.5:1 |
| **1.4.11** | 非文本对比度 | UI 组件对比度 ≥ 3:1 |
| **2.1.1** | 键盘可访问 | 所有功能可通过键盘操作 |
| **2.4.3** | 焦点顺序 | 逻辑 Tab 顺序 |
| **2.4.7** | 焦点可见 | 清晰的 focus ring |

#### 颜色对比度验证

| 组合 | 前景 | 背景 | 对比度 | 合规 |
|-----|------|------|--------|------|
| 正文/主背景 | `#f8fafc` | `#1a1a2e` | **15.8:1** | ✅ AAA |
| 次要文字/主背景 | `#94a3b8` | `#1a1a2e` | **6.7:1** | ✅ AA |
| 青绿强调/深色卡片 | `#00d9ff` | `#16213e` | **8.2:1** | ✅ AAA |
| 红色警告/深色卡片 | `#ff6b6b` | `#16213e` | **5.4:1** | ✅ AA |

#### 键盘导航

**全局快捷键**:
| 快捷键 | 操作 |
|-------|------|
| `Tab` / `Shift+Tab` | 焦点前进/后退 |
| `Enter` / `Space` | 激活当前焦点元素 |
| `Escape` | 关闭模态框/下拉菜单 |
| `?` | 显示快捷键帮助 |

**Dashboard 专用快捷键**:
| 快捷键 | 操作 |
|-------|------|
| `r` | 刷新机会列表 |
| `j` / `k` | 下一个/上一个机会 |
| `o` | 打开当前机会详情 |
| `t` | 打开交易链接 |

#### Focus 样式

```css
:focus-visible {
  outline: 2px solid var(--color-border-focus);
  outline-offset: 2px;
}

button:focus-visible {
  box-shadow: 0 0 0 3px rgba(0, 217, 255, 0.4);
}

:focus:not(:focus-visible) {
  outline: none;
}
```

#### 减少动态效果

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 7. 性能与动画

### 7.1 性能目标 (Core Web Vitals)

| 指标 | 定义 | 目标 |
|-----|------|------|
| **LCP** | 最大内容绘制 | < 2.5s |
| **FID** | 首次输入延迟 | < 100ms |
| **CLS** | 累计布局偏移 | < 0.1 |
| **INP** | 交互到下一帧 | < 200ms |
| **TTFB** | 首字节时间 | < 800ms |

### 7.2 加载策略

#### 资源加载优先级

| 资源类型 | 优先级 | 策略 |
|---------|--------|------|
| 关键 CSS | Highest | 内联 `<head>` |
| 首屏 JS | High | preload |
| 字体文件 | High | preload + font-display: swap |
| 路由 JS | Medium | prefetch (Next.js Link) |
| 图片 | Low | lazy loading + WebP |
| 分析脚本 | Lowest | defer + 空闲时加载 |

#### 代码分割策略

```tsx
// 路由级分割 (Next.js 自动处理)
// 组件级分割
const AIReasoningPanel = dynamic(
  () => import('@/components/AIReasoningPanel'),
  { loading: () => <Skeleton className="h-64" />, ssr: false }
);
```

### 7.3 骨架屏设计

```css
.skeleton {
  background: linear-gradient(
    90deg,
    rgba(255,255,255,0.03) 25%,
    rgba(255,255,255,0.08) 50%,
    rgba(255,255,255,0.03) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
```

### 7.4 动画系统

#### 动画原则

1. **有意义**: 每个动画服务于用户理解
2. **快速**: 不让用户等待动画完成
3. **自然**: 遵循物理运动规律
4. **可控**: 支持 reduced-motion 偏好

#### 动画时长规范

| 类型 | 时长 | 场景 |
|-----|------|------|
| **Instant** | 0-100ms | 按钮状态、切换开关 |
| **Quick** | 100-200ms | 下拉菜单、Tooltip |
| **Normal** | 200-300ms | 卡片展开、面板滑动 |
| **Slow** | 300-500ms | 模态框、页面过渡 |

#### 缓动函数库

```tsx
export const easing = {
  default: [0.4, 0, 0.2, 1],
  easeOut: [0, 0, 0.2, 1],
  easeIn: [0.4, 0, 1, 1],
  bounce: [0.68, -0.55, 0.265, 1.55],
  sharp: [0.4, 0, 0.6, 1],
};
```

### 7.5 微交互动画

#### 按钮交互

```tsx
const buttonVariants = {
  idle: { scale: 1 },
  hover: { scale: 1.02 },
  tap: { scale: 0.98 },
};
```

#### 卡片悬停效果

```tsx
const cardVariants = {
  idle: {
    y: 0,
    boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
  },
  hover: {
    y: -2,
    boxShadow: '0 8px 25px rgba(0,217,255,0.15)',
    borderColor: 'rgba(0,217,255,0.3)'
  }
};
```

#### 数字滚动动画

```tsx
import { useSpring, animated } from '@react-spring/web';

function AnimatedNumber({ value }: { value: number }) {
  const { number } = useSpring({
    from: { number: 0 },
    number: value,
    config: { duration: 800 }
  });

  return (
    <animated.span className="font-mono">
      {number.to(n => n.toFixed(1))}
    </animated.span>
  );
}
```

#### 列表项动画

```tsx
const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.2 } }
};
```

### 7.6 性能预算

| 资源类型 | 预算 |
|---------|------|
| **HTML** | < 50KB |
| **CSS** | < 50KB |
| **JS (首屏)** | < 150KB |
| **JS (总计)** | < 400KB |
| **字体** | < 100KB |
| **图片 (首屏)** | < 200KB |

---

## 8. 附录

### 8.1 参考文档

- [PolyBrain PRD](./prd.md)
- [PolyBrain Architecture](./architecture.md)
- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Framer Motion Documentation](https://www.framer.com/motion/)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

### 8.2 术语表

| 术语 | 定义 |
|------|------|
| **Opportunity** | 系统检测到的高息套利机会 |
| **Confidence Score** | AI 对预测结果的置信度 (0-100) |
| **Expected Yield** | 预期年化收益率 |
| **Resolution Criteria** | Polymarket 市场结算规则 |

### 8.3 版本历史

| 日期 | 版本 | 描述 | 作者 |
|------|------|------|------|
| 2026-01-03 | 1.0 | 初始前端设计规范 | Sally (UX Expert) |

---

*文档结束*
