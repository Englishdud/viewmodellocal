import asyncio
import os
from datetime import datetime
from pathlib import Path

from sqlalchemy import select, update

from database import AsyncSessionLocal
from models import Job
from video_pipeline import generate_clips
from ffmpeg_stitch import stitch_clips

OUTPUTS_DIR = Path(os.getenv("OUTPUTS_DIR", "../outputs")).resolve()
NUM_CLIPS = int(os.getenv("NUM_CLIPS", "5"))

job_queue: asyncio.Queue[str] = asyncio.Queue()


async def _update_job(job_id: str, **kwargs) -> None:
    kwargs["updated_at"] = datetime.utcnow()
    async with AsyncSessionLocal() as session:
        await session.execute(update(Job).where(Job.id == job_id).values(**kwargs))
        await session.commit()


def _compute_progress(status: str, clip_count: int) -> int:
    if status == "queued":
        return 0
    if status == "generating":
        return min(clip_count * 17, 85)
    if status == "stitching":
        return 90
    if status == "done":
        return 100
    return 0


async def process_job(job_id: str) -> None:
    await _update_job(job_id, status="generating", progress=0)

    loop = asyncio.get_running_loop()
    output_dir = OUTPUTS_DIR / job_id
    output_dir.mkdir(parents=True, exist_ok=True)

    # Fetch prompt
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Job).where(Job.id == job_id))
        job = result.scalar_one()
        prompt = job.prompt

    # Thread-safe progress callback
    def on_clip_done(clip_index: int, total: int) -> None:
        asyncio.run_coroutine_threadsafe(
            _update_job(
                job_id,
                clip_count=clip_index,
                progress=_compute_progress("generating", clip_index),
            ),
            loop,
        )

    # Run GPU work in thread pool
    clip_paths = await loop.run_in_executor(
        None,
        lambda: generate_clips(prompt, job_id, output_dir, on_clip_done),
    )

    # Stitch
    await _update_job(job_id, status="stitching", progress=90)
    final_mp4, thumb = await loop.run_in_executor(
        None,
        lambda: stitch_clips(job_id, clip_paths, output_dir),
    )

    # Compute duration from clip count and fps
    # 49 frames / 8 fps ≈ 6.125s per clip
    duration = round(NUM_CLIPS * (49 / 8), 2)

    output_url = f"/outputs/{job_id}/final.mp4"
    thumbnail_url = f"/outputs/{job_id}/thumb.jpg"

    await _update_job(
        job_id,
        status="done",
        progress=100,
        clip_count=NUM_CLIPS,
        output_path=str(final_mp4),
        thumbnail=str(thumb),
        duration=duration,
    )


async def run_worker() -> None:
    while True:
        job_id = await job_queue.get()
        try:
            await process_job(job_id)
        except Exception as exc:
            try:
                await _update_job(job_id, status="failed", error=str(exc))
            except Exception:
                pass
        finally:
            job_queue.task_done()
