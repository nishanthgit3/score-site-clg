from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
from datetime import datetime
import re


# ---- Auth / User Schemas ----

class UserCreate(BaseModel):
    username: str
    email: str
    password: str

    @field_validator("username")
    @classmethod
    def username_valid(cls, v: str) -> str:
        if len(v) < 3 or len(v) > 30:
            raise ValueError("Username must be 3-30 characters")
        if not re.match(r"^[a-zA-Z0-9_]+$", v):
            raise ValueError("Username may only contain letters, numbers, underscores")
        return v

    @field_validator("email")
    @classmethod
    def email_valid(cls, v: str) -> str:
        pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
        if not re.match(pattern, v):
            raise ValueError("Invalid email address")
        return v.lower()

    @field_validator("password")
    @classmethod
    def password_strong(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime
    total_submissions: int = 0
    reputation: int = 0

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ---- Game Schemas ----

class GameCreate(BaseModel):
    title: str

    @field_validator("title")
    @classmethod
    def title_valid(cls, v: str) -> str:
        if len(v.strip()) < 1 or len(v) > 200:
            raise ValueError("Game title must be 1-200 characters")
        return v.strip()


class GameResponse(BaseModel):
    id: int
    title: str
    slug: str
    created_at: datetime
    score_count: int = 0

    class Config:
        from_attributes = True


# ---- Score Schemas ----

PROOF_URL_PATTERN = re.compile(
    r"^https?://(www\.)?"
    r"(youtube\.com/watch\?v=[\w-]+"
    r"|youtu\.be/[\w-]+"
    r"|twitch\.tv/videos/\d+"
    r"|clips\.twitch\.tv/[\w-]+"
    r"|imgur\.com/[\w]+)"
)


class ScoreCreate(BaseModel):
    game_title: str
    score: int
    time_ms: int
    proof_url: str
    category: str = "Any%"

    @field_validator("score")
    @classmethod
    def score_positive(cls, v: int) -> int:
        if v < 0:
            raise ValueError("Score cannot be negative")
        return v

    @field_validator("time_ms")
    @classmethod
    def time_positive(cls, v: int) -> int:
        if v < 0:
            raise ValueError("Time cannot be negative")
        return v

    @field_validator("proof_url")
    @classmethod
    def proof_url_valid(cls, v: str) -> str:
        if not PROOF_URL_PATTERN.match(v):
            raise ValueError(
                "Proof URL must be a valid YouTube, Twitch, or Imgur link"
            )
        return v

    @field_validator("category")
    @classmethod
    def category_valid(cls, v: str) -> str:
        allowed = ["Any%", "100%", "Glitchless", "High Score", "Low%", "Other"]
        if v not in allowed:
            raise ValueError(f"Category must be one of: {', '.join(allowed)}")
        return v


class ScoreResponse(BaseModel):
    id: int
    score: int
    time_ms: int
    proof_url: str
    category: str
    status: str
    created_at: datetime
    username: str
    game_title: str
    game_slug: str
    likes: int = 0
    dislikes: int = 0
    user_vote: Optional[int] = None  # 1, -1, or None

    class Config:
        from_attributes = True


# ---- Vote Schemas ----

class VoteCreate(BaseModel):
    vote_value: int

    @field_validator("vote_value")
    @classmethod
    def vote_valid(cls, v: int) -> int:
        if v not in (1, -1):
            raise ValueError("Vote must be 1 (like) or -1 (dislike)")
        return v


class VoteResponse(BaseModel):
    likes: int
    dislikes: int
    user_vote: Optional[int] = None
