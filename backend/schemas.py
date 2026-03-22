from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


class GenerateRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=2000)


class JobStatusResponse(BaseModel):
    id: str
    prompt: str
    status: Literal["queued", "generating", "stitching", "done", "failed"]
    progress: int
    clip_count: int
    output_url: str | None
    thumbnail_url: str | None
    error: str | None
    created_at: datetime
    updated_at: datetime
    duration: float | None
    estimated_seconds_remaining: int | None

    model_config = {"from_attributes": True}


class JobListResponse(BaseModel):
    jobs: list[JobStatusResponse]


class CreateJobResponse(BaseModel):
    job_id: str
    status: str
