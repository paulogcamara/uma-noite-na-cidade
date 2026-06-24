import type { Scene } from "../core/types";
import { asset } from "../core/asset";

/**
 * Fecho: o nome do autor pendurado por teias na estetica Aranhaverso, balancando como
 * um pendulo. Mesma fonte de impacto (Anton) do restante do site.
 */
export class SignatureScene implements Scene {
  readonly id = "act3-signature";
  readonly act = "act3" as const;
  readonly vh = 1.6;
  private el!: HTMLElement;

  mount(container: HTMLElement) {
    this.el = document.createElement("div");
    this.el.className = "signature";
    this.el.style.backgroundImage = `url(${asset("media/act3/signature_bg.png")})`;
    this.el.innerHTML = `
      <div class="hang">
        <svg class="webs" viewBox="0 0 360 320" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
          <g class="web-strands">
            <path d="M120 0 C128 110 150 210 168 300" />
            <path d="M240 0 C232 110 210 210 192 300" />
            <path d="M120 60 L240 78" />
            <path d="M124 130 L236 150" />
            <path d="M138 210 L222 224" />
            <circle cx="120" cy="0" r="3.5" />
            <circle cx="240" cy="0" r="3.5" />
          </g>
        </svg>
        <h2 class="sig-name">Paulo Câmara</h2>
      </div>
      <div class="sig-foot">
        <p class="sig-manifesto">Toda noite tem alguém responsável pela manhã seguinte.</p>
        <nav class="sig-links">
          <a href="https://github.com/paulogcamara" target="_blank" rel="noopener">GitHub</a>
          <a href="https://www.linkedin.com/" target="_blank" rel="noopener">LinkedIn</a>
        </nav>
      </div>`;
    container.appendChild(this.el);
  }

  async load() {}

  update(progress: number) {
    this.el.style.opacity = String(Math.min(1, progress * 2.5));
  }

  unload() {}
}
