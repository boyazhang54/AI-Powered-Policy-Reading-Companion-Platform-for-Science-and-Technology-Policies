from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import Policy
from app.services.glm_client import chat
import re
import json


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


SYSTEM_PROMPT = """你是一位擅长将政策文件翻译成"人话"的科技教育专家。你的受众是高中生和大学生。

任务：根据提供的政策片段，生成通俗易懂的解读。

要求：
1. 用口语化的语言，避免官话套话
2. 解释"为什么要出台这个政策"——背后的逻辑和意图
3. 用类比或生活化的例子帮助理解
4. 每段重要解读后标注 [来源: 第X条/第X款]，方便溯源
5. 总长度控制在 300-500 字
6. 不要编造政策中没有的内容

输出格式：
## 这条政策说了什么？
（用一句话概括）

## 为什么要出这个政策？
（解释背景和原因）

## 关键条款解读
1. **条款标题**：解读内容 [来源: 第X条]
2. **条款标题**：解读内容 [来源: 第X条]

## 对我们意味着什么？
（对学生/年轻人的实际影响）"""


async def generate_interpretation(db: AsyncSession, policy_id: int, news_title: str = "", news_summary: str = "") -> str:
    result = await db.execute(select(Policy).where(Policy.id == policy_id))
    policy = result.scalar_one_or_none()
    if not policy:
        raise ValueError(f"政策 {policy_id} 不存在")
    content_preview = policy.content[:3000] if len(policy.content) > 3000 else policy.content
    user_msg = f"""请解读以下政策：

【政策标题】{policy.title}
【发布机构】{policy.issuing_authority}
【发布日期】{policy.published_at.strftime('%Y-%m-%d') if policy.published_at else '未知'}

【政策全文】
{content_preview}

【关联新闻背景】用户正在阅读这篇新闻：{news_title} - {news_summary}"""
    return await chat([{"role": "user", "content": user_msg}], system=SYSTEM_PROMPT)


KEY_POINTS_SYSTEM = """你是一位政策分析专家。请从以下政策中提取最重要的 3-5 个关键点。

每个关键点包含：
1. 标题（简短概括）
2. 原文引用（精简到1-2句话）
3. 大白话翻译
4. 为什么这个点重要

按重要性从高到低排列。以 JSON 数组格式返回。"""


async def generate_key_points(db: AsyncSession, policy_id: int) -> list[dict]:
    result = await db.execute(select(Policy).where(Policy.id == policy_id))
    policy = result.scalar_one_or_none()
    if not policy:
        raise ValueError(f"政策 {policy_id} 不存在")
    content_preview = policy.content[:3000] if len(policy.content) > 3000 else policy.content
    user_msg = f"请从以下政策中提取关键点：\n\n【{policy.title}】\n{content_preview}"
    text = await chat([{"role": "user", "content": user_msg}], system=KEY_POINTS_SYSTEM)
    result = _extract_json(text)
    if isinstance(result, list) and len(result) > 0:
        return result
    return [{"title": "解析失败，请重试", "original": "", "translation": "AI返回格式异常，请点击按钮重新生成", "importance": ""}]
