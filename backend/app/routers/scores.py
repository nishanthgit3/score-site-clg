from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from typing import Optional
from app.database import get_db
from app.models.models import Score, Game, User, Vote
from app.schemas.schemas import ScoreCreate, ScoreResponse
from app.auth import require_current_user, get_current_user
from app.routers.games import slugify

router = APIRouter(prefix="/api/scores", tags=["scores"])


def build_score_response(score: Score, db: Session, current_user_id: Optional[int] = None) -> ScoreResponse:
    likes = db.query(func.count(Vote.id)).filter(Vote.score_id == score.id, Vote.vote_value == 1).scalar() or 0
    dislikes = db.query(func.count(Vote.id)).filter(Vote.score_id == score.id, Vote.vote_value == -1).scalar() or 0

    user_vote = None
    if current_user_id:
        vote = db.query(Vote).filter(Vote.user_id == current_user_id, Vote.score_id == score.id).first()
        if vote:
            user_vote = vote.vote_value

    return ScoreResponse(
        id=score.id,
        score=score.score,
        time_ms=score.time_ms,
        proof_url=score.proof_url,
        category=score.category,
        status=score.status,
        created_at=score.created_at,
        username=score.user.username,
        game_title=score.game.title,
        game_slug=score.game.slug,
        likes=likes,
        dislikes=dislikes,
        user_vote=user_vote,
    )


@router.post("/", response_model=ScoreResponse, status_code=201)
def submit_score(
    data: ScoreCreate,
    user: User = Depends(require_current_user),
    db: Session = Depends(get_db),
):
    # Find or create game
    slug = slugify(data.game_title)
    game = db.query(Game).filter(Game.slug == slug).first()
    if not game:
        game = Game(title=data.game_title.strip(), slug=slug)
        db.add(game)
        db.commit()
        db.refresh(game)

    score = Score(
        user_id=user.id,
        game_id=game.id,
        score=data.score,
        time_ms=data.time_ms,
        proof_url=data.proof_url,
        category=data.category,
        status="pending",
    )
    db.add(score)
    db.commit()
    db.refresh(score)
    return build_score_response(score, db, user.id)


@router.get("/", response_model=list[ScoreResponse])
def list_scores(
    game: Optional[str] = Query(None, description="Filter by game slug"),
    sort: str = Query("score", description="Sort by: score, time, recent, votes"),
    category: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Score).join(Game).join(User)

    if game:
        query = query.filter(Game.slug == game)
    if category:
        query = query.filter(Score.category == category)

    # Sorting
    if sort == "score":
        query = query.order_by(Score.score.desc())
    elif sort == "time":
        query = query.order_by(Score.time_ms.asc())
    elif sort == "recent":
        query = query.order_by(Score.created_at.desc())
    elif sort == "votes":
        # Subquery for net votes
        vote_subq = (
            db.query(
                Vote.score_id,
                func.coalesce(func.sum(Vote.vote_value), 0).label("net_votes"),
            )
            .group_by(Vote.score_id)
            .subquery()
        )
        query = query.outerjoin(vote_subq, Score.id == vote_subq.c.score_id).order_by(
            func.coalesce(vote_subq.c.net_votes, 0).desc()
        )
    else:
        query = query.order_by(Score.score.desc())

    scores = query.offset(offset).limit(limit).all()
    uid = current_user.id if current_user else None
    return [build_score_response(s, db, uid) for s in scores]


@router.get("/{score_id}", response_model=ScoreResponse)
def get_score(
    score_id: int,
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    score = db.query(Score).filter(Score.id == score_id).first()
    if not score:
        raise HTTPException(status_code=404, detail="Score not found")
    uid = current_user.id if current_user else None
    return build_score_response(score, db, uid)


@router.get("/user/{username}", response_model=list[ScoreResponse])
def get_user_scores(
    username: str,
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    scores = db.query(Score).filter(Score.user_id == user.id).order_by(Score.created_at.desc()).all()
    uid = current_user.id if current_user else None
    return [build_score_response(s, db, uid) for s in scores]
