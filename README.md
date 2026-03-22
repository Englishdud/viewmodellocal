# ViewModelLocal

Local AI video generation using CogVideoX-2B. Enter a text prompt, generate a ~30-second video (5 clips × ~6 seconds), watch it play in the browser, and download it.

---

## Requirements

- Python 3.10+
- Node.js 18+
- CUDA 12.1+ with **12 GB+ VRAM** (tested on RTX 3080 Ti / A10)
- FFmpeg 6+ (system-installed and on `$PATH`)

---

## Quick Start

### 1. Install FFmpeg

**Ubuntu / Debian:**
```bash
sudo apt update && sudo apt install -y ffmpeg
```

**macOS (Homebrew):**
```bash
brew install ffmpeg
```

**Windows:**
Download from https://ffmpeg.org/download.html and add to `PATH`.

---

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# Install PyTorch with CUDA 12.1 (do this first, before requirements.txt)
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121

# Install remaining dependencies
pip install -r requirements.txt

# Start the API server
uvicorn main:app --host 0.0.0.0 --port 8000
```

The first time you click **Generate**, CogVideoX-2B (~8 GB) downloads automatically via Hugging Face. Subsequent runs use the cached model.

---

### 3. Frontend Setup

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Configuration

Environment variables (create `backend/.env` to override defaults):

| Variable | Default | Description |
|---|---|---|
| `OUTPUTS_DIR` | `../outputs` | Path where generated videos are stored |
| `MODEL_ID` | `THUDM/CogVideoX-2b` | Hugging Face model ID |
| `NUM_INFERENCE_STEPS` | `50` | Diffusion steps per clip (lower = faster, lower quality) |
| `NUM_CLIPS` | `5` | Clips to generate per prompt |
| `CLIP_FPS` | `8` | Output FPS per clip |

---

## Architecture

```
Browser (React/TypeScript)
    │  POST /generate  →  job_id
    │  GET  /status/:id  every 10s
    │  GET  /outputs/:id/final.mp4
    ▼
FastAPI (port 8000)
    │
    ├── SQLite (viewmodellocal.db)   — job state
    │
    └── asyncio.Queue
            │
            └── ThreadPoolExecutor
                    │
                    ├── CogVideoX-2B (GPU)   — 5 × 49-frame clips
                    └── FFmpeg               — concat + thumbnail
```

**One job at a time** — the GPU cannot run two CogVideoX pipelines simultaneously. The async worker queue serializes all jobs.

---

## Output Files

```
outputs/
└── {job_id}/
    ├── clip_00.mp4 … clip_04.mp4   (raw diffuser output)
    ├── final.mp4                   (stitched, browser-ready)
    └── thumb.jpg                   (first frame thumbnail)
```

---

## License

MIT
