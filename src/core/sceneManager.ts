import type { Scene, Act } from "./types";
import { sceneProgress, clamp01 } from "./math";

export interface SceneRange { id: string; start: number; end: number; }

/** Informacao por frame para a camada de interface (narracao, chrome). */
export interface FrameInfo {
  activeIndex: number;
  activeProgress: number;
  globalProgress: number;
  act: Act;
  isActStart: boolean;
  scene: Scene;
}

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
  /** indice da primeira cena de cada ato (para os cartoes de titulo) */
  private actStarts = new Set<number>();
  /** callback por frame para a camada de interface */
  onFrame: ((info: FrameInfo) => void) | null = null;

  constructor(private scenes: Scene[], private container: HTMLElement) {
    const seen = new Set<Act>();
    this.scenes.forEach((s, i) => {
      if (!seen.has(s.act)) { seen.add(s.act); this.actStarts.add(i); }
    });
  }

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
    const center = scrollY + window.innerHeight * 0.5;
    let activeIndex = 0;
    for (let i = 0; i < this.scenes.length; i++) {
      const scene = this.scenes[i];
      const range = this.ranges[i];
      const p = sceneProgress(scrollY, range.start, range.end);
      // pre-carrega o ato quando o usuario esta a menos de 1.5 viewport de distancia
      const near = scrollY > range.start - window.innerHeight * 1.5 && scrollY < range.end + window.innerHeight;
      if (near && !this.loadedActs.has(scene.act)) {
        this.preload(scene.act).catch((e) => console.error(`falha ao carregar ${scene.act}`, e));
      }
      scene.update(p);
      if (center >= range.start && center < range.end) activeIndex = i;
    }

    if (this.onFrame) {
      const range = this.ranges[activeIndex];
      const scene = this.scenes[activeIndex];
      const total = this.ranges[this.ranges.length - 1].end - window.innerHeight;
      this.onFrame({
        activeIndex,
        activeProgress: sceneProgress(scrollY, range.start, range.end),
        globalProgress: total > 0 ? clamp01(scrollY / total) : 0,
        act: scene.act,
        isActStart: this.actStarts.has(activeIndex),
        scene,
      });
    }
  }

  /** carrega (uma unica vez) todas as cenas de um ato; pode ser chamado manualmente */
  async preload(act: Act): Promise<void> {
    if (this.loadedActs.has(act)) return;
    this.loadedActs.add(act);
    await Promise.all(this.scenes.filter((s) => s.act === act).map((s) => s.load()));
  }
}
