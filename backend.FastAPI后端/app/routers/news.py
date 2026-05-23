from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from datetime import datetime
from app.database import get_db
from app.models import News, Tag, NewsTag, ReadingRecord
from app.schemas import NewsResponse, NewsListResponse, TagResponse
from app.auth import get_current_user_optional
from app.models import User

router = APIRouter(prefix="/api/news", tags=["新闻"])


async def get_db():
    from app.database import async_session
    async with async_session() as session:
        yield session


@router.get("", response_model=NewsListResponse)
async def list_news(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    tag: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * size
    if tag:
        query = (
            select(News).join(NewsTag).join(Tag)
            .where(Tag.name == tag)
            .order_by(News.published_at.desc())
        )
        count_query = (
            select(func.count(News.id.distinct()))
            .select_from(News).join(NewsTag).join(Tag)
            .where(Tag.name == tag)
        )
    else:
        query = select(News).order_by(News.published_at.desc())
        count_query = select(func.count(News.id))
    total = (await db.execute(count_query)).scalar() or 0
    items_result = await db.execute(query.offset(offset).limit(size))
    items = list(items_result.scalars().all())
    return NewsListResponse(items=items, total=total, page=page, size=size)


@router.get("/{news_id}", response_model=NewsResponse)
async def get_news(news_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(News).where(News.id == news_id))
    news = result.scalar_one_or_none()
    if not news:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="新闻不存在")
    return news


@router.get("/{news_id}/policies")
async def get_related_policies(news_id: int, db: AsyncSession = Depends(get_db)):
    from app.services.matching_service import find_related_policies
    policies = await find_related_policies(db, news_id)
    return {"data": policies}


@router.post("/{news_id}/read")
async def record_reading(news_id: int, duration: int = 30, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user_optional)):
    uid = current_user.id if current_user else 1
    result = await db.execute(select(News).where(News.id == news_id))
    if not result.scalar_one_or_none():
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="新闻不存在")
    existing = await db.execute(
        select(ReadingRecord).where(
            ReadingRecord.user_id == uid,
            ReadingRecord.news_id == news_id,
        )
    )
    if existing.scalar_one_or_none():
        return {"message": "已记录过阅读", "recorded": True}
    record = ReadingRecord(user_id=uid, news_id=news_id, duration_seconds=duration)
    db.add(record)
    await db.commit()
    return {"message": "阅读记录成功", "recorded": True}
