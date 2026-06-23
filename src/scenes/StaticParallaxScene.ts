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
      img.onerror = () => resolve();
      img.src = layer.src;
      this.holder.appendChild(img);
      this.els.push(img);
    })));
  }

  update(progress: number) {
    for (const img of this.els) {
      const depth = Number(img.dataset.depth);
      // Ken Burns: leve deslize vertical (camadas frontais movem mais) + zoom lento
      const shift = mapRange(progress, 0, 1, 4, -8) * (0.4 + depth);
      const scale = 1.14 + progress * 0.12;
      img.style.transform = `translate3d(0, ${shift}vh, 0) scale(${scale})`;
    }
  }

  unload() { this.els = []; this.holder.innerHTML = ""; }
}
