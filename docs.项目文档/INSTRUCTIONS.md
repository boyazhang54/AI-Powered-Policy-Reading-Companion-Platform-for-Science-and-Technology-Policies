# 项目开发指令 - 给未来会话的提示词

## 当你（AI）开始一个新会话时，请先做以下操作：

### 第一步：读取项目记忆
```
读取以下文件以了解项目全貌：
1. docs/SPEC.md          - 完整项目规格
2. docs/DATABASE.md      - 数据库设计
3. docs/PROMPTS.md       - AI Prompt 模板
4. 本文件 (INSTRUCTIONS.md)
```

### 第二步：确认当前状态
- 查看 backend/ 和 frontend/ 目录，了解已完成了哪些代码
- 检查 requirements.txt / package.json 了解依赖情况
- 检查 git log 了解最近的改动

### 第三步：基于用户需求工作
- 严格遵循 SPEC.md 中的技术栈和架构决策
- 遵循编码规范（type hints, Pydantic v2, TypeScript strict）
- 新增功能时同步更新 SPEC.md

---

## 关键约束

### 技术栈（不可更改）
- 后端: Python FastAPI + Pydantic v2 + SQLite
- 前端: Next.js App Router + TypeScript + Tailwind CSS
- AI: GLM-5V-Turbo API (https://open.bigmodel.cn/api/anthropic)
- 爬虫: Python feedparser + requests + BeautifulSoup

### 架构原则
1. **标签匹配做关联**，不用向量检索做新闻-政策匹配
2. **RAG 仅用于解读生成**：把政策原文作为 context 喂给 GLM
3. **SQLite 起步**，不引入 PostgreSQL 直到明确需要
4. **不做知识图谱**
5. **目标用户是学生**

### API 设计规范
- 统一错误格式: `{"code": int, "message": "str", "data": null}`
- RESTful 风格
- 所有 AI 相关接口放在 `/api/ai/` 下
- 分页统一用 `?page=1&size=20`

### Prompt 使用规范
- 所有 AI prompt 模板定义在 backend/app/prompts/ 目录
- 不要在代码中硬拼 prompt 字符串
- 参考 PROMPTS.md 中的模板

---

## 快速启动命令

### 后端
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 前端
```bash
cd frontend
npm install
npm run dev
```

### 数据库初始化
```bash
cd backend
python -c "from app.database import init_db; init_db()"
```

---

## 开发检查清单

每次完成一个功能后：
- [ ] 后端 API 能通过 Swagger 文档 (http://localhost:8000/docs) 测试
- [ ] 前端页面能正常渲染
- [ ] 数据库操作正确（增删改查）
- [ ] 如果涉及 AI 功能，确认 GLM API 调用正常
- [ ] 更新 SPEC.md 的进度标记

---

## 常见问题处理

### GLM API 连接失败
- 检查 ANTHROPIC_BASE_URL 是否为 https://open.bigmodel.cn/api/anthropic
- 检查 ANTHROPIC_AUTH_TOKEN 是否正确
- 参考配置：~/.claude/settings.json

### 跨域问题
- FastAPI 已添加 CORSMiddleware
- 前端 .env.local 中 NEXT_PUBLIC_API_URL=http://localhost:8000

### SQLite 并发写入
- WAL 模式已启用
- 生产环境考虑迁移 PostgreSQL
