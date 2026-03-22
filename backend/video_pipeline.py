import os
from pathlib import Path
from typing import Callable

import torch
from diffusers import CogVideoXPipeline
from diffusers.utils import export_to_video

MODEL_ID = os.getenv("MODEL_ID", "THUDM/CogVideoX-2b")
NUM_INFERENCE_STEPS = int(os.getenv("NUM_INFERENCE_STEPS", "50"))
NUM_CLIPS = int(os.getenv("NUM_CLIPS", "5"))
CLIP_FPS = int(os.getenv("CLIP_FPS", "8"))
NUM_FRAMES = 49  # CogVideoX-2B native frame count

_pipeline: CogVideoXPipeline | None = None


def get_pipeline() -> CogVideoXPipeline:
    global _pipeline
    if _pipeline is None:
        _pipeline = CogVideoXPipeline.from_pretrained(
            MODEL_ID,
            torch_dtype=torch.bfloat16,
        )
        _pipeline.enable_model_cpu_offload()
        _pipeline.vae.enable_tiling()
    return _pipeline


def generate_clips(
    prompt: str,
    job_id: str,
    output_dir: Path,
    progress_callback: Callable[[int, int], None],
) -> list[Path]:
    """
    Generate NUM_CLIPS video clips for the given prompt.

    progress_callback(clip_index, total_clips) is called after each clip completes.
    Returns list of paths to the generated clip MP4 files.
    """
    pipe = get_pipeline()
    output_dir.mkdir(parents=True, exist_ok=True)
    clip_paths: list[Path] = []

    for i in range(NUM_CLIPS):
        frames = pipe(
            prompt=prompt,
            num_videos_per_prompt=1,
            num_inference_steps=NUM_INFERENCE_STEPS,
            num_frames=NUM_FRAMES,
            guidance_scale=6.0,
            generator=torch.Generator().manual_seed(i * 42),
        ).frames[0]

        clip_path = output_dir / f"clip_{i:02d}.mp4"
        export_to_video(frames, str(clip_path), fps=CLIP_FPS)
        clip_paths.append(clip_path)
        progress_callback(i + 1, NUM_CLIPS)

    return clip_paths
