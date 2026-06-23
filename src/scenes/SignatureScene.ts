import type { Scene } from "../core/types";

/** Fecho: assinatura minima do autor sobre a luz do amanhecer. */
export class SignatureScene implements Scene {
  readonly id = "act3-signature";
  readonly act = "act3" as const;
  readonly vh = 1.4;
  private el!: HTMLElement;

  mount(container: HTMLElement) {
    this.el = document.createElement("div");
    this.el.className = "signature";
    this.el.innerHTML = `
      <p class="sig-manifesto">Toda noite tem alguém responsável pela manhã seguinte.</p>
      <h2 class="sig-name">Paulo Câmara</h2>
      <nav class="sig-links">
        <a href="https://github.com/paulogcamara" target="_blank" rel="noopener">GitHub</a>
        <a href="https://www.linkedin.com/" target="_blank" rel="noopener">LinkedIn</a>
      </nav>`;
    container.appendChild(this.el);
  }
  async load() {}
  update(progress: number) {
    this.el.style.opacity = String(Math.min(1, progress * 2.5));
  }
  unload() {}
}
