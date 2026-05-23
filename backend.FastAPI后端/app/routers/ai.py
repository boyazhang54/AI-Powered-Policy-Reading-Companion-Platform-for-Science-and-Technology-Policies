from fastapi import APIRouter, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas import (
    InterpretRequest, InterpretResponse, KeyPointsRequest, KeyPointsResponse,
    QuestionsGenerateRequest, QuestionsGenerateResponse,
    AnswerFeedbackRequest, AnswerFeedbackResponse,
)
from app.services.rag_service import generate_interpretation, generate_key_points
from app.services.glm_client import chat, chat_json
from app.prompts import QUESTION_SYSTEM, ANSWER_FEEDBACK_SYSTEM
from sqlalchemy import select
from app.models import News, Question
import json
import re
import anthropic

router = APIRouter(prefix="/api/ai", tags=["AI"])


def _extract_json(text: str) -> list | dict:
    text = text.strip()
    patterns = [
        r'```(?:json)?\s*\n?(.*?)\n?\s*```',
        r'\[[\s\S]*\]',
        r'\{[\s\S]*\}',
    ]
    for pattern in patterns:
        m = re.search(pattern, text, re.DOTALL)
        if m:
            try:
                return json.loads(m.group(1) if '```' in pattern else m.group(0))
            except json.JSONDecodeError:
                cleaned = m.group(1) if '```' in pattern else m.group(0)
                cleaned = re.sub(r',\s*([}\]])', r'\1', cleaned)
                try:
                    return json.loads(cleaned)
                except json.JSONDecodeError:
                    continue
    return []


def _handle_ai_error(e: Exception):
    if isinstance(e, anthropic.RateLimitError):
        raise HTTPException(status_code=429, detail="API调用频率过高，请等待后重试")
    elif isinstance(e, anthropic.APIError) and e.status_code and e.status_code >= 500:
        raise HTTPException(status_code=502, detail=f"AI服务暂时不可用: {str(e)[:100]}")
    elif isinstance(e, anthropic.AuthenticationError):
        raise HTTPException(status_code=503, detail="AI服务认证失败，请检查API配置")
    else:
        raise HTTPException(status_code=500, detail=str(e)[:200] if str(e) else "AI服务调用异常")


@router.post("/interpret", response_model=InterpretResponse)
async def interpret_policy(req: InterpretRequest):
    from app.database import async_session
    async with async_session() as db:
        try:
            interpretation = await generate_interpretation(
                db, req.policy_id, req.news_title, req.news_summary
            )
        except ValueError as e:
            raise HTTPException(status_code=404, detail=str(e))
        except Exception as e:
            _handle_ai_error(e)
    return InterpretResponse(interpretation=interpretation, policy_id=req.policy_id)


@router.post("/key-points", response_model=KeyPointsResponse)
async def get_key_points(req: KeyPointsRequest):
    from app.database import async_session
    async with async_session() as db:
        try:
            key_points = await generate_key_points(db, req.policy_id)
        except ValueError as e:
            raise HTTPException(status_code=404, detail=str(e))
        except Exception as e:
            _handle_ai_error(e)
    return KeyPointsResponse(key_points=key_points, policy_id=req.policy_id)


@router.post("/questions", response_model=QuestionsGenerateResponse)
async def generate_questions(req: QuestionsGenerateRequest):
    from app.database import async_session
    async with async_session() as db:
        result = await db.execute(select(News).where(News.id == req.news_id))
        news = result.scalar_one_or_none()
        if not news:
            raise HTTPException(status_code=404, detail="新闻不存在")
        user_msg = f"""学生刚刚阅读了以下内容：

【新闻】
标题：{news.title}
摘要：{news.summary}

请生成 2-3 道思考题。"""
        try:
            text = await chat([{"role": "user", "content": user_msg}], system=QUESTION_SYSTEM)
        except Exception as e:
            _handle_ai_error(e)
        questions_data = _extract_json(text)
        if not isinstance(questions_data, list):
            questions_data = []
        for q in questions_data:
            question = Question(
                news_id=req.news_id,
                question_text=q.get("question", ""),
                hint=q.get("hint", ""),
                expected_direction=q.get("expected_thinking_direction", ""),
            )
            db.add(question)
        await db.commit()
        result = await db.execute(select(Question).where(Question.news_id == req.news_id))
        questions = result.scalars().all()
    return QuestionsGenerateResponse(questions=questions)


@router.post("/answer-feedback", response_model=AnswerFeedbackResponse)
async def answer_feedback(req: AnswerFeedbackRequest):
    from app.database import async_session
    from app.models import Question, Answer, User
    async with async_session() as db:
        result = await db.execute(select(Question).where(Question.id == req.question_id))
        question = result.scalar_one_or_none()
        if not question:
            raise HTTPException(status_code=404, detail="问题不存在")
        user_msg = f"学生回答了以下思考题：\n\n【问题】{question.question_text}\n\n【学生回答】{req.answer_text}"
        try:
            feedback_text = await chat([{"role": "user", "content": user_msg}], system=ANSWER_FEEDBACK_SYSTEM)
        except Exception as e:
            _handle_ai_error(e)
        lines = feedback_text.strip().split("\n")
        score = 0.0
        for line in reversed(lines):
            if "分数:" in line or "分數:" in line:
                try:
                    score = float(line.split(":")[-1].strip())
                except (ValueError, IndexError):
                    pass
                break
        return AnswerFeedbackResponse(feedback=feedback_text, score=score)
