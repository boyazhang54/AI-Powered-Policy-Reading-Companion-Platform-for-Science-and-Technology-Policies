from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.database import async_session
from app.models import User, News, Policy, Tag, NewsTag, PolicyTag, ReadingRecord, Debate, DebateMessage
from app.schemas import (
    NewsCreate, NewsResponse, NewsUpdate,
    PolicyCreate, PolicyResponse,
    TagCreate, TagResponse, UserResponse,
)
from app.auth import get_current_user, get_current_user_optional

router = APIRouter(prefix="/api/admin", tags=["管理后台"])


class RoleUpdateRequest(BaseModel):
    role: str


def require_admin(user: User | None):
    if not user or user.role != "admin":
        raise HTTPException(status_code=403, detail="需要管理员权限")
    return user


@router.get("/stats")
async def dashboard_stats(current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        users = (await db.execute(select(func.count(User.id)))).scalar()
        news = (await db.execute(select(func.count(News.id)))).scalar()
        policies = (await db.execute(select(func.count(Policy.id)))).scalar()
        debates = (await db.execute(select(func.count(Debate.id)))).scalar()
        reads = (await db.execute(select(func.count(ReadingRecord.id)))).scalar()
    return {"users": users, "news": news, "policies": policies, "debates": debates, "reading_records": reads}


@router.get("/news")
async def list_news_admin(page: int = 1, size: int = 20, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        total = (await db.execute(select(func.count(News.id)))).scalar()
        result = await db.execute(select(News).order_by(News.created_at.desc()).offset((page - 1) * size).limit(size))
        items = result.scalars().all()
    return {"items": [NewsResponse.model_validate(n) for n in items], "total": total, "page": page, "size": size}


@router.post("/news", response_model=NewsResponse)
async def create_news_admin(req: NewsCreate, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        news = News(
            title=req.title, content=req.content, summary=req.summary,
            source=req.source, source_url=req.source_url, author=req.author,
            published_at=req.published_at or datetime.now(), cover_image=req.cover_image,
        )
        db.add(news)
        await db.flush()
        for tid in req.tag_ids:
            db.add(NewsTag(news_id=news.id, tag_id=tid))
        await db.commit()
        await db.refresh(news)
    return NewsResponse.model_validate(news)


@router.put("/news/{news_id}", response_model=NewsResponse)
async def update_news_admin(news_id: int, req: NewsUpdate, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        result = await db.execute(select(News).where(News.id == news_id))
        news = result.scalar_one_or_none()
        if not news:
            raise HTTPException(404, "新闻不存在")
        if req.title is not None: news.title = req.title
        if req.summary is not None: news.summary = req.summary
        if req.content is not None: news.content = req.content
        await db.commit()
        await db.refresh(news)
    return NewsResponse.model_validate(news)


@router.delete("/news/{news_id}")
async def delete_news_admin(news_id: int, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        result = await db.execute(select(News).where(News.id == news_id))
        if not result.scalar_one_or_none():
            raise HTTPException(404, "新闻不存在")
        await db.execute(delete(NewsTag).where(NewsTag.news_id == news_id))
        await db.execute(delete(News).where(News.id == news_id))
        await db.commit()
    return {"message": "删除成功"}


@router.get("/policies")
async def list_policies_admin(page: int = 1, size: int = 20, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        total = (await db.execute(select(func.count(Policy.id)))).scalar()
        result = await db.execute(select(Policy).order_by(Policy.created_at.desc()).offset((page - 1) * size).limit(size))
        items = result.scalars().all()
    return {"items": [PolicyResponse.model_validate(p) for p in items], "total": total, "page": page, "size": size}


@router.post("/policies", response_model=PolicyResponse)
async def create_policy_admin(req: PolicyCreate, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        policy = Policy(
            title=req.title, content=req.content, document_number=req.document_number,
            issuing_authority=req.issuing_authority, published_at=req.published_at or datetime.now(),
            category=req.category, source_url=req.source_url,
        )
        db.add(policy)
        await db.flush()
        for tid in req.tag_ids:
            db.add(PolicyTag(policy_id=policy.id, tag_id=tid))
        await db.commit()
        await db.refresh(policy)
    return PolicyResponse.model_validate(policy)


@router.put("/policies/{policy_id}", response_model=PolicyResponse)
async def update_policy_admin(policy_id: int, req: PolicyCreate, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        result = await db.execute(select(Policy).where(Policy.id == policy_id))
        policy = result.scalar_one_or_none()
        if not policy:
            raise HTTPException(404, "政策不存在")
        for field in ["title", "content", "document_number", "issuing_authority", "category", "source_url"]:
            setattr(policy, field, getattr(req, field))
        if req.published_at:
            policy.published_at = req.published_at
        await db.execute(delete(PolicyTag).where(PolicyTag.policy_id == policy_id))
        for tid in req.tag_ids:
            db.add(PolicyTag(policy_id=policy.id, tag_id=tid))
        await db.commit()
        await db.refresh(policy)
    return PolicyResponse.model_validate(policy)


@router.delete("/policies/{policy_id}")
async def delete_policy_admin(policy_id: int, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        result = await db.execute(select(Policy).where(Policy.id == policy_id))
        if not result.scalar_one_or_none():
            raise HTTPException(404, "政策不存在")
        await db.execute(delete(PolicyTag).where(PolicyTag.policy_id == policy_id))
        await db.execute(delete(Policy).where(Policy.id == policy_id))
        await db.commit()
    return {"message": "删除成功"}


@router.get("/tags")
async def list_tags_admin(current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        result = await db.execute(select(Tag).order_by(Tag.category, Tag.name))
        items = result.scalars().all()
    return {"data": [TagResponse.model_validate(t) for t in items]}


@router.post("/tags", response_model=TagResponse)
async def create_tag_admin(req: TagCreate, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        existing = await db.execute(select(Tag).where(Tag.name == req.name))
        if existing.scalar_one_or_none():
            raise HTTPException(400, "标签已存在")
        tag = Tag(name=req.name, category=req.category)
        db.add(tag)
        await db.commit()
        await db.refresh(tag)
    return TagResponse.model_validate(tag)


@router.delete("/tags/{tag_id}")
async def delete_tag_admin(tag_id: int, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        result = await db.execute(select(Tag).where(Tag.id == tag_id))
        if not result.scalar_one_or_none():
            raise HTTPException(404, "标签不存在")
        await db.execute(delete(Tag).where(Tag.id == tag_id))
        await db.commit()
    return {"message": "删除成功"}


@router.get("/users")
async def list_users_admin(page: int = 1, size: int = 20, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    async with async_session() as db:
        total = (await db.execute(select(func.count(User.id)))).scalar()
        result = await db.execute(select(User).order_by(User.created_at.desc()).offset((page - 1) * size).limit(size))
        items = result.scalars().all()
    return {"items": [UserResponse.model_validate(u) for u in items], "total": total, "page": page, "size": size}


@router.put("/users/{user_id}/role")
async def set_user_role(user_id: int, req: RoleUpdateRequest, current_user: User = Depends(get_current_user)):
    require_admin(current_user)
    if req.role not in ("admin", "user"):
        raise HTTPException(400, "角色只能是 admin 或 user")
    async with async_session() as db:
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user:
            raise HTTPException(404, "用户不存在")
        user.role = req.role
        await db.commit()
    return {"message": f"用户 {user.username} 角色已设为 {req.role}"}
