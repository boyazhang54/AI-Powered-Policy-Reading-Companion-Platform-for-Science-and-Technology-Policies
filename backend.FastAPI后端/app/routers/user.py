from fastapi import APIRouter, HTTPException
from app.schemas import UserCreate, UserResponse, ProfileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import User
from app.services.profile_service import calculate_profile

router = APIRouter(prefix="/api/users", tags=["用户"])


@router.post("", response_model=UserResponse)
async def create_user(req: UserCreate):
    from app.database import async_session
    async with async_session() as db:
        result = await db.execute(select(User).where(User.username == req.username))
        if result.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="用户名已存在")
        user = User(username=req.username)
        db.add(user)
        await db.commit()
        await db.refresh(user)
    return user


@router.get("/{user_id}/profile", response_model=ProfileResponse)
async def get_profile(user_id: int):
    from app.database import async_session
    async with async_session() as db:
        profile_data = await calculate_profile(db, user_id)
    return ProfileResponse(
        user_id=user_id,
        dimensions={
            "知识广度": profile_data["breadth"],
            "思考深度": profile_data["depth"],
            "思辨力": profile_data["critical_thinking"],
            "活跃度": profile_data["activity"],
        },
        level=profile_data["level"],
        suggestions=profile_data["suggestions"],
    )


@router.get("/tags/all")
async def get_all_tags():
    from app.database import async_session
    from app.services.matching_service import get_all_tags
    async with async_session() as db:
        tags = await get_all_tags(db)
    return {"data": tags}
