from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings

settings = get_settings()

app = FastAPI(
    title="科技政策伴读系统 API",
    description="智能关联科技新闻与国家政策，AI 伴读 + 思辨互动",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.routers import news, policies, ai, debate, user, auth, admin, me

app.include_router(auth.router)
app.include_router(me.router)
app.include_router(admin.router)
app.include_router(news.router)
app.include_router(policies.router)
app.include_router(ai.router)
app.include_router(debate.router)
app.include_router(user.router)


@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "policy-reader-api"}


@app.on_event("startup")
async def startup():
    from app.database import init_db
    await init_db()
    print("数据库初始化完成")
    
    from seed import seed
    await seed()
    print("测试数据导入完成")
