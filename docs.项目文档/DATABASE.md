# 数据库设计文档

## ER 关系概览

```
users ──< reading_records >── news
                │
                ├── news_tags >──< tags
                │
news ──(关联)── policies
                │
                └── policy_tags >──< tags

users ──< answers >── questions ── news
users ──< debates ─< debate_messages
```

## 完整建表 SQL (SQLite)

```sql
-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 标签表（预定义）
CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL DEFAULT '未分类',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 新闻表
CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    summary TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT '',
    source_url TEXT NOT NULL DEFAULT '',
    author TEXT NOT NULL DEFAULT '',
    published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    cover_image TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 新闻-标签关联表
CREATE TABLE IF NOT EXISTS news_tags (
    news_id INTEGER NOT NULL REFERENCES news(id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (news_id, tag_id)
);

-- 政策表
CREATE TABLE IF NOT EXISTS policies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    document_number TEXT NOT NULL DEFAULT '',
    issuing_authority TEXT NOT NULL DEFAULT '',
    published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    category TEXT NOT NULL DEFAULT '其他',
    source_url TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 政策-标签关联表
CREATE TABLE IF NOT EXISTS policy_tags (
    policy_id INTEGER NOT NULL REFERENCES policies(id) ON DELETE CASCADE,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (policy_id, tag_id)
);

-- 阅读记录表
CREATE TABLE IF NOT EXISTS reading_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    news_id INTEGER NOT NULL REFERENCES news(id),
    read_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    duration_seconds INTEGER NOT NULL DEFAULT 0
);

-- 思考题表
CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    news_id INTEGER NOT NULL REFERENCES news(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    hint TEXT NOT NULL DEFAULT '',
    expected_direction TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 回答表
CREATE TABLE IF NOT EXISTS answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    answer_text TEXT NOT NULL,
    ai_feedback TEXT NOT NULL DEFAULT '',
    ai_score REAL NOT NULL DEFAULT 0,
    answered_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 辩论会话表
CREATE TABLE IF NOT EXISTS debates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    topic TEXT NOT NULL,
    stance TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'ended')),
    ai_score_logic REAL NOT NULL DEFAULT 0,
    ai_score_evidence REAL NOT NULL DEFAULT 0,
    ai_score_creativity REAL NOT NULL DEFAULT 0,
    ai_summary TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ended_at DATETIME
);

-- 辩论消息表
CREATE TABLE IF NOT EXISTS debate_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    debate_id INTEGER NOT NULL REFERENCES debates(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 索引

```sql
CREATE INDEX idx_news_published ON news(published_at DESC);
CREATE INDEX idx_news_tags_news_id ON news_tags(news_id);
CREATE INDEX idx_news_tags_tag_id ON news_tags(tag_id);
CREATE INDEX idx_policy_tags_policy_id ON policy_tags(policy_id);
CREATE INDEX idx_policy_tags_tag_id ON policy_tags(tag_id);
CREATE INDEX idx_reading_user_news ON reading_records(user_id, news_id);
CREATE INDEX idx_questions_news_id ON questions(news_id);
CREATE INDEX idx_answers_user_question ON answers(user_id, question_id);
CREATE INDEX idx_debates_user ON debates(user_id);
CREATE INDEX idx_debate_messages_debate ON debate_messages(debate_id, created_at);
```

## 测试数据

### 初始化标签

```sql
INSERT OR IGNORE INTO tags (name, category) VALUES
('人工智能', '前沿技术'),
('芯片半导体', '前沿技术'),
('新能源', '绿色科技'),
('航天航空', '前沿技术'),
('量子计算', '前沿技术'),
('生物技术', '生命科学'),
('5G/6G通信', '基础设施'),
('机器人', '智能制造'),
('材料科学', '基础研究'),
('数字经济', '产业应用');
```

### 示例新闻

```sql
INSERT INTO news (title, summary, content, source, author, published_at, cover_image) VALUES
('DeepSeek发布新一代推理模型R2，挑战OpenAI o3',
 '国产AI大模型DeepSeek正式发布其最新推理模型R2，在多项基准测试中接近或超越OpenAI的o3模型，引发行业广泛关注。',
 '# DeepSeek R2 发布\n\n2026年4月10日，深度求索（DeepSeek）正式发布了其新一代推理模型R2...',
 '36氪', '张三', '2026-04-12 09:00:00', ''),
('国家发改委发布"算力基础设施建设指导意见"',
 '国家发展改革委等部门联合印发《关于加快算力基础设施高质量发展的指导意见》，提出到2028年建成全球领先的算力供给体系。',
 '# 算力基建指导意见\n\n近日，国家发展改革委、工业和信息化部、中央网信办等部门联合印发...',
 '中国政府网', '政策发布', '2026-04-11 14:30:00', '');

INSERT INTO news_tags (news_id, tag_id) VALUES (1, 1), (2, 7);
```

### 示例政策

```sql
INSERT INTO policies (title, content, document_number, issuing_authority, published_at, category, source_url) VALUES
('关于加快算力基础设施高质量发展的指导意见',
 '为深入贯彻落实党的二十大关于"加快建设数字中国"的战略部署，全面提升我国算力基础设施水平...',
 '发改高技〔2026〕XXX号',
 '国家发展改革委、工业和信息化部、中央网信办',
 '2026-04-11 00:00:00',
 '指导意见',
 'https://www.gov.cn/zhengce/zhengceku/');

INSERT INTO policy_tags (policy_id, tag_id) VALUES (1, 1), (1, 7);
```
