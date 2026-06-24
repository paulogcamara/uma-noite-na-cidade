import type { Narration } from "../core/types";

/**
 * Camada de narracao: texto da cena ativa, renderizado FORA do video (overlay fixo),
 * com boa legibilidade e animacao de entrada/saida conforme o progresso da cena.
 */
export class Narrator {
  private root: HTMLElement;
  private kickerEl: HTMLElement;
  private titleEl: HTMLElement;
  private bodyEl: HTMLElement;
  private currentId = "";

  constructor(parent: HTMLElement) {
    this.root = document.createElement("div");
    this.root.className = "narrator";
    this.root.innerHTML = `
      <div class="narrator-inner">
        <span class="narrator-kicker"></span>
        <h2 class="narrator-title"></h2>
        <p class="narrator-body"></p>
      </div>`;
    parent.appendChild(this.root);
    this.kickerEl = this.root.querySelector(".narrator-kicker")!;
    this.titleEl = this.root.querySelector(".narrator-title")!;
    this.bodyEl = this.root.querySelector(".narrator-body")!;
  }

  /** atualiza o texto (se a cena mudou) e a animacao (a cada frame) */
  update(sceneId: string, narration: Narration | undefined, progress: number) {
    if (!narration || (!narration.title && !narration.body && !narration.kicker)) {
      this.root.style.opacity = "0";
      return;
    }
    if (sceneId !== this.currentId) {
      this.currentId = sceneId;
      this.kickerEl.textContent = narration.kicker ?? "";
      this.titleEl.textContent = narration.title ?? "";
      this.bodyEl.textContent = narration.body ?? "";
      this.kickerEl.style.display = narration.kicker ? "" : "none";
      this.titleEl.style.display = narration.title ? "" : "none";
      this.bodyEl.style.display = narration.body ? "" : "none";
    }
    // entra em 0..0.18, segura, sai em 0.82..1
    let a: number;
    if (progress < 0.18) a = progress / 0.18;
    else if (progress > 0.82) a = (1 - progress) / 0.18;
    else a = 1;
    a = Math.max(0, Math.min(1, a));
    this.root.style.opacity = String(a);
    const y = (1 - a) * 24; // sobe ao aparecer
    this.root.style.transform = `translateY(${y}px)`;
  }
}
