from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import News, Policy, Tag, NewsTag, PolicyTag


async def find_related_policies(db: AsyncSession, news_id: int) -> list[Policy]:
    result = await db.execute(
        select(NewsTag).where(NewsTag.news_id == news_id)
    )
    news_tag_rows = result.scalars().all()
    if not news_tag_rows:
        return []
    tag_ids = [row.tag_id for row in news_tag_rows]
    result = await db.execute(
        select(PolicyTag.policy_id, func.count().label("match_count"))
        .where(PolicyTag.tag_id.in_(tag_ids))
        .group_by(PolicyTag.policy_id)
        .order_by(func.count().desc())
    )
    policy_ids = [row.policy_id for row in result.fetchall()]
    if not policy_ids:
        return []
    result = await db.execute(
        select(Policy).where(Policy.id.in_(policy_ids))
    )
    return list(result.scalars().all())


async def get_all_tags(db: AsyncSession) -> list[Tag]:
    result = await db.execute(select(Tag).order_by(Tag.category, Tag.name))
    return list(result.scalars().all())


async def get_news_by_tag(db: AsyncSession, tag_name: str, page: int = 1, size: int = 20) -> tuple[list[News], int]:
    offset = (page - 1) * size
    count_query = (
        select(func.count(News.id.distinct()))
        .select_from(News)
        .join(NewsTag).join(Tag)
        .where(Tag.name == tag_name)
    )
    total = (await db.execute(count_query)).scalar() or 0
    query = (
        select(News)
        .join(NewsTag).join(Tag)
        .where(Tag.name == tag_name)
        .order_by(News.published_at.desc())
        .offset(offset).limit(size)
    )
    items = list((await db.execute(query)).scalars().all())
    return items, total
