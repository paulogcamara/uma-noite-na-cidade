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
      // pre-carrega o ato quando o usuario esta a menos de 1.5 viewport de distancia
      const near = scrollY > range.start - window.innerHeight * 1.5 && scrollY < range.end + window.innerHeight;
      if (near && !this.loadedActs.has(scene.act)) {
        this.preload(scene.act).catch((e) => console.error(`falha ao carregar ${scene.act}`, e));
      }
      scene.update(p);
    }
  }

  /** carrega (uma unica vez) todas as cenas de um ato; pode ser chamado manualmente */
  async preload(act: Act): Promise<void> {
    if (this.loadedActs.has(act)) return;
    this.loadedActs.add(act);
    await Promise.all(this.scenes.filter((s) => s.act === act).map((s) => s.load()));
  }
}
