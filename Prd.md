# AiSleepy - AI睡眠故事生成器 PRD文档

> 版本: 1.0.0 | 创建日期: 2026-02-14 | 状态: 已锁定

---

## 一、产品概述

### 1.1 产品定位
AiSleepy 是一款基于AI的睡眠故事生成器，帮助失眠和压力人群通过个性化的睡前故事放松身心，改善睡眠质量。

### 1.2 核心价值主张
- **个性化故事**：根据用户当前心情/情绪生成定制化睡前故事
- **沉浸式体验**：结合Lofi背景音乐，营造放松氛围
- **低门槛使用**：简单输入即可获得专属故事
- **高性价比**：$2.99/月无限畅享

### 1.3 目标用户
| 用户群体 | 特征描述 | 核心需求 |
|---------|---------|---------|
| 失眠人群 | 入睡困难，辗转反侧 | 需要放松内容引导入睡 |
| 压力人群 | 工作生活压力大 | 需要情绪释放和心灵抚慰 |
| 冥想爱好者 | 追求身心平衡 | 需要优质引导内容 |
| 儿童家长 | 孩子需要睡前故事 | 需要安全有趣的儿童故事 |

---

## 二、产品路线图

### 2.1 MVP阶段（v1.0）- 核心功能

```
┌─────────────────────────────────────────────────────────────┐
│                    MVP (v1.0) - 4周                         │
├─────────────────────────────────────────────────────────────┤
│  Week 1        │  Week 2        │  Week 3       │  Week 4   │
│  基础架构      │  核心功能      │  支付系统     │  上线准备 │
├─────────────────────────────────────────────────────────────┤
│ • 项目初始化   │ • 故事生成API  │ • 订阅系统    │ • App Store│
│ • UI框架搭建   │ • TTS集成      │ • 收据验证    │   提交    │
│ • 用户认证     │ • Lofi音乐     │ • 用户权益    │ • 测试修复│
│ • 情绪输入界面 │ • 播放器组件   │ • 试用机制    │ • 性能优化│
└─────────────────────────────────────────────────────────────┘
```

**MVP功能清单：**
- [x] 情绪/心情输入界面
- [x] AI故事生成（Grok API）
- [x] 文字转语音（TTS）
- [x] Lofi背景音乐播放
- [x] 用户注册/登录
- [x] 订阅支付（$2.99/月）
- [x] 故事历史记录

### 2.2 增长阶段（v1.1-v1.3）

| 版本 | 功能模块 | 预期目标 |
|------|---------|---------|
| v1.1 | 故事收藏、分享功能 | 提升用户粘性 |
| v1.2 | 多语言支持、声音选择 | 扩大用户群 |
| v1.3 | 睡眠数据统计、个性化推荐 | 增加订阅价值 |

### 2.3 成熟阶段（v2.0+）

- 儿童故事专区
- 专业主播声音
- 社区功能（用户故事分享）
- 硬件设备集成（智能音箱）
- B端企业版（员工福利）

---

## 三、MVP原型图设计说明

### 3.1 信息架构

```
┌─────────────────────────────────────────┐
│              AiSleepy App               │
├─────────────────────────────────────────┤
│                                         │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐ │
│  │  首页   │  │  发现   │  │  我的   │ │
│  └────┬────┘  └────┬────┘  └────┬────┘ │
│       │            │            │       │
│  ┌────▼────┐  ┌────▼────┐  ┌────▼────┐ │
│  │情绪输入 │  │故事库   │  │订阅管理 │ │
│  │故事生成 │  │分类浏览 │  │播放历史 │ │
│  │播放器   │  │收藏列表 │  │设置     │ │
│  └─────────┘  └─────────┘  └─────────┘ │
│                                         │
└─────────────────────────────────────────┘
```

### 3.2 核心页面流程

#### 3.2.1 主流程 - 生成并播放故事

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  启动App  │───▶│ 输入心情  │───▶│ 生成故事  │───▶│ 播放故事  │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
                     │                               │
                     ▼                               ▼
               ┌──────────┐                   ┌──────────┐
               │ 选择偏好  │                   │ 背景音乐  │
               │ • 故事类型│                   │ • Lofi   │
               │ • 故事时长│                   │ • 自然音 │
               │ • 声音类型│                   │ • 无     │
               └──────────┘                   └──────────┘
```

### 3.3 UI设计规范

#### 配色方案
```
主色调: #6B5B95 (薰衣草紫 - 放松、安宁)
辅助色: #88B04B (薄荷绿 - 自然、舒适)
背景色: #1A1A2E (深蓝黑 - 夜间模式)
强调色: #F7DC6F (暖黄 - 温馨、温暖)
文字色: #EAECEE (浅灰白 - 柔和)
```

#### 设计原则
1. **极简主义**：减少视觉干扰，专注核心功能
2. **暗色优先**：保护夜间使用时的眼睛
3. **流畅动效**：温和的过渡动画，增强放松感
4. **大按钮触控**：方便睡前半梦半醒状态操作

---

## 四、架构设计蓝图

### 4.1 系统架构概览

```mermaid
flowchart TB
    subgraph Client["客户端层"]
        iOS[iOS App]
        Android[Android App]
        Web[Web App]
    end

    subgraph Gateway["API网关层"]
        Gateway[Next.js API Routes]
        Auth[认证中间件]
        Rate[限流中间件]
    end

    subgraph Services["业务服务层"]
        StoryService[故事生成服务]
        TTSService[TTS服务]
        MusicService[音乐服务]
        UserService[用户服务]
        PaymentService[支付服务]
    end

    subgraph External["外部服务"]
        Grok[Grok AI API]
        TTS[ElevenLabs/TTS]
        Stripe[Stripe支付]
        Apple[Apple IAP]
    end

    subgraph Data["数据层"]
        PostgreSQL[(PostgreSQL)]
        Redis[(Redis缓存)]
        S3[S3存储]
    end

    Client --> Gateway
    Gateway --> Auth
    Auth --> Rate
    Rate --> Services

    StoryService --> Grok
    TTSService --> TTS
    PaymentService --> Stripe
    PaymentService --> Apple

    Services --> Data
```

### 4.2 核心业务流程 - 故事生成与播放

```mermaid
sequenceDiagram
    participant U as 用户
    participant App as 客户端
    participant API as API网关
    participant Story as 故事服务
    participant Grok as Grok AI
    participant TTS as TTS服务
    participant Audio as 音频存储

    U->>App: 输入心情/情绪
    App->>API: POST /api/stories/generate
    API->>Story: 创建故事请求

    Story->>Grok: 发送Prompt生成故事
    Grok-->>Story: 返回故事文本

    Story->>TTS: 文字转语音请求
    TTS-->>Story: 返回音频URL

    Story->>Audio: 存储音频文件
    Story-->>API: 返回故事+音频信息

    API-->>App: 返回完整故事数据
    App->>U: 展示故事并播放

    Note over U,Audio: 背景Lofi音乐并行加载
```

### 4.3 用户订阅流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant App as 客户端
    participant API as API网关
    participant Pay as 支付服务
    participant Apple as Apple/Stripe
    participant DB as 数据库

    U->>App: 点击订阅按钮
    App->>API: POST /api/subscription/create
    API->>Pay: 创建订阅请求

    alt iOS设备
        Pay->>Apple: 发起IAP
        Apple->>U: 显示支付界面
        U->>Apple: 确认支付
        Apple-->>Pay: 返回收据
        Pay->>Apple: 验证收据
    else Web/Android
        Pay->>Apple: 创建Stripe会话
        Apple-->>Pay: 返回支付链接
    end

    Apple-->>Pay: 支付成功回调
    Pay->>DB: 更新用户订阅状态
    Pay-->>API: 返回订阅确认
    API-->>App: 订阅成功
    App->>U: 解锁无限访问
```

### 4.4 数据库设计

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email
        string password_hash
        string display_name
        timestamp created_at
        timestamp updated_at
    }

    SUBSCRIPTIONS {
        uuid id PK
        uuid user_id FK
        string plan_type
        string status
        timestamp start_date
        timestamp end_date
        string transaction_id
    }

    STORIES {
        uuid id PK
        uuid user_id FK
        string mood
        text content
        string audio_url
        integer duration_seconds
        timestamp created_at
    }

    MOODS {
        uuid id PK
        string name
        string emoji
        string description
    }

    MUSIC_TRACKS {
        uuid id PK
        string title
        string artist
        string audio_url
        string category
    }

    USER_PREFERENCES {
        uuid id PK
        uuid user_id FK
        string preferred_voice
        integer preferred_duration
        string[] preferred_genres
    }

    USERS ||--o{ SUBSCRIPTIONS : has
    USERS ||--o{ STORIES : creates
    USERS ||--o| USER_PREFERENCES : has
    STORIES }o--|| MOODS : references
```

---

## 五、组件交互说明

### 5.1 文件/模块结构

```
aisleepy/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # 认证相关页面
│   │   ├── login/
│   │   └── register/
│   ├── (main)/                   # 主应用页面
│   │   ├── home/                 # 首页 - 情绪输入
│   │   ├── discover/             # 发现 - 故事库
│   │   ├── player/               # 播放器页面
│   │   └── profile/              # 个人中心
│   ├── api/                      # API路由
│   │   ├── stories/              # 故事相关API
│   │   ├── auth/                 # 认证API
│   │   ├── subscription/         # 订阅API
│   │   └── music/                # 音乐API
│   └── layout.tsx
│
├── components/                   # 组件库
│   ├── ui/                       # 基础UI组件
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   └── Card.tsx
│   ├── mood/                     # 情绪输入组件
│   │   ├── MoodSelector.tsx      # 心情选择器
│   │   ├── MoodInput.tsx         # 文字输入
│   │   └── MoodHistory.tsx       # 历史记录
│   ├── player/                   # 播放器组件
│   │   ├── AudioPlayer.tsx       # 音频播放器
│   │   ├── StoryDisplay.tsx      # 故事展示
│   │   ├── MusicMixer.tsx        # 音乐混合器
│   │   └── SleepTimer.tsx        # 睡眠定时器
│   ├── story/                    # 故事相关组件
│   │   ├── StoryCard.tsx
│   │   ├── StoryGenerator.tsx
│   │   └── StoryList.tsx
│   └── subscription/             # 订阅组件
│       ├── Paywall.tsx
│       └── PricingCard.tsx
│
├── lib/                          # 核心库
│   ├── ai/                       # AI相关
│   │   ├── grok.ts              # Grok API封装
│   │   └── prompts.ts           # 提示词模板
│   ├── tts/                      # TTS相关
│   │   └── elevenlabs.ts        # ElevenLabs封装
│   ├── auth/                     # 认证相关
│   │   └── nextauth.ts          # NextAuth配置
│   └── payment/                  # 支付相关
│       ├── stripe.ts
│       └── apple-iap.ts
│
├── hooks/                        # 自定义Hooks
│   ├── useAudio.ts              # 音频播放
│   ├── useStory.ts              # 故事生成
│   └── useSubscription.ts       # 订阅状态
│
├── prisma/                       # 数据库
│   └── schema.prisma
│
└── public/
    ├── music/                    # Lofi音乐资源
    └── sounds/                   # 环境音效
```

### 5.2 新增模块与现有模块调用关系

```mermaid
flowchart LR
    subgraph 新增模块
        A[MoodSelector]
        B[StoryGenerator]
        C[AudioPlayer]
        D[MusicMixer]
        E[Paywall]
    end

    subgraph 现有模块
        F[Auth系统]
        G[用户数据库]
        H[API网关]
    end

    subgraph 外部依赖
        I[Grok API]
        J[TTS API]
        K[支付SDK]
    end

    A --> B
    B --> H
    H --> I
    H --> J
    B --> C
    D --> C
    E --> K
    F --> G
    E --> F
    A --> F
```

### 5.3 状态管理架构

```
┌─────────────────────────────────────────────────────────────┐
│                    Zustand Store 架构                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │ useAuthStore│  │useStoryStore│  │useAudioStore│        │
│  ├─────────────┤  ├─────────────┤  ├─────────────┤        │
│  │ user        │  │ currentStory│  │ isPlaying   │        │
│  │ isAuth      │  │ history     │  │ currentTime │        │
│  │ subscription│  │ isGenerating│  │ volume      │        │
│  └─────────────┘  └─────────────┘  │ bgMusic     │        │
│                                     └─────────────┘        │
│                                                             │
│  ┌─────────────┐                                           │
│  │ useUIStore  │                                           │
│  ├─────────────┤                                           │
│  │ theme       │                                           │
│  │ modal       │                                           │
│  │ loading     │                                           │
│  └─────────────┘                                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 六、技术选型与风险

### 6.1 技术栈清单

| 层级 | 技术选型 | 选型理由 |
|------|---------|---------|
| **前端框架** | Next.js 14 (App Router) | 全栈SSR、API Routes、SEO友好 |
| **UI组件** | shadcn/ui + TailwindCSS | 高度可定制、暗色模式原生支持 |
| **状态管理** | Zustand | 轻量、TypeScript友好 |
| **音频播放** | Howler.js | 跨平台兼容、音频精灵支持 |
| **后端API** | Next.js API Routes | 统一技术栈、简化部署 |
| **数据库** | PostgreSQL + Prisma | 类型安全、迁移管理方便 |
| **缓存** | Redis | 会话管理、限流、故事缓存 |
| **对象存储** | Cloudflare R2 | 成本低、全球CDN |
| **AI服务** | Grok API (xAI) | 成本低、速度快 |
| **TTS服务** | ElevenLabs | 高质量语音、多声音选择 |
| **支付** | Stripe + Apple IAP | 全平台覆盖 |
| **认证** | NextAuth.js | OAuth + 邮箱密码 |
| **部署** | Vercel | Next.js原生支持、自动扩缩 |

### 6.2 技术风险与应对策略

| 风险项 | 风险等级 | 描述 | 应对策略 |
|-------|---------|------|---------|
| **Grok API稳定性** | 中 | Grok为较新服务，可能存在不稳定 | 实现降级机制，备用OpenAI API |
| **TTS成本控制** | 高 | ElevenLabs按字符收费，成本可能超标 | 实现故事缓存，相同情绪复用 |
| **App Store审核** | 中 | AI生成内容可能涉及审核风险 | 增加内容过滤，明确AI生成声明 |
| **音频加载延迟** | 中 | 首次生成TTS需要时间 | 流式返回+预加载+骨架屏 |
| **支付合规** | 高 | 跨境支付需要合规 | 使用Stripe处理税务，明确退款政策 |
| **并发压力** | 低 | MVP阶段用户量可控 | 使用Redis限流，Vercel自动扩缩 |

### 6.3 成本估算（月活1万用户）

| 项目 | 单价 | 预估用量 | 月成本 |
|------|------|---------|-------|
| Vercel Pro | $20/月 | 1 | $20 |
| PostgreSQL (Neon) | $19/月 | 1 | $19 |
| Redis (Upstash) | $10/月 | 1 | $10 |
| Grok API | $0.002/1K tokens | 5M tokens | $10 |
| ElevenLabs | $5/月 + 超量 | 50K chars | $15 |
| Cloudflare R2 | $0.015/GB | 10GB | $0.15 |
| **总计** | | | **~$75/月** |

### 6.4 安全措施

1. **API安全**
   - JWT Token认证
   - Rate Limiting（100 req/min/user）
   - CORS白名单

2. **数据安全**
   - 密码bcrypt加密
   - 敏感数据环境变量存储
   - SQL注入防护（Prisma参数化查询）

3. **内容安全**
   - AI内容后处理过滤
   - 用户举报机制

---

## 七、MVP功能详细规格

### 7.1 故事生成规格

**Prompt模板结构：**
```
你是一位专业的睡前故事创作者。根据用户的心情，创作一个{duration}分钟的睡前故事。

用户心情：{mood}
故事风格：{style}
目标受众：{audience}

要求：
1. 故事长度控制在{word_count}字左右
2. 语调温和、节奏舒缓
3. 避免刺激性情节
4. 结尾引导放松入睡
5. 使用第二人称"你"来增强代入感
```

**情绪映射表：**
| 情绪输入 | 故事主题 | 背景音乐 |
|---------|---------|---------|
| 焦虑/紧张 | 森林漫步、海浪声 | 雨声Lofi |
| 孤独/寂寞 | 温馨家庭、友情 | 温暖Lofi |
| 悲伤/难过 | 治愈系、希望 | 柔和钢琴 |
| 兴奋/激动 | 星空旅行、幻想 | 空灵音乐 |
| 平静/放松 | 自然风景、冥想 | 自然白噪音 |

### 7.2 播放器功能规格

| 功能 | 描述 |
|------|------|
| 播放/暂停 | 主故事音频控制 |
| 进度条 | 可拖拽跳转 |
| 音量控制 | 独立控制故事和背景音乐音量 |
| 定时关闭 | 15/30/45/60分钟自动停止 |
| 背景音乐切换 | 5首Lofi曲目可选 |
| 故事文字同步 | 实时高亮当前播放文字 |

### 7.3 订阅功能规格

| 功能 | 免费用户 | 订阅用户 |
|------|---------|---------|
| 每日故事数 | 1个 | 无限 |
| 故事时长 | 最长3分钟 | 最长15分钟 |
| 声音选择 | 1种 | 5种 |
| 历史记录 | 保留3天 | 永久保留 |
| 背景音乐 | 2首 | 全部 |

---

## 八、验收标准

### 8.1 功能验收

- [ ] 用户可通过文字或选择输入心情
- [ ] 系统可在30秒内生成完整故事
- [ ] TTS转换可在20秒内完成
- [ ] 音频播放流畅，无明显卡顿
- [ ] 背景音乐可与故事音频独立控制
- [ ] 订阅支付流程完整可用
- [ ] 订阅权益正确生效

### 8.2 性能验收

| 指标 | 目标值 |
|------|-------|
| 首屏加载时间 | < 3秒 |
| 故事生成时间 | < 30秒 |
| TTS转换时间 | < 20秒 |
| 音频缓冲时间 | < 2秒 |
| API响应时间 | < 500ms (P95) |

### 8.3 质量验收

- [ ] 单元测试覆盖率 > 60%
- [ ] 无P0/P1级别Bug
- [ ] 通过App Store审核
- [ ] 隐私政策完善
- [ ] 无障碍功能基本可用

---

## 九、附录

### 9.1 竞品分析

| 产品 | 优势 | 劣势 |
|------|------|------|
| Calm | 内容丰富、品牌强 | 价格高($14.99/月) |
| Headspace | 冥想专业、UI精美 | 故事内容少 |
| Sleep Cycle | 睡眠监测技术强 | 故事非核心功能 |
| **AiSleepy** | **AI个性化、低价** | **品牌待建立** |

### 9.2 关键指标(KPI)

| 指标 | MVP目标 | 3个月目标 |
|------|---------|----------|
| DAU | 500 | 5,000 |
| 付费转化率 | 5% | 10% |
| 次日留存 | 30% | 45% |
| 平均使用时长 | 15分钟 | 20分钟 |
| App Store评分 | 4.0 | 4.5 |

---

**文档状态：已锁定**
**下一步行动：进入技术实现阶段**

---

*本文档由 AiSleepy 团队创建，最后更新于 2026-02-14*
