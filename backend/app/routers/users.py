from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.models import User, Score, Vote
from app.schemas.schemas import UserCreate, UserLogin, UserResponse, TokenResponse
from app.auth import hash_password, verify_password, create_access_token, require_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    # Check existing
    if db.query(User).filter(User.email == user_data.email.lower()).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    if db.query(User).filter(User.username == user_data.username).first():
        raise HTTPException(status_code=400, detail="Username already taken")

    user = User(
        username=user_data.username,
        email=user_data.email.lower(),
        password_hash=hash_password(user_data.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": str(user.id)})
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            created_at=user.created_at,
            total_submissions=0,
            reputation=0,
        ),
    )


@router.post("/login", response_model=TokenResponse)
def login(user_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_data.email.lower()).first()
    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # Compute stats
    total_submissions = db.query(func.count(Score.id)).filter(Score.user_id == user.id).scalar() or 0
    reputation = (
        db.query(func.coalesce(func.sum(Vote.vote_value), 0))
        .join(Score, Vote.score_id == Score.id)
        .filter(Score.user_id == user.id)
        .scalar()
    ) or 0

    token = create_access_token({"sub": str(user.id)})
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            created_at=user.created_at,
            total_submissions=total_submissions,
            reputation=reputation,
        ),
    )


@router.get("/me", response_model=UserResponse)
def get_me(user: User = Depends(require_current_user), db: Session = Depends(get_db)):
    total_submissions = db.query(func.count(Score.id)).filter(Score.user_id == user.id).scalar() or 0
    reputation = (
        db.query(func.coalesce(func.sum(Vote.vote_value), 0))
        .join(Score, Vote.score_id == Score.id)
        .filter(Score.user_id == user.id)
        .scalar()
    ) or 0

    return UserResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        created_at=user.created_at,
        total_submissions=total_submissions,
        reputation=reputation,
    )
