from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from app.models import User
from app.auth import hash_password, verify_password, create_token, get_current_user_optional

router = APIRouter(prefix="/api/auth", tags=["认证"])


class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=1, max_length=50, pattern=r"^[a-zA-Z0-9_\u4e00-\u9fa5]+$")
    password: str = Field(..., min_length=4, max_length=50)


class LoginRequest(BaseModel):
    username: str
    password: str


class AuthResponse(BaseModel):
    token: str
    user_id: int
    username: str


@router.post("/register", response_model=AuthResponse)
async def register(req: RegisterRequest):
    from app.database import async_session
    async with async_session() as db:
        result = await db.execute(select(User).where(User.username == req.username))
        if result.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="用户名已存在")
        user = User(username=req.username, password_hash=hash_password(req.password))
        db.add(user)
        await db.commit()
        await db.refresh(user)
    token = create_token(user.id, user.username)
    return AuthResponse(token=token, user_id=user.id, username=user.username)


@router.post("/login", response_model=AuthResponse)
async def login(req: LoginRequest):
    from app.database import async_session
    async with async_session() as db:
        result = await db.execute(select(User).where(User.username == req.username))
        user = result.scalar_one_or_none()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="用户名或密码错误")
    token = create_token(user.id, user.username)
    return AuthResponse(token=token, user_id=user.id, username=user.username)


@router.get("/me")
async def get_me(current_user: User | None = Depends(get_current_user_optional)):
    if not current_user:
        return {"logged_in": False}
    return {"logged_in": True, "user_id": current_user.id, "username": current_user.username}
