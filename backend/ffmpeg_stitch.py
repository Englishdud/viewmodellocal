import subprocess
from pathlib import Path


def stitch_clips(job_id: str, clip_paths: list[Path], output_dir: Path) -> tuple[Path, Path]:
    """
    Concatenate clip MP4s into a single browser-ready final.mp4 and extract thumb.jpg.

    Returns (final_mp4_path, thumbnail_path).
    Raises subprocess.CalledProcessError with stderr info if FFmpeg fails.
    """
    # Write concat list
    concat_file = output_dir / "concat.txt"
    lines = "\n".join(f"file '{p.name}'" for p in clip_paths)
    concat_file.write_text(lines)

    final_mp4 = output_dir / "final.mp4"
    thumb = output_dir / "thumb.jpg"

    try:
        # Stitch clips
        result = subprocess.run(
            [
                "ffmpeg", "-y",
                "-f", "concat", "-safe", "0",
                "-i", str(concat_file),
                "-c:v", "libx264", "-preset", "fast", "-crf", "18",
                "-movflags", "+faststart",
                "-pix_fmt", "yuv420p",
                str(final_mp4),
            ],
            check=True,
            capture_output=True,
        )

        # Extract first-frame thumbnail
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-i", str(final_mp4),
                "-frames:v", "1",
                "-q:v", "2",
                str(thumb),
            ],
            check=True,
            capture_output=True,
        )
    except subprocess.CalledProcessError as exc:
        stderr = exc.stderr.decode(errors="replace")
        raise RuntimeError(f"FFmpeg error: {stderr}") from exc
    finally:
        # Clean up temp concat list
        concat_file.unlink(missing_ok=True)

    return final_mp4, thumb
