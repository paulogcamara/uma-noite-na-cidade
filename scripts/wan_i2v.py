"""
Image-to-video via Wan 2.2 14B no Hugging Face ZeroGPU (gratis, sem filtro de IP).
Uso: python scripts/wan_i2v.py <keyframe.png> <out.mp4> "<prompt de movimento>" [duracao]
"""
import os
import shutil
import sys
from pathlib import Path

from dotenv import load_dotenv
from gradio_client import Client, handle_file

load_dotenv(Path(__file__).resolve().parent.parent / ".env")
HF_TOKEN = os.environ.get("HF_TOKEN")
SPACE = "zerogpu-aoti/wan2-2-fp8da-aoti-faster"
NEG = "static, blurry, low quality, text, watermark, distorted, extra limbs, three legs, deformed"


def main() -> None:
    img, out, prompt = sys.argv[1], sys.argv[2], sys.argv[3]
    dur = float(sys.argv[4]) if len(sys.argv) > 4 else 3.5
    c = Client(SPACE, token=HF_TOKEN)
    print(f"Wan 2.2 i2v: {img} -> {out}")
    res = c.predict(
        input_image=handle_file(img),
        prompt=prompt,
        steps=6,
        negative_prompt=NEG,
        duration_seconds=dur,
        guidance_scale=1,
        guidance_scale_2=1,
        seed=42,
        randomize_seed=True,
        api_name="/generate_video",
    )
    vid = res[0]["video"] if isinstance(res[0], dict) else res[0]
    shutil.copy(vid, out)
    print(f"OK: {out}")


if __name__ == "__main__":
    main()
