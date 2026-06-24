from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import users, scores, games, votes

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="GameScoreCC API",
    description="Community-driven gaming leaderboard API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(scores.router)
app.include_router(games.router)
app.include_router(votes.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": "GameScoreCC"}
