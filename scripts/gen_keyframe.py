"""
Geracao/edicao de imagem COM referencia, via Gemini (Nano Banana 2).
Mantem o personagem consistente: passa uma ou mais imagens de referencia + prompt.

Uso:
  python scripts/gen_keyframe.py --ref media-raw/hero/master.png \
    --prompt "..." --out media-raw/scene.png [--aspect 16:9]

Le GEMINI_API_KEY do .env do DAS (scripts/media/.env) ou do .env do projeto.
"""
import argparse
import base64
import sys
from pathlib import Path

import requests

PROJ = Path(__file__).resolve().parent.parent
DAS_ENV = Path(r"C:\Users\paulo.camara\Desktop\DAS\scripts\media\.env")
API_BASE = "https://generativelanguage.googleapis.com/v1beta/models"
MODELS = ["gemini-3.1-flash-image-preview", "gemini-3-pro-image-preview", "gemini-2.5-flash-image"]


def load_key() -> str:
    for env in (PROJ / ".env", DAS_ENV):
        if env.exists():
            for line in env.read_text(encoding="utf-8").splitlines():
                if line.strip().startswith("GEMINI_API_KEY="):
                    return line.split("=", 1)[1].strip()
    return ""


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--ref", action="append", default=[], help="imagem(ns) de referencia")
    p.add_argument("--prompt", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--aspect", default="16:9")
    args = p.parse_args()

    key = load_key()
    if not key:
        print("GEMINI_API_KEY ausente")
        sys.exit(2)

    parts: list = [{"text": args.prompt}]
    for r in args.ref:
        rp = Path(r)
        if not rp.exists():
            print(f"ref nao encontrada: {rp}")
            sys.exit(1)
        parts.append({
            "inlineData": {
                "mimeType": "image/png",
                "data": base64.b64encode(rp.read_bytes()).decode(),
            }
        })

    body = {
        "contents": [{"parts": parts}],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": args.aspect}},
    }

    last = None
    for model in MODELS:
        try:
            resp = requests.post(
                f"{API_BASE}/{model}:generateContent",
                json=body,
                headers={"x-goog-api-key": key, "Content-Type": "application/json"},
                timeout=180,
            )
        except requests.RequestException as exc:
            last = f"{model}: {exc}"
            continue
        if resp.status_code == 200:
            try:
                rparts = resp.json()["candidates"][0]["content"]["parts"]
                b64 = next(pt["inlineData"]["data"] for pt in rparts if "inlineData" in pt)
            except (KeyError, IndexError, StopIteration):
                last = f"{model}: sem imagem ({str(resp.json())[:200]})"
                continue
            out = Path(args.out)
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(base64.b64decode(b64))
            print(f"OK [{model}]: {out} ({out.stat().st_size // 1024} KB)")
            return
        last = f"{model}: HTTP {resp.status_code} {resp.text[:150]}"
    print(f"falha: {last}")
    sys.exit(1)


if __name__ == "__main__":
    main()
