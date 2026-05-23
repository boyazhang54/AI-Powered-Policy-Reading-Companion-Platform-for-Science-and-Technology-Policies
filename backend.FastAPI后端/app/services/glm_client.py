import asyncio
import anthropic
from app.config import get_settings

settings = get_settings()

client = anthropic.AsyncAnthropic(
    api_key=settings.GLM_API_KEY,
    base_url=settings.GLM_BASE_URL,
)

MAX_RETRIES = 3
RETRY_DELAYS = [8, 15, 25]


async def chat(messages: list[dict], system: str = "", max_tokens: int = 4096) -> str:
    last_error = None
    for attempt in range(MAX_RETRIES):
        try:
            response = await client.messages.create(
                model=settings.GLM_MODEL,
                max_tokens=max_tokens,
                system=system,
                messages=messages,
            )
            return response.content[0].text
        except anthropic.RateLimitError as e:
            last_error = e
            if attempt < MAX_RETRIES - 1:
                delay = RETRY_DELAYS[attempt]
                print(f"API速率限制，{delay}秒后重试 ({attempt + 1}/{MAX_RETRIES})...")
                await asyncio.sleep(delay)
        except anthropic.APIError as e:
            last_error = e
            if attempt < MAX_RETRIES - 1 and e.status_code and e.status_code >= 500:
                print(f"API服务端错误({e.status_code})，5秒后重试 ({attempt + 1}/{MAX_RETRIES})...")
                await asyncio.sleep(5)
            else:
                break
    raise last_error or Exception("AI服务调用失败")


async def chat_json(messages: list[dict], system: str = "", max_tokens: int = 4096) -> dict:
    import json
    text = await chat(messages, system, max_tokens)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        start = text.find("{")
        end = text.rfind("}") + 1
        if start >= 0 and end > start:
            return json.loads(text[start:end])
        raise ValueError(f"GLM 返回的不是有效 JSON: {text[:200]}")
