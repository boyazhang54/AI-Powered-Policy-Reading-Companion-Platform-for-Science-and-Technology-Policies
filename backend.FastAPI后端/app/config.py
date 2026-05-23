from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    GLM_API_KEY: str = "0d8c2b573fae4d3a8b61709980c84da2.ctYJPsdS212W88U0"
    GLM_BASE_URL: str = "https://open.bigmodel.cn/api/anthropic"
    GLM_MODEL: str = "glm-4-flash"
    DATABASE_URL: str = "sqlite+aiosqlite:///./data/policy_reader.db"
    CORS_ORIGINS: list[str] = ["*"]

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
