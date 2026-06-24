"""
Image-to-video via fal.ai (modelos abertos sem guardrail de marca).
Le FAL_KEY do .env do projeto. Faz upload da imagem, roda o modelo e baixa o mp4.

Uso:
  python scripts/fal_i2v.py --model alibaba/happy-horse/image-to-video \
    --image media-raw/hero/master.png --prompt "..." --out media-raw/test.mp4 \
    [--extra '{"resolution":"720p","duration":5}']
"""
import argparse
import json
import sys
from pathlib import Path

from dotenv import load_dotenv

PROJ = Path(__file__).resolve().parent.parent
load_dotenv(PROJ / ".env")  # exporta FAL_KEY para o ambiente

import fal_client  # noqa: E402 (apos load_dotenv)


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--model", required=True)
    p.add_argument("--image", required=True)
    p.add_argument("--prompt", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--extra", default="{}", help="JSON com argumentos extras do modelo")
    args = p.parse_args()

    import os
    if not os.environ.get("FAL_KEY"):
        print("FAL_KEY ausente no ambiente (.env nao carregou).")
        sys.exit(1)

    img = Path(args.image)
    if not img.exists():
        print(f"imagem nao encontrada: {img}")
        sys.exit(1)

    # data URI evita o storage do fal (que deu 403 com a key de inferencia)
    import base64
    import mimetypes
    mime = mimetypes.guess_type(str(img))[0] or "image/png"
    b64 = base64.b64encode(img.read_bytes()).decode()
    url = f"data:{mime};base64,{b64}"
    print(f"imagem embutida como data URI ({len(b64) // 1024} KB base64)")

    arguments = {"image_url": url, "prompt": args.prompt}
    arguments.update(json.loads(args.extra))

    print(f"rodando {args.model}...")
    try:
        result = fal_client.subscribe(args.model, arguments=arguments, with_logs=False)
    except Exception as exc:  # erros de schema/guardrail vem aqui
        print(f"ERRO fal: {exc}")
        sys.exit(2)

    # localiza a url do video no resultado (varia por modelo)
    video = result.get("video") or result.get("videos", [{}])[0] if isinstance(result, dict) else None
    vurl = None
    if isinstance(video, dict):
        vurl = video.get("url")
    if not vurl:
        # tenta achar qualquer .mp4 no payload
        blob = json.dumps(result)
        import re
        m = re.search(r'https?://[^"\\]+\.mp4', blob)
        vurl = m.group(0) if m else None
    if not vurl:
        print(f"sem url de video no resultado: {json.dumps(result)[:400]}")
        sys.exit(3)

    import urllib.request
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    print(f"baixando video...")
    urllib.request.urlretrieve(vurl, out)
    print(f"OK: {out} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
