from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.models import Game, Score
from app.schemas.schemas import GameCreate, GameResponse
from app.auth import require_current_user
import re

router = APIRouter(prefix="/api/games", tags=["games"])


def slugify(title: str) -> str:
    slug = title.lower().strip()
    slug = re.sub(r"[^a-z0-9\s-]", "", slug)
    slug = re.sub(r"[\s-]+", "-", slug)
    return slug.strip("-")


@router.get("/", response_model=list[GameResponse])
def list_games(db: Session = Depends(get_db)):
    games = db.query(Game).order_by(Game.title).all()
    result = []
    for g in games:
        count = db.query(func.count(Score.id)).filter(Score.game_id == g.id).scalar() or 0
        result.append(
            GameResponse(
                id=g.id, title=g.title, slug=g.slug,
                created_at=g.created_at, score_count=count
            )
        )
    return result


@router.get("/{slug}", response_model=GameResponse)
def get_game(slug: str, db: Session = Depends(get_db)):
    game = db.query(Game).filter(Game.slug == slug).first()
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    count = db.query(func.count(Score.id)).filter(Score.game_id == game.id).scalar() or 0
    return GameResponse(
        id=game.id, title=game.title, slug=game.slug,
        created_at=game.created_at, score_count=count
    )
