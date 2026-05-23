from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import get_db
from app.schemas import (
    DebateCreateRequest, DebateResponse, DebateMessageCreate,
    DebateMessageResponse, DebateScoreResponse,
)
from app.services.glm_client import chat, chat_json
from app.prompts import DEBATE_SYSTEM, DEBATE_SCORE_SYSTEM
from app.models import Debate, DebateMessage, User, DebateStatus
from app.auth import get_current_user_optional
import json

router = APIRouter(prefix="/api/debates", tags=["辩论"])


@router.post("", response_model=DebateResponse)
async def create_debate(req: DebateCreateRequest, current_user: User = Depends(get_current_user_optional)):
    uid = current_user.id if current_user else 1
    from app.database import async_session
    async with async_session() as db:
        debate = Debate(
            user_id=uid,
            topic=req.topic,
            stance=req.stance,
            status=DebateStatus.ACTIVE,
        )
        db.add(debate)
        await db.commit()
        await db.refresh(debate)
        first_msg = f"我对此的观点是：{req.stance}\n\n{req.topic}" if req.stance else req.topic
        user_message = DebateMessage(debate_id=debate.id, role="user", content=first_msg)
        db.add(user_message)
        await db.commit()
        ai_response = await chat(
            [{"role": "user", "content": first_msg}],
            system=DEBATE_SYSTEM + f"\n\n辩论话题：{req.topic}",
        )
        ai_message = DebateMessage(debate_id=debate.id, role="assistant", content=ai_response)
        db.add(ai_message)
        await db.commit()
        result = await db.execute(
            select(Debate).options(selectinload(Debate.messages)).where(Debate.id == debate.id)
        )
        debate = result.scalar_one()
    return debate


@router.get("/{debate_id}", response_model=DebateResponse)
async def get_debate(debate_id: int):
    from app.database import async_session
    async with async_session() as db:
        result = await db.execute(
            select(Debate).options(selectinload(Debate.messages)).where(Debate.id == debate_id)
        )
        debate = result.scalar_one_or_none()
        if not debate:
            raise HTTPException(status_code=404, detail="辩论不存在")
    return debate


@router.post("/{debate_id}/messages", response_model=DebateMessageResponse)
async def send_debate_message(debate_id: int, req: DebateMessageCreate):
    from app.database import async_session
    async with async_session() as db:
        result = await db.execute(select(Debate).where(Debate.id == debate_id))
        debate = result.scalar_one_or_none()
        if not debate or debate.status != DebateStatus.ACTIVE:
            raise HTTPException(status_code=404, detail="辩论不存在或已结束")
        msg_result = await db.execute(
            select(DebateMessage).where(DebateMessage.debate_id == debate_id).order_by(DebateMessage.created_at)
        )
        history = msg_result.scalars().all()
        messages = [{"role": m.role, "content": m.content} for m in history]
        messages.append({"role": "user", "content": req.content})
        user_message = DebateMessage(debate_id=debate_id, role="user", content=req.content)
        db.add(user_message)
        ai_response = await chat(messages, system=DEBATE_SYSTEM + f"\n\n辩论话题：{debate.topic}")
        ai_message = DebateMessage(debate_id=debate_id, role="assistant", content=ai_response)
        db.add(ai_message)
        await db.commit()
    return ai_message


@router.put("/{debate_id}/end", response_model=DebateScoreResponse)
async def end_debate(debate_id: int):
    from datetime import datetime
    from app.database import async_session
    async with async_session() as db:
        result = await db.execute(select(Debate).where(Debate.id == debate_id))
        debate = result.scalar_one_or_none()
        if not debate or debate.status != DebateStatus.ACTIVE:
            raise HTTPException(status_code=404, detail="辩论不存在或已结束")
        msg_result = await db.execute(
            select(DebateMessage).where(DebateMessage.debate_id == debate_id).order_by(DebateMessage.created_at)
        )
        messages = msg_result.scalars().all()
        conversation_text = "\n".join([f"{m.role}: {m.content}" for m in messages])
        score_result = await chat_json(
            [{"role": "user", "content": f"以下是完整的辩论记录，请评分：\n\n{conversation_text}"}],
            system=DEBATE_SCORE_SYSTEM,
        )
        debate.status = DebateStatus.ENDED
        debate.ended_at = datetime.now()
        debate.ai_score_logic = float(score_result.get("scores", {}).get("logic", 0))
        debate.ai_score_evidence = float(score_result.get("scores", {}).get("evidence", 0))
        debate.ai_score_creativity = float(score_result.get("scores", {}).get("creativity", 0))
        debate.ai_summary = score_result.get("summary", "")
        await db.commit()
    return DebateScoreResponse(scores=score_result.get("scores", {}), summary=score_result.get("summary", ""))
