import math
from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import User, ReadingRecord, Answer, Debate, Tag, NewsTag


def _clamp(value: float, lo: float = 0.0, hi: float = 100.0) -> float:
    return round(max(lo, min(hi, value)), 1)


async def calculate_profile(db: AsyncSession, user_id: int) -> dict:
    result = await db.execute(select(User).where(User.id == user_id))
    if not result.scalar_one_or_none():
        raise ValueError(f"用户 {user_id} 不存在")

    tags_result = await db.execute(select(Tag).order_by(Tag.name))
    all_tags = list(tags_result.scalars().all())
    total_tag_count = len(all_tags) or 1

    reading_result = await db.execute(
        select(NewsTag.tag_id, func.count().label("cnt"))
        .join(ReadingRecord, ReadingRecord.news_id == NewsTag.news_id)
        .where(ReadingRecord.user_id == user_id)
        .group_by(NewsTag.tag_id)
    )
    tag_counts = {row.tag_id: row.cnt for row in reading_result.fetchall()}
    read_tag_ids = set(tag_counts.keys())

    breadth_score = _clamp(len(read_tag_ids) / total_tag_count * 100)

    answer_result = await db.execute(
        select(func.avg(Answer.ai_score)).where(Answer.user_id == user_id)
    )
    avg_answer = float(answer_result.scalar() or 0)

    depth_score = _clamp(avg_answer * 10)

    debate_result = await db.execute(
        select(
            func.avg(Debate.ai_score_logic),
            func.avg(Debate.ai_score_evidence),
            func.avg(Debate.ai_score_creativity),
        ).where(and_(Debate.user_id == user_id, Debate.status == "ended"))
    )
    row = debate_result.fetchone()
    avg_logic = float(row[0] or 0)
    avg_evidence = float(row[1] or 0)
    avg_creativity = float(row[2] or 0)

    logic_pct = _clamp(avg_logic / 40 * 100) if avg_logic > 0 else 0
    evidence_pct = _clamp(avg_evidence / 35 * 100) if avg_evidence > 0 else 0
    creativity_pct = _clamp(avg_creativity / 25 * 100) if avg_creativity > 0 else 0
    critical_score = _clamp(logic_pct * 0.4 + evidence_pct * 0.35 + creativity_pct * 0.25)

    total_reads = sum(tag_counts.values())
    ans_count = (await db.execute(select(func.count()).where(Answer.user_id == user_id))).scalar() or 0
    debate_count = (await db.execute(
        select(func.count()).where(and_(Debate.user_id == user_id, Debate.status == "ended"))
    )).scalar() or 0

    read_pts = min(total_reads * 3, 50)
    ans_pts = min(ans_count * 15, 30)
    debate_pts = min(debate_count * 20, 20)
    activity_score = _clamp(read_pts + ans_pts + debate_pts)

    total = breadth_score + depth_score + critical_score + activity_score
    if total >= 320:
        level = "科技洞察者"
    elif total >= 240:
        level = "政策达人"
    elif total >= 160:
        level = "积极探索者"
    else:
        level = "初学者"

    suggestions = []
    if breadth_score < 25:
        suggestions.append("多尝试阅读不同领域的科技新闻，拓宽知识面")
    if depth_score < 40:
        suggestions.append("回答思考题时多深入分析，不要只停留在表面")
    if critical_score < 30:
        suggestions.append("参与更多辩论练习，锻炼思辨能力")
    if activity_score < 20:
        suggestions.append("保持定期阅读和互动的习惯")
    if not suggestions:
        suggestions.append("表现优秀！继续保持，可以尝试更有挑战性的深度内容")

    return {
        "breadth": breadth_score,
        "depth": depth_score,
        "critical_thinking": critical_score,
        "activity": activity_score,
        "level": level,
        "suggestions": suggestions,
    }
