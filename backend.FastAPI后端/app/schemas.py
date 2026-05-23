from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class TagBase(BaseModel):
    name: str
    category: str = "未分类"


class TagCreate(TagBase):
    pass


class TagResponse(TagBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class NewsBase(BaseModel):
    title: str
    content: str = ""
    summary: str = ""
    source: str = ""
    source_url: str = ""
    author: str = ""
    published_at: datetime | None = None
    cover_image: str = ""


class NewsCreate(NewsBase):
    tag_ids: list[int] = []


class NewsUpdate(BaseModel):
    title: str | None = None
    summary: str | None = None
    content: str | None = None


class NewsResponse(NewsBase):
    id: int
    created_at: datetime
    tags: list[TagResponse] = []

    model_config = {"from_attributes": True}


class NewsListResponse(BaseModel):
    items: list[NewsResponse]
    total: int
    page: int
    size: int


class PolicyBase(BaseModel):
    title: str
    content: str = ""
    document_number: str = ""
    issuing_authority: str = ""
    published_at: datetime | None = None
    category: str = "其他"
    source_url: str = ""


class PolicyCreate(PolicyBase):
    tag_ids: list[int] = []


class PolicyResponse(PolicyBase):
    id: int
    created_at: datetime
    tags: list[TagResponse] = []

    model_config = {"from_attributes": True}


class PolicyListResponse(BaseModel):
    items: list[PolicyResponse]
    total: int
    page: int
    size: int


class UserBase(BaseModel):
    username: str


class UserCreate(UserBase):
    pass


class UserResponse(UserBase):
    id: int
    role: str = "user"
    created_at: datetime

    model_config = {"from_attributes": True}


class QuestionBase(BaseModel):
    question_text: str
    hint: str = ""
    expected_direction: str = ""


class QuestionResponse(QuestionBase):
    id: int
    news_id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class AnswerCreate(BaseModel):
    answer_text: str


class AnswerResponse(BaseModel):
    id: int
    question_id: int
    answer_text: str
    ai_feedback: str
    ai_score: float
    answered_at: datetime

    model_config = {"from_attributes": True}


class InterpretRequest(BaseModel):
    policy_id: int
    news_title: str = ""
    news_summary: str = ""


class InterpretResponse(BaseModel):
    interpretation: str
    policy_id: int


class KeyPointsRequest(BaseModel):
    policy_id: int


class KeyPointsResponse(BaseModel):
    key_points: list[dict]
    policy_id: int


class QuestionsGenerateRequest(BaseModel):
    news_id: int


class QuestionsGenerateResponse(BaseModel):
    questions: list[QuestionResponse]


class AnswerFeedbackRequest(BaseModel):
    question_id: int
    answer_text: str


class AnswerFeedbackResponse(BaseModel):
    feedback: str
    score: float


class DebateCreateRequest(BaseModel):
    topic: str
    stance: str = ""


class DebateMessageCreate(BaseModel):
    content: str


class DebateMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class DebateResponse(BaseModel):
    id: int
    topic: str
    stance: str
    status: str
    messages: list[DebateMessageResponse] = []
    ai_score_logic: float = 0.0
    ai_score_evidence: float = 0.0
    ai_score_creativity: float = 0.0
    ai_summary: str = ""
    created_at: datetime

    model_config = {"from_attributes": True}


class DebateScoreResponse(BaseModel):
    scores: dict
    summary: str


class ProfileResponse(BaseModel):
    user_id: int
    dimensions: dict
    level: str
    suggestions: list[str]


class ApiResponse(BaseModel):
    code: int = 0
    message: str = "success"
    data: dict | list | None = None


class ErrorResponse(BaseModel):
    code: int
    message: str
    data: None = None
