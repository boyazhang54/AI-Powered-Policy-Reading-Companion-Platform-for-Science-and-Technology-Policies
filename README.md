# 科技政策伴读系统 - 部署指南

## 项目概述

智能关联科技新闻与国家政策的AI伴读系统，支持思辨互动。

技术栈：FastAPI + Next.js + SQLite + Docker + Nginx

## 目录结构

```
policy-reader/
├── backend/                # 后端源码 (Python/FastAPI)
│   ├── app/
│   │   ├── main.py         # 应用入口，启动时自动初始化数据
│   │   ├── config.py       # 配置管理
│   │   ├── database.py     # 数据库连接
│   │   ├── models.py       # 数据模型
│   │   ├── schemas.py      # Pydantic模式
│   │   ├── auth.py         # 认证模块
│   │   ├── routers/        # API路由
│   │   ├── services/       # 业务逻辑
│   │   └── prompts/        # AI提示词
│   ├── seed.py             # 初始数据种子
│   ├── requirements.txt    # Python依赖
│   └── run.py              # 本地运行入口
├── frontend/               # 前端源码 (Next.js/TypeScript)
│   ├── src/
│   │   ├── app/            # 页面路由
│   │   ├── components/     # 组件
│   │   ├── lib/            # 工具库
│   │   └── styles/         # 样式
│   ├── package.json        # Node.js依赖
│   └── next.config.js      # Next.js配置
├── deploy/                 # 部署配置
│   ├── docker-compose.yml  # Docker编排
│   ├── backend/Dockerfile  # 后端镜像
│   ├── frontend/Dockerfile # 前端镜像
│   ├── nginx/nginx.conf    # Nginx反向代理
│   └── .env                # 环境变量
├── docs/                   # 项目文档
└── assets/                 # 素材资源
    ├── sample-data/        # 示例数据
    └── screenshots/        # 截图
```

## 部署步骤

### 前置要求

- Docker & Docker Compose
- 至少2GB内存的服务器
- 开放80端口

### 1. 上传文件到服务器

将整个 `policy-reader` 文件夹上传到服务器 `/opt/` 目录：

```bash
scp -r policy-reader root@YOUR_SERVER_IP:/opt/
```

### 2. 配置环境变量

编辑 `/opt/policy-reader/deploy/.env`，填入GLM API密钥：

```
GLM_API_KEY=your_api_key_here
```

### 3. 启动服务

```bash
cd /opt/policy-reader/deploy
docker-compose up -d --build
```

### 4. 验证

等待约60秒后访问：
- 网站：http://YOUR_SERVER_IP/
- API：http://YOUR_SERVER_IP/api/news

## 本地开发

### 后端

```bash
cd backend
pip install -r requirements.txt
python run.py
# 访问 http://localhost:8000
```

### 前端

```bash
cd frontend
npm install
npm run dev
# 访问 http://localhost:3000
```

## 默认账号

- 用户名：test_student
- 密码：123456
- 角色：admin

## 关键配置说明

| 配置项 | 说明 | 默认值 |
|--------|------|--------|
| NEXT_PUBLIC_API_URL | 前端API基础路径 | /api |
| BACKEND_URL | SSR时后端地址 | http://backend:8000 |
| GLM_API_KEY | 智谱AI密钥 | - |
| GLM_MODEL | AI模型 | glm-4-flash |

## 注意事项

1. 首次启动时 `seed.py` 会自动导入测试数据
2. 数据库文件存储在Docker volume `backend-data` 中
3. 重建前端镜像需使用 `--no-cache` 参数
4. `page.tsx` 中的 `export const dynamic = 'force-dynamic'` 不可删除，否则SSR将无法获取数据
