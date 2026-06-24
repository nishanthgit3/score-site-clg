from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.models import Vote, Score, User
from app.schemas.schemas import VoteCreate, VoteResponse
from app.auth import require_current_user

router = APIRouter(prefix="/api/votes", tags=["votes"])


@router.post("/{score_id}", response_model=VoteResponse)
def cast_vote(
    score_id: int,
    data: VoteCreate,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
):
    # Check score exists
    score = db.query(Score).filter(Score.id == score_id).first()
    if not score:
        raise HTTPException(status_code=404, detail="Score not found")

    # Can't vote on your own score
    if score.user_id == user.id:
        raise HTTPException(status_code=400, detail="Cannot vote on your own submission")

    # Check existing vote
    existing = db.query(Vote).filter(
        Vote.user_id == user.id, Vote.score_id == score_id
    ).first()

    if existing:
        if existing.vote_value == data.vote_value:
            # Toggle off — remove vote
            db.delete(existing)
        else:
            # Change vote
            existing.vote_value = data.vote_value
    else:
        vote = Vote(user_id=user.id, score_id=score_id, vote_value=data.vote_value)
        db.add(vote)

    db.commit()

    # Recount
    likes = db.query(func.count(Vote.id)).filter(Vote.score_id == score_id, Vote.vote_value == 1).scalar() or 0
    dislikes = db.query(func.count(Vote.id)).filter(Vote.score_id == score_id, Vote.vote_value == -1).scalar() or 0
    current_vote = db.query(Vote).filter(Vote.user_id == user.id, Vote.score_id == score_id).first()

    return VoteResponse(
        likes=likes,
        dislikes=dislikes,
        user_vote=current_vote.vote_value if current_vote else None,
    )
