import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Job
from schemas import CreateJobResponse, GenerateRequest, JobListResponse, JobStatusResponse
from worker import job_queue

router = APIRouter()

NUM_CLIPS = 5
SECONDS_PER_CLIP = 120  # approximate on 12GB GPU


def _to_response(job: Job) -> JobStatusResponse:
    output_url = f"/outputs/{job.id}/final.mp4" if job.output_path else None
    thumbnail_url = f"/outputs/{job.id}/thumb.jpg" if job.thumbnail else None

    if job.status == "done" or job.status == "failed":
        eta = 0
    else:
        remaining_clips = NUM_CLIPS - (job.clip_count or 0)
        eta = remaining_clips * SECONDS_PER_CLIP
        if job.status == "stitching":
            eta += 10

    return JobStatusResponse(
        id=job.id,
        prompt=job.prompt,
        status=job.status,  # type: ignore[arg-type]
        progress=job.progress,
        clip_count=job.clip_count,
        output_url=output_url,
        thumbnail_url=thumbnail_url,
        error=job.error,
        created_at=job.created_at,
        updated_at=job.updated_at,
        duration=job.duration,
        estimated_seconds_remaining=eta,
    )


@router.post("/generate", response_model=CreateJobResponse, status_code=202)
async def generate(request: GenerateRequest, db: AsyncSession = Depends(get_db)):
    job_id = str(uuid.uuid4())
    now = datetime.utcnow()
    job = Job(
        id=job_id,
        prompt=request.prompt,
        status="queued",
        progress=0,
        clip_count=0,
        created_at=now,
        updated_at=now,
    )
    db.add(job)
    await db.commit()
    await job_queue.put(job_id)
    return CreateJobResponse(job_id=job_id, status="queued")


@router.get("/status/{job_id}", response_model=JobStatusResponse)
async def get_status(job_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")
    return _to_response(job)


@router.get("/jobs", response_model=JobListResponse)
async def list_jobs(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Job).order_by(Job.created_at.desc()))
    jobs = result.scalars().all()
    return JobListResponse(jobs=[_to_response(j) for j in jobs])
