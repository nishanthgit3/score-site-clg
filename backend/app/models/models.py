from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, UniqueConstraint, func
from sqlalchemy.orm import relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    scores = relationship("Score", back_populates="user")
    votes = relationship("Vote", back_populates="user")


class Game(Base):
    __tablename__ = "games"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    slug = Column(String(200), unique=True, nullable=False, index=True)
    created_at = Column(DateTime, server_default=func.now())

    scores = relationship("Score", back_populates="game")


class Score(Base):
    __tablename__ = "scores"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    game_id = Column(Integer, ForeignKey("games.id"), nullable=False)
    score = Column(Integer, nullable=False)
    time_ms = Column(Integer, nullable=False)  # Time in milliseconds
    proof_url = Column(String(500), nullable=False)
    category = Column(String(50), default="Any%")
    status = Column(String(20), default="pending")  # pending, approved, rejected
    created_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="scores")
    game = relationship("Game", back_populates="scores")
    votes = relationship("Vote", back_populates="score", cascade="all, delete-orphan")


class Vote(Base):
    __tablename__ = "votes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    score_id = Column(Integer, ForeignKey("scores.id"), nullable=False)
    vote_value = Column(Integer, nullable=False)  # 1 (like) or -1 (dislike)

    __table_args__ = (
        UniqueConstraint("user_id", "score_id", name="uq_user_score_vote"),
    )

    user = relationship("User", back_populates="votes")
    score = relationship("Score", back_populates="votes")
