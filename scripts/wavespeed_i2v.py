"""
Image-to-video via WaveSpeedAI (modelo aberto Wan 2.2, sem guardrail de marca).
Le WAVESPEED_KEY do .env do projeto. Submete a tarefa, faz polling e baixa o mp4.

Uso:
  python scripts/wavespeed_i2v.py --image media-raw/hero/master.png \
    --prompt "..." --out media-raw/test.mp4 [--size 1280x720] [--duration 5]
"""
import argparse
import base64
import mimetypes
import os
import sys
import time
import urllib.request
from pathlib import Path

import requests
from dotenv import load_dotenv

PROJ = Path(__file__).resolve().parent.parent
load_dotenv(PROJ / ".env")

BASE = "https://api.wavespeed.ai/api/v3"
DEFAULT_MODEL = "wavespeed-ai/wan-2.2-image-to-video"


def data_uri(path: Path) -> str:
    mime = mimetypes.guess_type(str(path))[0] or "image/png"
    b64 = base64.b64encode(path.read_bytes()).decode()
    return f"data:{mime};base64,{b64}"


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--image", required=True)
    p.add_argument("--prompt", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--model", default=DEFAULT_MODEL)
    p.add_argument("--size", default="1280x720")
    p.add_argument("--duration", type=int, default=5)
    args = p.parse_args()

    key = os.environ.get("WAVESPEED_KEY")
    if not key:
        print("WAVESPEED_KEY ausente no .env")
        sys.exit(1)

    img = Path(args.image)
    if not img.exists():
        print(f"imagem nao encontrada: {img}")
        sys.exit(1)

    headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
    body = {
        "image": data_uri(img),
        "prompt": args.prompt,
        "size": args.size,
        "duration": args.duration,
    }

    print(f"submetendo {args.model}...")
    r = requests.post(f"{BASE}/{args.model}", json=body, headers=headers, timeout=120)
    if r.status_code != 200:
        print(f"ERRO submit HTTP {r.status_code}: {r.text[:400]}")
        sys.exit(2)
    data = r.json().get("data", {})
    get_url = data.get("urls", {}).get("get")
    task_id = data.get("id")
    if not get_url:
        print(f"sem url de polling: {r.text[:300]}")
        sys.exit(2)
    print(f"tarefa {task_id} submetida, aguardando render...")

    video_url = None
    for i in range(120):  # ate 10 min
        time.sleep(5)
        pr = requests.get(get_url, headers=headers, timeout=60)
        if pr.status_code != 200:
            print(f"  poll HTTP {pr.status_code}: {pr.text[:200]}")
            continue
        d = pr.json().get("data", {})
        status = d.get("status")
        if status == "completed":
            outs = d.get("outputs") or []
            video_url = outs[0] if outs else None
            if not video_url:
                import re
                m = re.search(r'https?://[^"\s]+\.mp4', pr.text)
                video_url = m.group(0) if m else None
            break
        if status == "failed":
            print(f"render falhou: {d.get('error') or pr.text[:300]}")
            sys.exit(3)
        print(f"  status={status} ({(i + 1) * 5}s)")

    if not video_url:
        print("timeout ou sem url de video")
        sys.exit(3)

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    print("baixando video...")
    urllib.request.urlretrieve(video_url, out)
    print(f"OK: {out} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
