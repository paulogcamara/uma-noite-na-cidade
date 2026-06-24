import type { Scene, Act, FrameManifest, Narration } from "../core/types";
import { FrameSequencePlayer } from "../core/frameSequence";
import { SpiderverseOverlay } from "../core/webglOverlay";
import { asset } from "../core/asset";

export interface FrameSceneConfig {
  id: string;
  act: Act;
  vh: number;
  manifestUrl: string;       // ex: /media/act2/leap/manifest.json
  narration?: Narration;     // texto exibido pela camada de UI
  webgl?: boolean;           // aplica o shader Spider-Verse (Ato II)
}

/** Cena de movimento: canvas fixo que faz scrub da sequencia de quadros pelo progresso. */
export class FrameSequenceScene implements Scene {
  readonly id: string;
  readonly act: Act;
  readonly vh: number;
  readonly narration?: Narration;
  private player?: FrameSequencePlayer;
  private overlay?: SpiderverseOverlay;
  private holder!: HTMLElement;
  private cfg: FrameSceneConfig;

  constructor(cfg: FrameSceneConfig) {
    this.id = cfg.id; this.act = cfg.act; this.vh = cfg.vh; this.narration = cfg.narration; this.cfg = cfg;
  }

  mount(container: HTMLElement) {
    this.holder = document.createElement("div");
    this.holder.className = "frame-holder";
    container.appendChild(this.holder);
  }

  async load() {
    const url = window.innerWidth < 768
      ? this.cfg.manifestUrl.replace("manifest.json", "manifest.mobile.json")
      : this.cfg.manifestUrl;
    const manifest: FrameManifest = await fetch(url)
      .then((r) => (r.ok ? r.json() : fetch(this.cfg.manifestUrl).then((r2) => r2.json())));
    // o base do manifest e absoluto ("/media/..."); respeita o base do Vite (GitHub Pages)
    manifest.base = asset(manifest.base);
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
