import type { Scene, Act, FrameManifest } from "../core/types";
import { FrameSequencePlayer } from "../core/frameSequence";
import { SpiderverseOverlay } from "../core/webglOverlay";

export interface FrameSceneConfig {
  id: string;
  act: Act;
  vh: number;
  manifestUrl: string;       // ex: /media/act2/leap/manifest.json
  caption?: string;          // microtexto PT-BR opcional
  webgl?: boolean;           // aplica o shader Spider-Verse (Ato II)
}

/** Cena de movimento: canvas fixo que faz scrub da sequencia de quadros pelo progresso. */
export class FrameSequenceScene implements Scene {
  readonly id: string;
  readonly act: Act;
  readonly vh: number;
  private player?: FrameSequencePlayer;
  private overlay?: SpiderverseOverlay;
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
    const url = window.innerWidth < 768
      ? this.cfg.manifestUrl.replace("manifest.json", "manifest.mobile.json")
      : this.cfg.manifestUrl;
    const manifest: FrameManifest = await fetch(url)
      .then((r) => (r.ok ? r.json() : fetch(this.cfg.manifestUrl).then((r2) => r2.json())));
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
    this.overlay?.dispose();
    this.player?.dispose();
    this.overlay = undefined;
    this.player = undefined;
  }
}
