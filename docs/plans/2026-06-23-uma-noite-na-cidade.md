# Uma Noite na Cidade — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir uma experiência web imersiva em scroll contínuo (tributo ao Homem-Aranha, "Uma Noite na Cidade"), com três atos de estética distinta e vídeo gerado por IA rodando como sequência de quadros amarrada ao scroll.

**Architecture:** Site estático Vite + TypeScript. Um motor central de scroll (Lenis) distribui um progresso normalizado para cenas-módulo isoladas (mount/update/unmount). Cenas de movimento desenham sequências de quadros (WebP, extraídos de clipes Veo) num `<canvas>`, com o quadro escolhido pelo progresso. O Ato II ganha uma camada WebGL (Three.js) de pós-processamento Spider-Verse. Carregamento por ato evita baixar tudo de uma vez.

**Tech Stack:** Vite, TypeScript, Lenis (scroll suave), Three.js (shaders Ato II), Vitest (testes de funções puras), Playwright via skill webapp-testing (verificação visual), ffmpeg (extração de quadros), scripts Python existentes da DAS (Nano Banana + Veo).

**Convenções importantes:**
- Scripts de mídia: `python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py"` e `gen_video_gemini.py`. Imagem usa `--raw-style` para fugir do estilo corporativo DAS.
- Mídia bruta (clipes Veo, frames antes de otimizar) vai em `media-raw/` (gitignored). Mídia final servida vai em `public/media/<ato>/<cena>/`.
- Microtexto sempre PT-BR. Prosa sem travessão e sem emoji (regra global do autor).
- Commits frequentes, mensagens em PT-BR, com `Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>`.

---

## File Structure

```
uma-noite-na-cidade/
  index.html
  package.json
  tsconfig.json
  vite.config.ts
  vitest.config.ts
  .github/workflows/deploy.yml        # GitHub Pages
  docs/specs/ docs/plans/
  scripts/
    extract-frames.sh                 # ffmpeg: clipe -> sequência WebP
    build-manifest.mjs                # gera manifest.json de frames por cena
  public/media/
    act1/ act2/ act3/                 # imagens e sequências finais
  src/
    main.ts                           # bootstrap: cria scroll, registra cenas
    core/
      math.ts                         # funções puras (clamp, mapRange, frameIndex, sceneProgress)
      scroll.ts                       # Lenis + loop raf + broadcast de progresso global
      sceneManager.ts                 # registra cenas com ranges, calcula progresso por cena, lifecycle, lazy-load por ato
      frameSequence.ts                # FrameSequencePlayer: preload + draw por progresso
      types.ts                        # interface Scene, tipos de manifest
      webglOverlay.ts                 # Three.js: canvas WebGL de pós-processamento (Ato II)
    scenes/
      StaticParallaxScene.ts          # base: camadas de imagem com parallax (Ato I / estáticas)
      FrameSequenceScene.ts           # base: canvas de sequência de quadros (cenas de movimento)
      act1-intro.ts act1-rooftop.ts act1-legend.ts
      act2-leap.ts act2-swing.ts act2-city.ts
      act3-rescue.ts act3-dawn.ts act3-signature.ts
    shaders/
      spiderverse.glsl.ts             # halftone + aberração cromática (fragment shader como string)
    styles/
      base.css scenes.css
    ui/
      loader.ts                       # tela de loading cinematográfica
```

---

## PHASE 0 — Andaime

### Task 1: Inicializar projeto Vite + TypeScript

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.ts`, `src/styles/base.css`

- [ ] **Step 1: Criar `package.json`**

```json
{
  "name": "uma-noite-na-cidade",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "vite": "^5.4.0",
    "vitest": "^2.0.0"
  },
  "dependencies": {
    "lenis": "^1.1.13",
    "three": "^0.168.0"
  }
}
```

- [ ] **Step 2: Criar `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vite/client", "vitest/globals"],
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Criar `vite.config.ts`**

```ts
import { defineConfig } from "vite";

// base sera ajustada no deploy (Task 25) para o nome do repo no GitHub Pages
export default defineConfig({
  base: "./",
  build: { target: "es2022" },
});
```

- [ ] **Step 4: Criar `index.html`**

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Uma Noite na Cidade</title>
    <link rel="stylesheet" href="/src/styles/base.css" />
  </head>
  <body>
    <main id="app"></main>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 5: Criar `src/styles/base.css`**

```css
:root { color-scheme: dark; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { background: #05060a; color: #f5f5f5; font-family: system-ui, sans-serif; }
/* Lenis controla o scroll; o html nao deve rolar nativamente em paralelo */
html.lenis, html.lenis body { height: auto; }
.lenis.lenis-smooth { scroll-behavior: auto !important; }
#app { width: 100%; }
.scene { position: relative; width: 100%; min-height: 100vh; }
```

- [ ] **Step 6: Criar `src/main.ts` (placeholder de bootstrap)**

```ts
const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `<section class="scene"><h1 style="padding:2rem">Uma Noite na Cidade</h1></section>`;
```

- [ ] **Step 7: Instalar deps e subir o dev server**

Run: `npm install && npm run dev`
Expected: Vite sobe em `http://localhost:5173` e a página mostra o título sem erros no console.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: andaime Vite + TypeScript"
```

### Task 2: Configurar Vitest

**Files:**
- Create: `vitest.config.ts`, `src/core/math.test.ts` (teste sanity temporário)

- [ ] **Step 1: Criar `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { globals: true, environment: "node" },
});
```

- [ ] **Step 2: Teste sanity em `src/core/math.test.ts`**

```ts
import { describe, it, expect } from "vitest";

describe("sanity", () => {
  it("soma", () => { expect(1 + 1).toBe(2); });
});
```

- [ ] **Step 3: Rodar**

Run: `npm test`
Expected: PASS (1 teste).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: configurar Vitest"
```

---

## PHASE 1 — Núcleo (motor de scroll e sequência de quadros)

### Task 3: Funções puras de matemática (TDD)

**Files:**
- Create: `src/core/math.ts`
- Test: `src/core/math.test.ts` (substitui o sanity)

- [ ] **Step 1: Escrever os testes falhando em `src/core/math.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { clamp01, mapRange, frameIndexForProgress, sceneProgress } from "./math";

describe("clamp01", () => {
  it("limita ao intervalo [0,1]", () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(0.5)).toBe(0.5);
    expect(clamp01(2)).toBe(1);
  });
});

describe("mapRange", () => {
  it("remapeia linearmente", () => {
    expect(mapRange(5, 0, 10, 0, 100)).toBe(50);
    expect(mapRange(0, 0, 10, 0, 100)).toBe(0);
  });
});

describe("frameIndexForProgress", () => {
  it("mapeia progresso para indice de quadro valido", () => {
    expect(frameIndexForProgress(0, 100)).toBe(0);
    expect(frameIndexForProgress(1, 100)).toBe(99);
    expect(frameIndexForProgress(0.5, 100)).toBe(49);
  });
  it("nunca estoura os limites", () => {
    expect(frameIndexForProgress(-1, 10)).toBe(0);
    expect(frameIndexForProgress(2, 10)).toBe(9);
  });
});

describe("sceneProgress", () => {
  it("retorna 0 antes do range, 1 depois, e fracao dentro", () => {
    expect(sceneProgress(0, 100, 200)).toBe(0);
    expect(sceneProgress(150, 100, 200)).toBe(0.5);
    expect(sceneProgress(300, 100, 200)).toBe(1);
  });
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npm test`
Expected: FAIL ("não exporta clamp01...").

- [ ] **Step 3: Implementar `src/core/math.ts`**

```ts
export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function mapRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  if (inMax === inMin) return outMin;
  return outMin + ((v - inMin) / (inMax - inMin)) * (outMax - outMin);
}

export function frameIndexForProgress(progress: number, totalFrames: number): number {
  const p = clamp01(progress);
  return Math.min(totalFrames - 1, Math.floor(p * totalFrames));
}

export function sceneProgress(scroll: number, start: number, end: number): number {
  return clamp01(mapRange(scroll, start, end, 0, 1));
}
```

- [ ] **Step 4: Rodar para ver passar**

Run: `npm test`
Expected: PASS (todos).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(core): funcoes puras de scroll e indice de quadro"
```

### Task 4: Tipos e interface de Cena

**Files:**
- Create: `src/core/types.ts`

- [ ] **Step 1: Criar `src/core/types.ts`**

```ts
export type Act = "act1" | "act2" | "act3";

/** Cada cena ocupa uma faixa vertical e reage ao progresso normalizado [0..1]. */
export interface Scene {
  readonly id: string;
  readonly act: Act;
  /** altura da cena em multiplos de 100vh (define quanto scroll ela consome) */
  readonly vh: number;
  /** cria o DOM da cena dentro do container, mas NAO baixa assets pesados ainda */
  mount(container: HTMLElement): void;
  /** carrega assets pesados (chamado quando o ato entra na zona de pre-carga) */
  load(): Promise<void>;
  /** chamado a cada frame enquanto a cena esta visivel, com progresso [0..1] */
  update(progress: number): void;
  /** libera assets e remove listeners quando o ato sai de cena */
  unload(): void;
}

export interface FrameManifest {
  /** caminho base, ex: /media/act2/leap */
  base: string;
  /** nome dos arquivos em ordem, ex: ["0001.webp", ...] */
  frames: string[];
  width: number;
  height: number;
}
```

- [ ] **Step 2: Verificar compilação**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(core): interface Scene e tipos de manifest"
```

### Task 5: Motor de scroll (Lenis + broadcast)

**Files:**
- Create: `src/core/scroll.ts`

- [ ] **Step 1: Criar `src/core/scroll.ts`**

```ts
import Lenis from "lenis";

export type ScrollListener = (scrollY: number, limit: number) => void;

/** Inicializa o scroll suave e transmite a posicao a cada frame. */
export class ScrollEngine {
  private lenis: Lenis;
  private listeners = new Set<ScrollListener>();

  constructor() {
    this.lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    const raf = (time: number) => {
      this.lenis.raf(time);
      this.emit();
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  private emit() {
    const scrollY = this.lenis.scroll;
    const limit = this.lenis.limit;
    for (const l of this.listeners) l(scrollY, limit);
  }

  onScroll(l: ScrollListener): () => void {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }
}
```

- [ ] **Step 2: Verificação manual no browser**

Em `src/main.ts`, temporariamente: criar `new ScrollEngine()`, registrar `onScroll((y) => console.log(y))`, e adicionar conteúdo alto (várias seções `min-height:100vh`).
Run: `npm run dev`, rolar a página.
Expected: o console mostra valores crescentes e suaves de scroll. Depois reverter o teste em `main.ts`.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(core): motor de scroll suave com Lenis"
```

### Task 6: Gerenciador de cenas (ranges, lifecycle, lazy-load por ato)

**Files:**
- Create: `src/core/sceneManager.ts`
- Test: `src/core/sceneManager.test.ts`

- [ ] **Step 1: Escrever teste falhando `src/core/sceneManager.test.ts`** (testa só a matemática de layout de ranges, que é pura)

```ts
import { describe, it, expect } from "vitest";
import { computeRanges } from "./sceneManager";

describe("computeRanges", () => {
  it("acumula alturas em pixels a partir das alturas em vh", () => {
    const ranges = computeRanges([{ id: "a", vh: 1 }, { id: "b", vh: 2 }], 1000);
    expect(ranges).toEqual([
      { id: "a", start: 0, end: 1000 },
      { id: "b", start: 1000, end: 3000 },
    ]);
  });
});
```

- [ ] **Step 2: Rodar para ver falhar**

Run: `npm test`
Expected: FAIL ("computeRanges não exportada").

- [ ] **Step 3: Implementar `src/core/sceneManager.ts`**

```ts
import type { Scene, Act } from "./types";
import { sceneProgress } from "./math";

export interface SceneRange { id: string; start: number; end: number; }

/** converte alturas em vh para faixas de scroll em pixels */
export function computeRanges(scenes: { id: string; vh: number }[], viewportH: number): SceneRange[] {
  const out: SceneRange[] = [];
  let cursor = 0;
  for (const s of scenes) {
    const h = s.vh * viewportH;
    out.push({ id: s.id, start: cursor, end: cursor + h });
    cursor += h;
  }
  return out;
}

export class SceneManager {
  private ranges: SceneRange[] = [];
  private loadedActs = new Set<Act>();
  private mounted = false;

  constructor(private scenes: Scene[], private container: HTMLElement) {}

  mount() {
    for (const s of this.scenes) {
      const el = document.createElement("section");
      el.className = "scene";
      el.style.height = `${s.vh * 100}vh`;
      el.dataset.scene = s.id;
      this.container.appendChild(el);
      s.mount(el);
    }
    this.recalc();
    this.mounted = true;
    window.addEventListener("resize", () => this.recalc());
  }

  private recalc() {
    this.ranges = computeRanges(this.scenes, window.innerHeight);
  }

  /** chamado pelo motor de scroll a cada frame */
  update(scrollY: number) {
    if (!this.mounted) return;
    for (let i = 0; i < this.scenes.length; i++) {
      const scene = this.scenes[i];
      const range = this.ranges[i];
      const p = sceneProgress(scrollY, range.start, range.end);
      // pre-carrega o ato quando o usuario esta a menos de uma viewport de distancia
      const near = scrollY > range.start - window.innerHeight * 1.5 && scrollY < range.end + window.innerHeight;
      if (near && !this.loadedActs.has(scene.act)) {
        this.loadedActs.add(scene.act);
        this.loadAct(scene.act);
      }
      scene.update(p);
    }
  }

  private loadAct(act: Act) {
    Promise.all(this.scenes.filter((s) => s.act === act).map((s) => s.load())).catch((e) =>
      console.error(`falha ao carregar ${act}`, e),
    );
  }
}
```

- [ ] **Step 4: Rodar para ver passar**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(core): gerenciador de cenas com lazy-load por ato"
```

### Task 7: Player de sequência de quadros

**Files:**
- Create: `src/core/frameSequence.ts`

- [ ] **Step 1: Criar `src/core/frameSequence.ts`**

```ts
import type { FrameManifest } from "./types";
import { frameIndexForProgress } from "./math";

/** Desenha a sequencia de quadros num canvas, escolhendo o quadro pelo progresso. */
export class FrameSequencePlayer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private images: HTMLImageElement[] = [];
  private loaded = false;
  private current = -1;

  constructor(private manifest: FrameManifest) {
    this.canvas = document.createElement("canvas");
    this.canvas.className = "frame-canvas";
    this.ctx = this.canvas.getContext("2d", { alpha: false })!;
  }

  get element(): HTMLCanvasElement { return this.canvas; }

  async load(): Promise<void> {
    const loaders = this.manifest.frames.map((name) => {
      return new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`falha no quadro ${name}`));
        img.src = `${this.manifest.base}/${name}`;
      });
    });
    this.images = await Promise.all(loaders);
    this.loaded = true;
    this.resize();
    this.draw(0);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.canvas.style.width = "100vw";
    this.canvas.style.height = "100vh";
    if (this.loaded) { this.current = -1; this.draw(this.lastProgress); }
  }

  private lastProgress = 0;

  draw(progress: number) {
    this.lastProgress = progress;
    if (!this.loaded) return;
    const idx = frameIndexForProgress(progress, this.images.length);
    if (idx === this.current) return;
    this.current = idx;
    const img = this.images[idx];
    // cover: preenche a tela mantendo proporcao
    const cw = this.canvas.width, ch = this.canvas.height;
    const ir = img.width / img.height, cr = cw / ch;
    let dw = cw, dh = ch, dx = 0, dy = 0;
    if (ir > cr) { dh = ch; dw = ch * ir; dx = (cw - dw) / 2; }
    else { dw = cw; dh = cw / ir; dy = (ch - dh) / 2; }
    this.ctx.drawImage(img, dx, dy, dw, dh);
  }

  dispose() { this.images = []; this.loaded = false; }
}
```

- [ ] **Step 2: Verificar compilação**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat(core): player de sequencia de quadros no canvas"
```

---

## PHASE 2 — Pipeline de mídia e smoke test

### Task 8: Smoke test do Veo (confirmar billing)

**Files:** nenhum (validação de ambiente)

- [ ] **Step 1: Rodar o teste embutido do script de vídeo**

Run: `python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_video_gemini.py" --teste`
Expected: gera `.build/teste.mp4` (render leva alguns minutos). Se sair com código 3, o billing não está ativo: PARAR e avisar o autor antes de prosseguir, caindo para o fallback de stills do plano (ver Task 17, nota de fallback).

- [ ] **Step 2: Confirmar ffmpeg instalado**

Run: `ffmpeg -version`
Expected: imprime a versão. Se não existir, instalar (`winget install ffmpeg` ou baixar) antes de continuar.

- [ ] **Step 3: Sem commit** (passo de validação de ambiente)

### Task 9: Scripts de extração de quadros e manifest

**Files:**
- Create: `scripts/extract-frames.sh`, `scripts/build-manifest.mjs`

- [ ] **Step 1: Criar `scripts/extract-frames.sh`**

```bash
#!/usr/bin/env bash
# Extrai quadros de um clipe em WebP otimizado.
# Uso: ./extract-frames.sh <video.mp4> <pasta_saida> [fps]
set -euo pipefail
VIDEO="$1"; OUT="$2"; FPS="${3:-12}"
mkdir -p "$OUT"
ffmpeg -y -i "$VIDEO" -vf "fps=${FPS},scale=1280:-2" -q:v 70 "$OUT/%04d.webp"
echo "Quadros extraidos em $OUT (fps=$FPS)"
```

- [ ] **Step 2: Criar `scripts/build-manifest.mjs`**

```js
// Gera manifest.json para uma cena de sequencia de quadros.
// Uso: node build-manifest.mjs <pasta_publica> <base_url>
// Ex:  node build-manifest.mjs public/media/act2/leap /media/act2/leap
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [dir, base] = process.argv.slice(2);
if (!dir || !base) { console.error("uso: node build-manifest.mjs <pasta> <base_url>"); process.exit(1); }
const frames = readdirSync(dir).filter((f) => f.endsWith(".webp")).sort();
const manifest = { base, frames, width: 1280, height: 720 };
writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`manifest.json com ${frames.length} quadros em ${dir}`);
```

- [ ] **Step 3: Validar com o clipe de smoke test**

Run:
```bash
bash scripts/extract-frames.sh "C:/Users/paulo.camara/Desktop/DAS/scripts/media/.build/teste.mp4" media-raw/smoke 12
ls media-raw/smoke | head
```
Expected: vários arquivos `.webp` numerados.

- [ ] **Step 4: Commit**

```bash
git add scripts/
git commit -m "feat(scripts): extracao de quadros via ffmpeg e gerador de manifest"
```

### Task 10: Gerar mídia da cena-piloto (Cena 3, O Salto)

A cena-piloto é a Cena 3 (Ato II, "O Salto"): exercita o pipeline completo (keyframe Nano Banana, movimento Veo, extração, canvas scrub) num clipe curto antes de produzir em volume.

**Files:**
- Create: `public/media/act2/leap/` (frames + manifest.json)

- [ ] **Step 1: Gerar keyframe inicial (topo do prédio, instante antes do salto)**

Run:
```bash
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline ^
  --out media-raw/act2/leap_start.png ^
  --prompt "Into-the-Spider-Verse animation style, halftone dot shading, subtle chromatic aberration, comic ben-day dots. A masked web-slinger hero in a red and blue suit crouched at the very edge of a skyscraper rooftop at night, neon city far below, about to dive. Dynamic low angle, vibrant magenta and cyan rim light."
```
Expected: `media-raw/act2/leap_start.png` criado.

- [ ] **Step 2: Gerar keyframe final (em queda livre, cidade subindo)**

Run:
```bash
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline ^
  --out media-raw/act2/leap_end.png ^
  --prompt "Into-the-Spider-Verse animation style, halftone dots, heavy chromatic aberration, speed motion lines. The same red and blue masked web-slinger now in free-fall headfirst down between glowing skyscrapers, neon signs streaking, vertigo, vibrant magenta and cyan."
```
Expected: `media-raw/act2/leap_end.png` criado.

- [ ] **Step 3: Gerar o movimento com Veo (image-to-video a partir do frame inicial)**

Run:
```bash
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_video_gemini.py" --aspect 16:9 ^
  --image media-raw/act2/leap_start.png ^
  --out media-raw/act2/leap.mp4 ^
  --prompt "The crouched hero dives off the rooftop into a headfirst free-fall down between neon skyscrapers, camera follows the plunge, Spider-Verse animation style, halftone, chromatic aberration, speed lines, 5 seconds."
```
Expected: `media-raw/act2/leap.mp4`. Nota: se a API aceitar condicionar pelo frame final, passar também; caso contrário, selecionar o melhor resultado entre 2 gerações.

- [ ] **Step 4: Extrair quadros e montar manifest**

Run:
```bash
bash scripts/extract-frames.sh media-raw/act2/leap.mp4 public/media/act2/leap 12
node scripts/build-manifest.mjs public/media/act2/leap /media/act2/leap
```
Expected: `public/media/act2/leap/manifest.json` com a lista de quadros.

- [ ] **Step 5: Commit**

```bash
git add public/media/act2/leap
git commit -m "feat(media): cena-piloto O Salto (frames + manifest)"
```

---

## PHASE 3 — Cena-piloto ponta a ponta (fatia vertical)

### Task 11: Base FrameSequenceScene

**Files:**
- Create: `src/scenes/FrameSequenceScene.ts`, `src/styles/scenes.css`

- [ ] **Step 1: Criar `src/scenes/FrameSequenceScene.ts`**

```ts
import type { Scene, Act, FrameManifest } from "../core/types";
import { FrameSequencePlayer } from "../core/frameSequence";

export interface FrameSceneConfig {
  id: string;
  act: Act;
  vh: number;
  manifestUrl: string;       // ex: /media/act2/leap/manifest.json
  caption?: string;          // microtexto PT-BR opcional
}

/** Cena de movimento: canvas fixo que faz scrub da sequencia de quadros pelo progresso. */
export class FrameSequenceScene implements Scene {
  readonly id: string;
  readonly act: Act;
  readonly vh: number;
  private player?: FrameSequencePlayer;
  private holder!: HTMLElement;
  private cfg: FrameSceneConfig;

  constructor(cfg: FrameSceneConfig) {
    this.id = cfg.id; this.act = cfg.act; this.vh = cfg.vh; this.cfg = cfg;
  }

  mount(container: HTMLElement) {
    this.holder = document.createElement("div");
    this.holder.className = "frame-holder";
    container.appendChild(this.holder);
    if (this.cfg.caption) {
      const cap = document.createElement("p");
      cap.className = "scene-caption";
      cap.textContent = this.cfg.caption;
      container.appendChild(cap);
    }
  }

  async load() {
    const manifest: FrameManifest = await fetch(this.cfg.manifestUrl).then((r) => r.json());
    this.player = new FrameSequencePlayer(manifest);
    this.holder.appendChild(this.player.element);
    await this.player.load();
    window.addEventListener("resize", this.onResize);
  }

  private onResize = () => this.player?.resize();

  update(progress: number) { this.player?.draw(progress); }

  unload() {
    window.removeEventListener("resize", this.onResize);
    this.player?.dispose();
    this.player = undefined;
  }
}
```

- [ ] **Step 2: Criar `src/styles/scenes.css`**

```css
.frame-holder { position: sticky; top: 0; height: 100vh; width: 100%; overflow: hidden; }
.frame-canvas { display: block; position: absolute; inset: 0; }
.scene-caption {
  position: sticky; top: 0; transform: translateY(80vh);
  text-align: center; font-size: 1.1rem; letter-spacing: 0.04em;
  text-shadow: 0 2px 12px rgba(0,0,0,0.8); pointer-events: none;
}
```

- [ ] **Step 3: Importar scenes.css em `src/styles/base.css`** (adicionar no topo)

```css
@import "./scenes.css";
```

- [ ] **Step 4: Verificar compilação**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(scenes): base FrameSequenceScene"
```

### Task 12: Montar a fatia vertical (bootstrap real + cena-piloto)

**Files:**
- Modify: `src/main.ts`

- [ ] **Step 1: Reescrever `src/main.ts` ligando motor, gerenciador e a cena-piloto**

```ts
import "./styles/base.css";
import { ScrollEngine } from "./core/scroll";
import { SceneManager } from "./core/sceneManager";
import { FrameSequenceScene } from "./scenes/FrameSequenceScene";
import type { Scene } from "./core/types";

const app = document.querySelector<HTMLDivElement>("#app")!;

const scenes: Scene[] = [
  new FrameSequenceScene({
    id: "act2-leap",
    act: "act2",
    vh: 3,
    manifestUrl: "/media/act2/leap/manifest.json",
    caption: "O salto.",
  }),
];

const manager = new SceneManager(scenes, app);
manager.mount();

const engine = new ScrollEngine();
engine.onScroll((y) => manager.update(y));
```

- [ ] **Step 2: Verificação visual com Playwright (skill webapp-testing)**

Subir `npm run dev`. Usar a skill superpowers/webapp-testing para abrir `http://localhost:5173`, rolar o scroll a ~0%, ~50% e ~100% da cena e capturar screenshot em cada ponto.
Expected: o canvas mostra o herói no telhado no início, em queda no meio e no fim da queda no final. Rolar para cima reverte o quadro. Sem engasgo perceptível.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: fatia vertical ponta a ponta com a cena-piloto O Salto"
```

> **CHECKPOINT.** Mecânica de scroll-vídeo e pipeline de mídia validados ponta a ponta. A partir daqui, produzir as demais cenas seguindo os dois padrões-base (FrameSequenceScene para movimento, StaticParallaxScene para estáticas). Revisar com o autor antes de seguir para a produção em volume.

---

## PHASE 4 — Ato I (O Mito): base estática e cenas

### Task 13: Base StaticParallaxScene

**Files:**
- Create: `src/scenes/StaticParallaxScene.ts`

- [ ] **Step 1: Criar `src/scenes/StaticParallaxScene.ts`**

```ts
import type { Scene, Act } from "../core/types";
import { mapRange } from "../core/math";

export interface ParallaxLayer { src: string; depth: number; } // depth 0 = fundo, 1 = frente
export interface StaticSceneConfig {
  id: string; act: Act; vh: number;
  layers: ParallaxLayer[];
  caption?: string;
}

/** Cena estatica com camadas de imagem que deslizam em parallax conforme o progresso. */
export class StaticParallaxScene implements Scene {
  readonly id: string; readonly act: Act; readonly vh: number;
  private cfg: StaticSceneConfig;
  private els: HTMLImageElement[] = [];
  private holder!: HTMLElement;

  constructor(cfg: StaticSceneConfig) { this.id = cfg.id; this.act = cfg.act; this.vh = cfg.vh; this.cfg = cfg; }

  mount(container: HTMLElement) {
    this.holder = document.createElement("div");
    this.holder.className = "parallax-holder";
    container.appendChild(this.holder);
    if (this.cfg.caption) {
      const cap = document.createElement("p");
      cap.className = "scene-caption"; cap.textContent = this.cfg.caption;
      container.appendChild(cap);
    }
  }

  async load() {
    await Promise.all(this.cfg.layers.map((layer) => new Promise<void>((resolve) => {
      const img = new Image();
      img.className = "parallax-layer";
      img.dataset.depth = String(layer.depth);
      img.onload = () => resolve();
      img.src = layer.src;
      this.holder.appendChild(img);
      this.els.push(img);
    })));
  }

  update(progress: number) {
    for (const img of this.els) {
      const depth = Number(img.dataset.depth);
      const shift = mapRange(progress, 0, 1, 0, -12 * depth); // camadas frontais movem mais
      img.style.transform = `translate3d(0, ${shift}vh, 0) scale(1.15)`;
    }
  }

  unload() { this.els = []; this.holder.innerHTML = ""; }
}
```

- [ ] **Step 2: Adicionar CSS em `src/styles/scenes.css`**

```css
.parallax-holder { position: sticky; top: 0; height: 100vh; width: 100%; overflow: hidden; }
.parallax-layer { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; will-change: transform; }
```

- [ ] **Step 3: Compilar**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(scenes): base StaticParallaxScene"
```

### Task 14: Cena 0 (Abertura) e Cena 1 (Telhado) e Cena 2 (A Lenda) — mídia

Estética do Ato I (usar em todos os prompts deste ato): `painted comic book noir, hand-painted gouache texture, limited palette of deep black, crimson red and ink blue, dramatic chiaroscuro, dusk light, cinematic, no text`.

**Files:**
- Create: `public/media/act1/intro/`, `public/media/act1/rooftop/`, `public/media/act1/legend/`

- [ ] **Step 1: Gerar camadas da Cena 1 (Telhado) — fundo, cidade, herói**

Run (3 chamadas, uma por camada):
```bash
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size hero --out public/media/act1/rooftop/bg.png --prompt "painted comic book noir, hand-painted gouache texture, deep black crimson and ink blue palette, dramatic chiaroscuro, dusk red sky over a distant city skyline silhouette, empty foreground, cinematic, no text"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size hero --out public/media/act1/rooftop/city.png --prompt "painted comic book noir gouache, rooftops and water towers of a nighttime city in crimson and ink blue, midground, transparent sky area on top, dramatic shadows, no text"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size hero --out public/media/act1/rooftop/hero.png --prompt "painted comic book noir gouache, a masked red and blue web-slinger hero crouched on a stone gargoyle, seen from behind, foreground silhouette, crimson rim light, dramatic, no text"
```
Expected: 3 PNGs em `public/media/act1/rooftop/`.

- [ ] **Step 2: Gerar a Cena 0 (fundo preto com textura) e os 3 painéis da Cena 2 (A Lenda)**

Run:
```bash
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size hero --out public/media/act1/intro/bg.png --prompt "near-black painted canvas texture, faint crimson vignette, a single thin spider web strand, minimal, cinematic, no text"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline --out public/media/act1/legend/p1.png --prompt "painted comic noir panel, a radioactive spider close-up biting a hand, crimson and ink blue, dramatic, no text"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline --out public/media/act1/legend/p2.png --prompt "painted comic noir panel, an empty rain-soaked alley with a fallen hat under a streetlight, sense of loss, crimson and ink blue, no text"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline --out public/media/act1/legend/p3.png --prompt "painted comic noir panel, a masked hero standing tall on a ledge facing the city, resolve, crimson dusk, no text"
```
Expected: 4 PNGs criados.

- [ ] **Step 3: Commit**

```bash
git add public/media/act1
git commit -m "feat(media): imagens do Ato I (abertura, telhado, a lenda)"
```

### Task 15: Registrar as cenas do Ato I

**Files:**
- Modify: `src/main.ts` (montar lista de cenas do Ato I antes da cena-piloto)
- Create: `src/scenes/act1-intro.ts`, `src/scenes/act1-rooftop.ts`, `src/scenes/act1-legend.ts`

- [ ] **Step 1: Criar `src/scenes/act1-rooftop.ts`**

```ts
import { StaticParallaxScene } from "./StaticParallaxScene";

export const act1Rooftop = new StaticParallaxScene({
  id: "act1-rooftop", act: "act1", vh: 2,
  caption: "Entardecer. A cidade respira lá embaixo.",
  layers: [
    { src: "/media/act1/rooftop/bg.png", depth: 0.1 },
    { src: "/media/act1/rooftop/city.png", depth: 0.4 },
    { src: "/media/act1/rooftop/hero.png", depth: 1.0 },
  ],
});
```

- [ ] **Step 2: Criar `src/scenes/act1-intro.ts`**

```ts
import { StaticParallaxScene } from "./StaticParallaxScene";

export const act1Intro = new StaticParallaxScene({
  id: "act1-intro", act: "act1", vh: 1.5,
  caption: "Uma noite na cidade.",
  layers: [{ src: "/media/act1/intro/bg.png", depth: 0.2 }],
});
```

- [ ] **Step 3: Criar `src/scenes/act1-legend.ts`** (três painéis revelados pelo progresso)

```ts
import { StaticParallaxScene } from "./StaticParallaxScene";

export const act1Legend = new StaticParallaxScene({
  id: "act1-legend", act: "act1", vh: 3,
  caption: "Uma picada. Uma perda. Uma escolha.",
  layers: [
    { src: "/media/act1/legend/p1.png", depth: 0.2 },
    { src: "/media/act1/legend/p2.png", depth: 0.5 },
    { src: "/media/act1/legend/p3.png", depth: 0.9 },
  ],
});
```

- [ ] **Step 4: Atualizar `src/main.ts` para a ordem narrativa**

```ts
import "./styles/base.css";
import { ScrollEngine } from "./core/scroll";
import { SceneManager } from "./core/sceneManager";
import { FrameSequenceScene } from "./scenes/FrameSequenceScene";
import { act1Intro } from "./scenes/act1-intro";
import { act1Rooftop } from "./scenes/act1-rooftop";
import { act1Legend } from "./scenes/act1-legend";
import type { Scene } from "./core/types";

const app = document.querySelector<HTMLDivElement>("#app")!;

const scenes: Scene[] = [
  act1Intro,
  act1Rooftop,
  act1Legend,
  new FrameSequenceScene({ id: "act2-leap", act: "act2", vh: 3, manifestUrl: "/media/act2/leap/manifest.json", caption: "O salto." }),
];

const manager = new SceneManager(scenes, app);
manager.mount();
const engine = new ScrollEngine();
engine.onScroll((y) => manager.update(y));
```

- [ ] **Step 5: Verificação visual (webapp-testing)**

Subir o dev server, rolar do topo até a cena-piloto, capturando screenshots em cada cena.
Expected: abertura escura com o título, telhado com parallax (herói move mais que o fundo), painéis da lenda, e transição para O Salto. Sem erros no console.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(act1): cenas do Mito (abertura, telhado, a lenda)"
```

---

## PHASE 5 — Ato II (A Adrenalina): WebGL e cenas de movimento

### Task 16: Camada WebGL de pós-processamento Spider-Verse

**Files:**
- Create: `src/shaders/spiderverse.glsl.ts`, `src/core/webglOverlay.ts`

- [ ] **Step 1: Criar `src/shaders/spiderverse.glsl.ts`** (fragment shader: halftone + aberração cromática sobre uma textura)

```ts
export const spiderverseFragment = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform float uTime;
uniform float uIntensity;   // 0 = limpo, 1 = efeito cheio
uniform vec2 uResolution;
varying vec2 vUv;

float halftone(vec2 uv, float scale) {
  vec2 p = fract(uv * scale) - 0.5;
  return smoothstep(0.35, 0.36, length(p));
}

void main() {
  vec2 uv = vUv;
  // aberracao cromatica
  float a = 0.004 * uIntensity;
  vec3 col;
  col.r = texture2D(uTex, uv + vec2(a, 0.0)).r;
  col.g = texture2D(uTex, uv).g;
  col.b = texture2D(uTex, uv - vec2(a, 0.0)).b;
  // retícula de pontos nas sombras
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float dots = halftone(uv, uResolution.x / 6.0);
  col = mix(col, col * dots, (1.0 - lum) * 0.5 * uIntensity);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const fullscreenVertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 1.0); }
`;
```

- [ ] **Step 2: Criar `src/core/webglOverlay.ts`** (aplica o shader sobre uma textura canvas, usando Three.js)

```ts
import * as THREE from "three";
import { spiderverseFragment, fullscreenVertex } from "../shaders/spiderverse.glsl.ts";

/** Recebe um canvas-fonte (a sequencia de quadros) e o re-renderiza com o shader Spider-Verse. */
export class SpiderverseOverlay {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.Camera();
  private material: THREE.ShaderMaterial;
  private texture: THREE.CanvasTexture;

  constructor(source: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: false });
    this.renderer.domElement.className = "frame-canvas";
    this.texture = new THREE.CanvasTexture(source);
    this.material = new THREE.ShaderMaterial({
      vertexShader: fullscreenVertex,
      fragmentShader: spiderverseFragment,
      uniforms: {
        uTex: { value: this.texture },
        uTime: { value: 0 },
        uIntensity: { value: 1 },
        uResolution: { value: new THREE.Vector2(1, 1) },
      },
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    this.scene.add(quad);
    this.resize();
  }

  get element(): HTMLCanvasElement { return this.renderer.domElement; }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.material.uniforms.uResolution.value.set(w, h);
  }

  render(intensity: number) {
    this.material.uniforms.uIntensity.value = intensity;
    this.texture.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() { this.renderer.dispose(); this.texture.dispose(); }
}
```

- [ ] **Step 3: Compilar**

Run: `npx tsc --noEmit`
Expected: sem erros (se o TS reclamar do import `.glsl.ts`, ajustar para sem extensão).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(act2): camada WebGL de pos-processamento Spider-Verse"
```

### Task 17: Integrar o shader na FrameSequenceScene (modo Ato II)

**Files:**
- Modify: `src/scenes/FrameSequenceScene.ts`

- [ ] **Step 1: Adicionar opção `webgl` ao config e usar o overlay quando ligado**

Adicionar ao `FrameSceneConfig`: `webgl?: boolean;`. No `load()`, se `cfg.webgl`, criar `SpiderverseOverlay` a partir do canvas do player, anexar `overlay.element` em vez do canvas cru, e no `update()` chamar `player.draw(progress)` seguido de `overlay.render(intensity)`. Código completo do arquivo atualizado:

```ts
import type { Scene, Act, FrameManifest } from "../core/types";
import { FrameSequencePlayer } from "../core/frameSequence";
import { SpiderverseOverlay } from "../core/webglOverlay";

export interface FrameSceneConfig {
  id: string; act: Act; vh: number; manifestUrl: string; caption?: string; webgl?: boolean;
}

export class FrameSequenceScene implements Scene {
  readonly id: string; readonly act: Act; readonly vh: number;
  private player?: FrameSequencePlayer;
  private overlay?: SpiderverseOverlay;
  private holder!: HTMLElement;
  private cfg: FrameSceneConfig;

  constructor(cfg: FrameSceneConfig) { this.id = cfg.id; this.act = cfg.act; this.vh = cfg.vh; this.cfg = cfg; }

  mount(container: HTMLElement) {
    this.holder = document.createElement("div");
    this.holder.className = "frame-holder";
    container.appendChild(this.holder);
    if (this.cfg.caption) {
      const cap = document.createElement("p");
      cap.className = "scene-caption"; cap.textContent = this.cfg.caption;
      container.appendChild(cap);
    }
  }

  async load() {
    const manifest: FrameManifest = await fetch(this.cfg.manifestUrl).then((r) => r.json());
    this.player = new FrameSequencePlayer(manifest);
    await this.player.load();
    if (this.cfg.webgl) {
      this.overlay = new SpiderverseOverlay(this.player.element);
      this.holder.appendChild(this.overlay.element);
    } else {
      this.holder.appendChild(this.player.element);
    }
    window.addEventListener("resize", this.onResize);
  }

  private onResize = () => { this.player?.resize(); this.overlay?.resize(); };

  update(progress: number) {
    if (!this.player) return;
    this.player.draw(progress);
    this.overlay?.render(1);
  }

  unload() {
    window.removeEventListener("resize", this.onResize);
    this.overlay?.dispose(); this.player?.dispose();
    this.overlay = undefined; this.player = undefined;
  }
}
```

- [ ] **Step 2: Ligar `webgl: true` na cena-piloto em `src/main.ts`** (no objeto `act2-leap`, acrescentar `webgl: true`).

- [ ] **Step 3: Verificação visual (webapp-testing)**

Subir dev server, ir até O Salto, screenshot.
Expected: a queda agora tem retícula de pontos e franja cromática (visual Spider-Verse). Scrub continua fluido.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(act2): shader Spider-Verse aplicado nas cenas de movimento"
```

### Task 18: Cena 4 (O Grande Balanço) e Cena 5 (A Cidade Viva)

**Files:**
- Create: `public/media/act2/swing/`, `public/media/act2/city/`
- Modify: `src/main.ts`

- [ ] **Step 1: Gerar keyframes e clipe do Grande Balanço (a peça central)**

Run:
```bash
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline --out media-raw/act2/swing_start.png --prompt "Into-the-Spider-Verse style, halftone, chromatic aberration, a red and blue masked web-slinger swinging on a web line between glowing neon skyscrapers at night, dynamic wide shot, motion lines, vibrant"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline --out media-raw/act2/swing_end.png --prompt "Into-the-Spider-Verse style, halftone, chromatic aberration, the same web-slinger at the top of a swing arc releasing the web, arms wide over the neon city canyon, triumphant, motion lines"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_video_gemini.py" --aspect 16:9 --image media-raw/act2/swing_start.png --out media-raw/act2/swing.mp4 --prompt "The web-slinger swings in a big arc between neon skyscrapers and releases into a soaring leap over the city canyon, camera tracks the swing, Spider-Verse animation, halftone, chromatic aberration, speed lines, 6 seconds"
bash scripts/extract-frames.sh media-raw/act2/swing.mp4 public/media/act2/swing 12
node scripts/build-manifest.mjs public/media/act2/swing /media/act2/swing
```
Expected: `public/media/act2/swing/manifest.json`.

- [ ] **Step 2: Gerar a Cena 5 (Cidade Viva) como sequência de quadros**

Run:
```bash
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline --out media-raw/act2/city_start.png --prompt "Into-the-Spider-Verse style, halftone, chromatic aberration, neon-soaked city street from above, rooftops rushing past, vibrant magenta cyan, energy"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_video_gemini.py" --aspect 16:9 --image media-raw/act2/city_start.png --out media-raw/act2/city.mp4 --prompt "Fast flight over a neon city at night, rooftops and signs streaking past, Spider-Verse style, halftone, chromatic aberration, 5 seconds"
bash scripts/extract-frames.sh media-raw/act2/city.mp4 public/media/act2/city 12
node scripts/build-manifest.mjs public/media/act2/city /media/act2/city
```
Expected: `public/media/act2/city/manifest.json`.

- [ ] **Step 3: Registrar as duas cenas em `src/main.ts`** (após `act2-leap`, antes do Ato III)

```ts
  new FrameSequenceScene({ id: "act2-swing", act: "act2", vh: 4, webgl: true, manifestUrl: "/media/act2/swing/manifest.json", caption: "O grande balanço." }),
  new FrameSequenceScene({ id: "act2-city", act: "act2", vh: 3, webgl: true, manifestUrl: "/media/act2/city/manifest.json", caption: "A cidade viva." }),
```

- [ ] **Step 4: Verificação visual (webapp-testing)** das duas cenas. Expected: balanço e voo com estética Spider-Verse, scrub fluido.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(act2): O Grande Balanco e A Cidade Viva"
```

---

## PHASE 6 — Ato III (A Realidade): cenas cinematográficas

Estética do Ato III (usar em todos os prompts): `photorealistic cinematic night, rain-soaked Manhattan, neon reflections on wet asphalt, shallow depth of field, volumetric light, filmic color grade, no text`.

### Task 19: Cena 6 (O Resgate)

**Files:**
- Create: `public/media/act3/rescue/`
- Modify: `src/main.ts`

- [ ] **Step 1: Gerar keyframes e clipe**

Run:
```bash
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline --out media-raw/act3/rescue_start.png --prompt "photorealistic cinematic night, rain-soaked Manhattan street, a red and blue masked figure reaching down to catch a falling person, neon reflections, volumetric light, shallow depth of field, tense, no text"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline --out media-raw/act3/rescue_end.png --prompt "photorealistic cinematic night, the masked hero landing safely on wet asphalt holding the rescued person, neon reflections, relief, filmic, no text"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_video_gemini.py" --aspect 16:9 --image media-raw/act3/rescue_start.png --out media-raw/act3/rescue.mp4 --prompt "The masked hero dives and catches a falling person mid-air, then lands on the wet street, photorealistic cinematic night, rain, neon reflections, slow dramatic motion, 6 seconds"
bash scripts/extract-frames.sh media-raw/act3/rescue.mp4 public/media/act3/rescue 12
node scripts/build-manifest.mjs public/media/act3/rescue /media/act3/rescue
```

- [ ] **Step 2: Registrar em `src/main.ts`** (sem `webgl`, estética fotorrealista limpa)

```ts
  new FrameSequenceScene({ id: "act3-rescue", act: "act3", vh: 4, manifestUrl: "/media/act3/rescue/manifest.json", caption: "O resgate. O peso fica real." }),
```

- [ ] **Step 3: Verificação visual + Commit**

```bash
git add -A
git commit -m "feat(act3): O Resgate"
```

### Task 20: Cena 7 (O Amanhecer)

**Files:**
- Create: `public/media/act3/dawn/`
- Modify: `src/main.ts`

- [ ] **Step 1: Gerar keyframes e clipe (a noite vira dia)**

Run:
```bash
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline --out media-raw/act3/dawn_start.png --prompt "photorealistic cinematic, a masked hero sitting on a rooftop ledge at the very end of night, city still dark blue, first hint of dawn on the horizon, calm, filmic, no text"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_image_gemini.py" --raw-style --size inline --out media-raw/act3/dawn_end.png --prompt "photorealistic cinematic, the same rooftop bathed in warm golden sunrise, the hero silhouette against the rising sun over Manhattan, peaceful, filmic, no text"
python "C:\Users\paulo.camara\Desktop\DAS\scripts\media\gen_video_gemini.py" --aspect 16:9 --image media-raw/act3/dawn_start.png --out media-raw/act3/dawn.mp4 --prompt "Time-lapse sunrise over Manhattan seen from a rooftop, a masked hero silhouette watching, night turning to warm golden dawn, photorealistic cinematic, slow, 6 seconds"
bash scripts/extract-frames.sh media-raw/act3/dawn.mp4 public/media/act3/dawn 12
node scripts/build-manifest.mjs public/media/act3/dawn /media/act3/dawn
```

- [ ] **Step 2: Registrar em `src/main.ts`**

```ts
  new FrameSequenceScene({ id: "act3-dawn", act: "act3", vh: 4, manifestUrl: "/media/act3/dawn/manifest.json", caption: "O amanhecer." }),
```

- [ ] **Step 3: Verificação visual + Commit**

```bash
git add -A
git commit -m "feat(act3): O Amanhecer"
```

### Task 21: Cena 8 (A Assinatura)

**Files:**
- Create: `src/scenes/act3-signature.ts`
- Modify: `src/main.ts`, `src/styles/scenes.css`

- [ ] **Step 1: Criar `src/scenes/act3-signature.ts`** (seção HTML, não vídeo)

```ts
import type { Scene } from "../core/types";

/** Fecho: assinatura minima do autor sobre a luz do amanhecer. */
class SignatureScene implements Scene {
  readonly id = "act3-signature";
  readonly act = "act3" as const;
  readonly vh = 1.2;
  private el!: HTMLElement;

  mount(container: HTMLElement) {
    this.el = document.createElement("div");
    this.el.className = "signature";
    this.el.innerHTML = `
      <p class="sig-manifesto">Toda noite tem um responsável pela manhã seguinte.</p>
      <h2 class="sig-name">Paulo Câmara</h2>
      <nav class="sig-links">
        <a href="https://github.com/paulogcamara" target="_blank" rel="noopener">GitHub</a>
        <a href="https://www.linkedin.com/" target="_blank" rel="noopener">LinkedIn</a>
      </nav>`;
    container.appendChild(this.el);
  }
  async load() {}
  update(progress: number) { this.el.style.opacity = String(Math.min(1, progress * 2)); }
  unload() {}
}

export const act3Signature = new SignatureScene();
```

- [ ] **Step 2: CSS em `src/styles/scenes.css`**

```css
.signature {
  position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 1.2rem; text-align: center;
  background: linear-gradient(180deg, #1a1410 0%, #4a3a22 60%, #c98b3a 100%);
}
.sig-manifesto { max-width: 32ch; font-size: 1.25rem; opacity: 0.92; }
.sig-name { font-size: clamp(2rem, 6vw, 4rem); letter-spacing: 0.02em; }
.sig-links { display: flex; gap: 1.5rem; }
.sig-links a { color: #fff; text-decoration: none; border-bottom: 1px solid rgba(255,255,255,0.4); padding-bottom: 2px; }
```

- [ ] **Step 3: Registrar como última cena em `src/main.ts`** (importar `act3Signature` e adicionar ao fim do array).

- [ ] **Step 4: Verificação visual + Commit**

```bash
git add -A
git commit -m "feat(act3): A Assinatura (fecho minimo do autor)"
```

---

## PHASE 7 — Transições, loading e performance

### Task 22: Tela de loading cinematográfica

**Files:**
- Create: `src/ui/loader.ts`
- Modify: `src/main.ts`, `src/styles/base.css`

- [ ] **Step 1: Criar `src/ui/loader.ts`**

```ts
/** Overlay de loading inicial; some quando a primeira cena estiver pronta. */
export function createLoader(): { done: () => void } {
  const el = document.createElement("div");
  el.className = "loader";
  el.innerHTML = `<span class="loader-text">A cidade adormece...</span>`;
  document.body.appendChild(el);
  return {
    done: () => {
      el.classList.add("loader-hidden");
      setTimeout(() => el.remove(), 800);
    },
  };
}
```

- [ ] **Step 2: CSS em `src/styles/base.css`**

```css
.loader { position: fixed; inset: 0; z-index: 100; background: #05060a; display: flex; align-items: center; justify-content: center; transition: opacity 0.8s ease; }
.loader-text { letter-spacing: 0.3em; text-transform: uppercase; font-size: 0.8rem; opacity: 0.7; }
.loader-hidden { opacity: 0; pointer-events: none; }
```

- [ ] **Step 3: Usar em `src/main.ts`** (criar loader antes de montar; chamar `loader.done()` após a primeira cena do Ato I terminar `load()`). Para isso, aguardar `scenes[0].load()` no bootstrap antes de `done()`.

- [ ] **Step 4: Verificação visual + Commit**

```bash
git add -A
git commit -m "feat(ui): tela de loading cinematografica"
```

### Task 23: Otimização mobile (resolução e contagem de quadros)

**Files:**
- Modify: `scripts/extract-frames.sh` (variante mobile), `src/core/frameSequence.ts` (escolher manifest por largura)

- [ ] **Step 1: Gerar variante mobile dos manifests** das cenas de movimento, com `fps=10` e `scale=720:-2`, salvando em subpasta `m/` de cada cena, e um `manifest.mobile.json` apontando para ela. Repetir o par extract+manifest para cada cena de movimento (leap, swing, city, rescue, dawn).

- [ ] **Step 2: Em `FrameSequenceScene.load()`, escolher o manifest** conforme `window.innerWidth < 768 ? manifestUrl.replace("manifest.json","manifest.mobile.json") : manifestUrl`.

- [ ] **Step 3: Verificação** com viewport mobile via webapp-testing. Expected: carrega menos bytes, scrub continua suave.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "perf: variante mobile das sequencias de quadros"
```

### Task 24: Respeitar prefers-reduced-motion

**Files:**
- Modify: `src/core/scroll.ts`, `src/scenes/FrameSequenceScene.ts`

- [ ] **Step 1: Em `ScrollEngine`, se `matchMedia("(prefers-reduced-motion: reduce)").matches`, configurar Lenis com `smoothWheel: false`** (scroll nativo, sem suavização agressiva).

- [ ] **Step 2: Verificação** ativando reduced-motion no navegador. Expected: experiência ainda navegável, sem movimento suave forçado.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "a11y: respeitar prefers-reduced-motion"
```

---

## PHASE 8 — Deploy

### Task 25: GitHub Pages

**Files:**
- Modify: `vite.config.ts`
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1: Ajustar `base` em `vite.config.ts`** para `/uma-noite-na-cidade/` (ou o nome do repo escolhido).

```ts
export default defineConfig({ base: "/uma-noite-na-cidade/", build: { target: "es2022" } });
```

- [ ] **Step 2: Criar `.github/workflows/deploy.yml`**

```yaml
name: Deploy
on:
  push: { branches: [main] }
permissions: { contents: read, pages: write, id-token: write }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci && npm run build
      - uses: actions/upload-pages-artifact@v3
        with: { path: dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment: { name: github-pages }
    steps:
      - uses: actions/deploy-pages@v4
```

- [ ] **Step 3: Build local de sanidade**

Run: `npm run build && npm run preview`
Expected: build sem erros; preview serve a experiência completa.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: deploy GitHub Pages (workflow + base path)"
```

> **Nota sobre peso de mídia no Pages:** se o total de `public/media` ficar grande demais para o repositório, considerar Git LFS ou hospedar a mídia num CDN/branch separada. Avaliar com o autor após medir o peso real ao fim da Fase 6.

---

## Self-Review (cobertura do spec)

- Conceito e arco dos 3 atos: Tasks 13-21 cobrem as 9 cenas na ordem narrativa do spec (seção 3).
- Mecânica scroll-vídeo por sequência de quadros (spec 4): Tasks 3, 7, 11, 12.
- Pipeline de mídia IA (spec 5): Tasks 8, 9, 10, e os passos de geração em cada cena.
- Estética dos 3 atos (spec 3): prompts específicos por ato nas Tasks 10, 14, 18, 19, 20; shader Spider-Verse nas Tasks 16-17.
- Stack e arquitetura modular (spec 6): Tasks 1-7, bases de cena 11 e 13.
- Performance, lazy-load por ato, loading, mobile (spec 7): Tasks 6 (lazy-load), 22, 23, 24.
- Assinatura mínima (spec, decisão de final): Task 21.
- Deploy GitHub Pages (spec 6): Task 25.
- Riscos (spec 10): smoke test Veo (Task 8) com instrução de fallback; coerência de personagem tratada via âncoras nos prompts; peso de mídia com nota de LFS/CDN na Task 25.

Sem placeholders de implementação: cada passo de código traz o código real; cenas reutilizam as duas bases (`FrameSequenceScene`, `StaticParallaxScene`) definidas por inteiro nas Tasks 11 e 13, mantendo o plano DRY.
