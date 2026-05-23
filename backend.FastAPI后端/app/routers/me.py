from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select, func, desc
from sqlalchemy.orm import selectinload
from app.database import async_session
from app.models import User, News, ReadingRecord, Debate, DebateMessage
from app.auth import get_current_user, verify_password, hash_password

router = APIRouter(prefix="/api/me", tags=["个人中心"])


class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str = Field(..., min_length=4, max_length=50)


@router.get("/profile")
async def my_profile(current_user: User = Depends(get_current_user)):
    from app.services.profile_service import calculate_profile
    async with async_session() as db:
        data = await calculate_profile(db, current_user.id)
    return {
        "user_id": current_user.id,
        "username": current_user.username,
        "role": current_user.role,
        "dimensions": {
            "知识广度": data["breadth"],
            "思考深度": data["depth"],
            "思辨力": data["critical_thinking"],
            "活跃度": data["activity"],
        },
        "level": data["level"],
        "suggestions": data["suggestions"],
    }


@router.post("/password")
async def change_password(req: ChangePasswordRequest, current_user: User = Depends(get_current_user)):
    if not verify_password(req.old_password, current_user.password_hash):
        raise HTTPException(400, "原密码错误")
    current_user.password_hash = hash_password(req.new_password)
    async with async_session() as db:
        db.add(current_user)
        await db.commit()
    return {"message": "密码修改成功"}


@router.get("/reading-history")
async def reading_history(page: int = 1, size: int = 20, current_user: User = Depends(get_current_user)):
    async with async_session() as db:
        total_q = select(func.count(ReadingRecord.id)).where(ReadingRecord.user_id == current_user.id)
        total = (await db.execute(total_q)).scalar()
        q = (
            select(ReadingRecord)
            .options(selectinload(ReadingRecord.news))
            .where(ReadingRecord.user_id == current_user.id)
            .order_by(desc(ReadingRecord.read_at))
            .offset((page - 1) * size)
            .limit(size)
        )
        result = await db.execute(q)
        records = result.scalars().all()
    items = []
    for r in records:
        news = r.news
        items.append({
            "id": r.id,
            "news_id": r.news_id,
            "news_title": news.title if news else "已删除",
            "read_at": r.read_at.isoformat(),
            "duration_seconds": r.duration_seconds,
        })
    return {"items": items, "total": total, "page": page, "size": size}


@router.get("/debate-history")
async def debate_history(page: int = 1, size: int = 20, current_user: User = Depends(get_current_user)):
    async with async_session() as db:
        total_q = select(func.count(Debate.id)).where(Debate.user_id == current_user.id)
        total = (await db.execute(total_q)).scalar()
        q = (
            select(Debate)
            .options(selectinload(Debate.messages))
            .where(Debate.user_id == current_user.id)
            .order_by(desc(Debate.created_at))
            .offset((page - 1) * size)
            .limit(size)
        )
        result = await db.execute(q)
        debates = result.scalars().all()
    items = []
    for d in debates:
        items.append({
            "id": d.id,
            "topic": d.topic,
            "stance": d.stance,
            "status": d.status,
            "message_count": len(d.messages),
            "ai_score_logic": d.ai_score_logic,
            "ai_score_evidence": d.ai_score_evidence,
            "ai_score_creativity": d.ai_score_creativity,
            "created_at": d.created_at.isoformat(),
        })
    return {"items": items, "total": total, "page": page, "size": size}
