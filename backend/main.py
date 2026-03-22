import asyncio
import os
from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import update

from database import AsyncSessionLocal, init_db
from models import Job
from router import router
from worker import run_worker

OUTPUTS_DIR = Path(os.getenv("OUTPUTS_DIR", "../outputs")).resolve()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure outputs directory exists
    OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)

    # Initialize DB tables
    await init_db()

    # Reset any jobs that were left in a running state from a previous crash
    async with AsyncSessionLocal() as session:
        await session.execute(
            update(Job)
            .where(Job.status.in_(["generating", "stitching", "queued"]))
            .values(status="failed", error="Server restarted", updated_at=datetime.utcnow())
        )
        await session.commit()

    # Start background worker
    worker_task = asyncio.create_task(run_worker())

    yield

    worker_task.cancel()
    try:
        await worker_task
    except asyncio.CancelledError:
        pass


app = FastAPI(title="ViewModelLocal", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:4173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

# Serve generated videos and thumbnails
app.mount("/outputs", StaticFiles(directory=str(OUTPUTS_DIR)), name="outputs")
