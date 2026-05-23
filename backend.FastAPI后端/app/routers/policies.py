from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.models import Policy, Tag, PolicyTag
from app.schemas import PolicyResponse, PolicyListResponse, TagResponse

router = APIRouter(prefix="/api/policies", tags=["政策"])


async def get_db():
    from app.database import async_session
    async with async_session() as session:
        yield session


@router.get("", response_model=PolicyListResponse)
async def list_policies(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    tag: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * size
    if tag:
        query = (
            select(Policy).join(PolicyTag).join(Tag)
            .where(Tag.name == tag)
            .order_by(Policy.published_at.desc())
        )
        count_query = (
            select(func.count(Policy.id.distinct()))
            .select_from(Policy).join(PolicyTag).join(Tag)
            .where(Tag.name == tag)
        )
    else:
        query = select(Policy).order_by(Policy.published_at.desc())
        count_query = select(func.count(Policy.id))
    total = (await db.execute(count_query)).scalar() or 0
    items_result = await db.execute(query.offset(offset).limit(size))
    items = list(items_result.scalars().all())
    return PolicyListResponse(items=items, total=total, page=page, size=size)


@router.get("/{policy_id}", response_model=PolicyResponse)
async def get_policy(policy_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Policy).where(Policy.id == policy_id))
    policy = result.scalar_one_or_none()
    if not policy:
        raise HTTPException(status_code=404, detail="政策不存在")
    return policy
