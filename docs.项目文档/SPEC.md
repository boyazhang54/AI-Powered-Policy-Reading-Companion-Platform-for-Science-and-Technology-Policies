# 科技政策伴读系统 - 项目规格文档

> 最后更新: 2026-04-13
> 项目代号: policy-reader
> 目标用户: 高中生/大学生（关注科技前沿、需要了解国家科技政策的学生）

---

## 一、项目概述

### 核心价值主张
解决学生"看不懂政策"和"新闻与政策割裂"的问题。当学生阅读科技新闻时，自动关联相关国家政策，用 AI 将政策翻译成大白话，并通过提问和辩论引导学生主动思考。

### 与 ChatGPT/Claude 的差异化
- **领域聚焦**：只做"科技新闻 + 国家政策"这个垂直场景
- **结构化关联**：不是泛泛而谈，而是精确匹配到具体政策条款
- **教育导向**：苏格拉底式提问 + 辩论 + 素养画像，培养思辨力而非给答案
- **引用溯源**：每段 AI 解读都有角标可跳转原文

---

## 二、功能模块

### 模块 A：数据层（后台）

| 功能 | 说明 | 技术 |
|------|------|------|
| 新闻采集 | RSS 订阅 + 允许爬取的信源，每日抓取 10-20 条 | Python + feedparser / requests |
| 政策入库 | 手动录入或半自动采集政府公开信息 | 初期手动为主 |
| 数据清洗 | 去噪、格式统一、去重 | Python 脚本 |
| 标签体系 | 统一领域标签：AI、芯片、新能源、航天、量子计算、生物技术、5G/6G、机器人、材料科学 | 预定义 + AI 辅助打标签 |

**爬虫策略**：
- 只爬允许爬取的网站
- 小批量抓取（每次 10-20 条用于测试）
- RSS 优先，fallback 到页面抓取

### 模块 B：智能伴读（核心）

| 功能 | 说明 | 实现方式 |
|------|------|----------|
| 新闻展示 | 干净的阅读界面，类似 Medium 排版 | Next.js 前端 |
| 关联政策卡片 | 根据新闻标签匹配相关政策，侧边栏展示 | 标签匹配查询（不用向量检索） |
| AI 大白话解读 | 把政策翻译成学生能懂的话 | GLM API（RAG：政策原文作为 context） |
| AI 划重点 | 提取政策关键条款 | GLM API |
| 引用溯源 | 解读文字带角标，点击跳转到原始政策段落 | 前端交互 |

**关联策略说明**：
- MVP 阶段用**标签匹配 + 关键词搜索**，不用 RAG 做检索
- RAG 仅用于"根据政策内容生成解读"这一步
- 理由：政策有良好的元数据（标题、发文机关、主题分类），结构化查询足够；且可解释性强

### 模块 C：AI 互动

| 功能 | 说明 | 备注 |
|------|------|------|
| 苏格拉底提问 | 读完文章后出 1-3 道开放性思考题 | GLM API + prompt 工程，引导式不直接给答案 |
| 学生回答 + AI 点评 | 开放式回答，AI 给反馈 | 单轮即可 |
| **辩论擂台** | 用户提出观点，AI 扮演反方辩手（科学家或政策制定者角色） | 多轮对话，GLM conversation 模式 |
| 辩论记录 + 评分 | 保存辩论过程，AI 打分 | 评分维度：逻辑性(40%)、论据充分度(35%)、创新性(25%) |

### 模块 D：素养画像（简化版 - 四维雷达图）

| 维度 | 含义 | 数据来源 | 计算方式 |
|------|------|----------|----------|
| 知识广度 | 读过多少个不同领域的新闻 | 阅读记录的标签分布熵值 | 标签种类数 / 总标签种类 |
| 思考深度 | 回答问题的质量如何 | AI 对回答的评分均值 | 平均得分 / 满分 |
| 思辨力 | 辩论中的表现 | 辩论评分历史 | 近期辩论平均分 |
| 活跃度 | 使用频率和互动情况 | 登录频率、答题数、辩论次数 | 综合活跃指数 |

---

## 三、技术栈

```
前端: Next.js (App Router) + TypeScript + Tailwind CSS
后端: Python FastAPI + Pydantic
数据库: SQLite (初期) → 后期迁移 PostgreSQL
AI:   GLM-5V-Turbo API (通过智谱AI)
爬虫: Python feedparser + requests + BeautifulSoup
部署: 初期本地开发，后期考虑 Docker
```

### 技术选型理由
- FastAPI: Python 生态对爬虫/NLP/AI 集成最友好，性能好、文档自动生成
- Next.js: React 生态成熟、SSR 对 SEO 友善、响应式开箱即用
- SQLite: 零配置、单文件、MVP 够用，后续一行代码迁移 PostgreSQL
- GLM API: 已配置好 Claude Code + GLM，复用同一 API Key

### 项目目录结构

```
policy-reader/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI 入口
│   │   ├── config.py            # 配置（API Key、数据库路径等）
│   │   ├── database.py          # SQLite 连接与表创建
│   │   ├── models.py            # Pydantic 模型
│   │   ├── routers/
│   │   │   ├── news.py          # 新闻 API
│   │   │   ├── policies.py      # 政策 API
│   │   │   ├── ai.py            # AI 伴读/提问/辩论 API
│   │   │   ├── user.py          # 用户/画像 API
│   │   │   └── debate.py        # 辩论 API
│   │   ├── services/
│   │   │   ├── glm_client.py    # GLM API 封装
│   │   │   ├── rag_service.py   # RAG 解读生成服务
│   │   │   ├── matching_service.py  # 新闻-政策标签匹配
│   │   │   └── profile_service.py   # 素养画像计算
│   │   └── prompts/
│   │       ├── interpretation.py    # 政策解读 prompt
│   │       ├── questioning.py       # 苏格拉底提问 prompt
│   │       ├── debate.py            # 辩论 prompt
│   │       └── scoring.py           # 评分 prompt
│   ├── crawler/
│   │   ├── rss_fetcher.py       # RSS 抓取
│   │   ├── cleaner.py           # 数据清洗
│   │   └── tagger.py            # AI 辅助打标签
│   ├── data/
│   │   └── policy_reader.db     # SQLite 数据库文件
│   ├── requirements.txt
│   └── run.py                   # 启动脚本
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx         # 首页/新闻列表
│   │   │   ├── news/
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx # 新闻详情+伴读页
│   │   │   ├── profile/
│   │   │   │   └── page.tsx     # 素养画像页
│   │   │   └── debate/
│   │   │       └── page.tsx     # 辩论页
│   │   ├── components/
│   │   │   ├── NewsCard.tsx      # 新闻卡片
│   │   │   ├── PolicyCard.tsx    # 关联政策卡片
│   │   │   ├── AIReader.tsx      # AI 伴读侧边栏
│   │   │   ├── QuestionPanel.tsx # 思考题面板
│   │   │   ├── DebateArena.tsx   # 辩论擂台组件
│   │   │   ├── RadarChart.tsx    # 四维雷达图
│   │   │   └── ReadingView.tsx   # 沉浸式阅读器
│   │   ├── lib/
│   │   │   └── api.ts           # API 调用封装
│   │   └── styles/
│   │       └── globals.css       # Tailwind + 全局样式
│   ├── package.json
│   ├── tailwind.config.ts
│   └── next.config.js
├── docs/
│   ├── SPEC.md                  # 本文件
│   ├── DATABASE.md              # 数据库设计文档
│   └── PROMPTS.md               # Prompt 设计文档
└── README.md
```

---

## 四、数据库设计

### 表: users
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 用户ID |
| username | TEXT | 用户名 |
| created_at | DATETIME | 注册时间 |

### 表: tags (预定义标签)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 标签ID |
| name | TEXT UNIQUE | 标签名（如"人工智能"、"芯片"） |
| category | TEXT | 分类（如"前沿技术"、"基础设施"） |

### 表: news
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 新闻ID |
| title | TEXT | 标题 |
| content | TEXT | 正文（Markdown） |
| summary | TEXT | 摘要 |
| source | TEXT | 来源（36氪/虎嗅等） |
| source_url | TEXT | 原文链接 |
| author | TEXT | 作者 |
| published_at | DATETIME | 发布时间 |
| cover_image | TEXT | 封面图 URL |
| created_at | DATETIME | 入库时间 |

### 表: news_tags (新闻-标签多对多)
| 字段 | 类型 | 说明 |
|------|------|------|
| news_id | INTEGER FK | 新闻ID |
| tag_id | INTEGER FK | 标签ID |

### 表: policies
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 政策ID |
| title | TEXT | 政策标题 |
| content | TEXT | 政策全文 |
| document_number | TEXT | 发文号 |
| issuing_authority | TEXT | 发布机构 |
| published_at | DATETIME | 发布日期 |
| category | TEXT | 政策类别（规划/指导意见/通知等） |
| source_url | TEXT | 原文链接 |
| created_at | DATETIME | 入库时间 |

### 表: policy_tags (政策-标签多对多)
| 字段 | 类型 | 说明 |
|------|------|------|
| policy_id | INTEGER FK | 政策ID |
| tag_id | INTEGER FK | 标签ID |

### 表: reading_records (阅读记录)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 记录ID |
| user_id | INTEGER FK | 用户ID |
| news_id | INTEGER FK | 新闻ID |
| read_at | DATETIME | 阅读时间 |
| duration_seconds | INTEGER | 阅读时长（秒） |

### 表: questions (AI生成的思考题)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 问题ID |
| news_id | INTEGER FK | 关联新闻ID |
| question_text | TEXT | 问题内容 |
| hint | TEXT | 提示（可选） |
| created_at | DATETIME | 生成时间 |

### 表: answers (学生回答)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 回答ID |
| user_id | INTEGER FK | 用户ID |
| question_id | INTEGER FK | 问题ID |
| answer_text | TEXT | 回答内容 |
| ai_feedback | TEXT | AI 点评 |
| ai_score | REAL | AI 评分(0-100) |
| answered_at | DATETIME | 回答时间 |

### 表: debates (辩论会话)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 辩论ID |
| user_id | INTEGER FK | 用户ID |
| topic | TEXT | 辩论话题/观点 |
| stance | TEXT | 用户立场 |
| status | TEXT | 状态(active/ended) |
| ai_score_logic | REAL | 逻辑性得分 |
| ai_score_evidence | REAL | 论据充分度得分 |
| ai_score_creativity | REAL | 创新性得分 |
| ai_summary | TEXT | AI 总结点评 |
| created_at | DATETIME | 创建时间 |
| ended_at | DATETIME | 结束时间 |

### 表: debate_messages (辩论消息记录)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PK | 消息ID |
| debate_id | INTEGER FK | 辩论ID |
| role | TEXT | 角色(user/assistant) |
| content | TEXT | 消息内容 |
| created_at | DATETIME | 发送时间 |

---

## 五、核心业务流程

### 流程1: 新闻阅读 + 伴读
```
用户打开首页 → GET /api/news (最新20条新闻列表)
→ 点击某篇新闻 → GET /api/news/{id} (新闻详情)
→ 前端同时调用 → GET /api/policies?news_id={id} (关联政策，标签匹配)
→ 用户点击某条政策 → POST /api/ai/interpret (AI大白话解读，RAG模式)
→ 展示解读内容 + 角标引用
```

### 流程2: 思考题 + 回答
```
阅读完成后 → POST /api/ai/questions (AI生成1-3道思考题)
→ 学生输入答案 → POST /api/answers (提交回答)
→ 后端调 GLM API 评分+点评 → 返回结果
→ 记录存入 answers 表
```

### 流程3: 辩论擂台
```
用户发起辩论 → POST /api/debates (创建辩论会话，传入topic)
→ AI(反方)首轮回应 → GET /api/debates/{id}/next (获取AI回复)
→ 用户反驳 → POST /api/debates/{id}/messages (发送消息)
→ 循环直到用户结束 → PUT /api/debates/{id}/end (结束辩论)
→ AI 生成总结+评分 → 返回四维分数
```

### 流程4: 素养画像
```
用户查看画像 → GET /api/users/{id}/profile
→ 后端聚合 reading_records + answers + debates 数据
→ 计算四个维度得分 → 返回雷达图数据
```

---

## 六、API 设计概要

### News API
- `GET /api/news` - 新闻列表（支持分页、按标签筛选）
- `GET /api/news/{id}` - 新闻详情
- `GET /api/news/{id}/policies` - 关联政策

### Policy API
- `GET /api/policies` - 政策列表
- `GET /api/policies/{id}` - 政策详情
- `GET /api/tags` - 所有标签

### AI API
- `POST /api/ai/interpret` - 生成政策大白话解读
- `POST /api/ai/key-points` - 提取政策重点
- `POST /api/ai/questions` - 生成思考题
- `POST /api/ai/answer-feedback` - 回答点评

### Debate API
- `POST /api/debates` - 创建辩论
- `GET /api/debates/{id}` - 获取辩论详情
- `POST /api/debates/{id}/messages` - 发送消息
- `GET /api/debates/{id}/next` - 获取AI下一轮回复
- `PUT /api/debates/{id}/end` - 结束辩论并评分

### User API
- `POST /api/users` - 注册
- `GET /api/users/{id}/profile` - 素养画像数据

---

## 七、GLM API 配置

```json
{
    "env": {
        "ANTHROPIC_DEFAULT_HAIKU_MODEL": "glm-5v-turbo",
        "ANTHROPIC_DEFAULT_SONNET_MODEL": "glm-5v-turbo",
        "ANTHROPIC_DEFAULT_OPUS_MODEL": "glm-5v-turbo",
        "ANTHROPIC_BASE_URL": "https://open.bigmodel.cn/api/anthropic",
        "ANTHROPIC_AUTH_TOKEN": "已配置在 ~/.claude/settings.json"
    }
}
```

后端代码中直接使用:
- Base URL: `https://open.bigmodel.cn/api/anthropic`
- API Key: 从环境变量读取或配置文件读取
- Model: `glm-5v-turbo`

---

## 八、开发顺序与里程碑

### Phase 1: 骨架 + 数据 (当前阶段)
- [ ] 项目目录初始化
- [ ] 数据库建表 + 测试数据插入
- [ ] FastAPI 后端基础框架
- [ ] Next.js 前端基础框架

### Phase 2: 核心阅读体验
- [ ] 新闻列表页
- [ ] 新闻详情阅读页（沉浸式排版）
- [ ] 关联政策卡片（侧边栏）
- [ ] AI 大白话解读（对接 GLM）
- [ ] AI 划重点

### Phase 3: AI 互动
- [ ] 苏格拉底提问
- [ ] 回答 + AI 点评
- [ ] 辩论擂台（完整流程）

### Phase 4: 画像 + 数据管道
- [ ] 四维素养雷达图
- [ ] 学习档案（历史记录）
- [ ] RSS 爬虫
- [ ] 数据清洗管道

---

## 九、编码规范

- 后端 Python: 使用 type hints, Pydantic v2, async/await
- 前端 TypeScript: strict mode, ESLint + Prettier
- 中文注释: 代码注释使用中文
- API 错误码: 统一格式 { "code": xxx, "message": "...", "data": null }
- Git commit: conventional commits 格式 (feat/fix/docs/refactor)

---

## 十、重要决策记录

1. **不用知识图谱**: 成本高、维护难、用户价值不确定，砍掉
2. **不用向量检索做关联匹配**: 用标签匹配+关键词，RAG仅用于解读生成
3. **目标用户锁定为学生**: 高中生/大学生，不做泛人群
4. **辩论功能保留**: 这是差异化亮点，虽然实现复杂但值得做
5. **SQLite起步**: 零配置快速开发，后续迁移PostgreSQL
6. **政策敏感度维度删除**: 替换为更可量化的四维模型
