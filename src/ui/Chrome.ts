import type { FrameInfo } from "../core/sceneManager";
import type { Act } from "../core/types";

const ACT_LABEL: Record<Act, { num: string; name: string }> = {
  act1: { num: "Ato I", name: "O Mito" },
  act2: { num: "Ato II", name: "A Adrenalina" },
  act3: { num: "Ato III", name: "A Realidade" },
};

function lerpColor(a: number[], b: number[], t: number): string {
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/**
 * Chrome do site: marca fixa, rotulo do ato atual, trilho de progresso (noite -> amanhecer),
 * dica de scroll inicial e cartao de titulo ao entrar em cada ato.
 */
export class Chrome {
  private wordmark: HTMLElement;
  private actLabel: HTMLElement;
  private railFill: HTMLElement;
  private hint: HTMLElement;
  private actCard: HTMLElement;
  private actCardNum: HTMLElement;
  private actCardName: HTMLElement;

  constructor(parent: HTMLElement) {
    const el = document.createElement("div");
    el.className = "chrome";
    el.innerHTML = `
      <header class="chrome-top">
        <span class="wordmark">Uma Noite na Cidade</span>
        <span class="act-label"></span>
      </header>
      <div class="progress-rail"><div class="progress-fill"></div></div>
      <div class="scroll-hint"><span>role para atravessar a noite</span><div class="scroll-arrow"></div></div>
      <div class="act-card">
        <span class="act-card-num"></span>
        <span class="act-card-name"></span>
      </div>`;
    parent.appendChild(el);
    this.wordmark = el.querySelector(".wordmark")!;
    this.actLabel = el.querySelector(".act-label")!;
    this.railFill = el.querySelector(".progress-fill")!;
    this.hint = el.querySelector(".scroll-hint")!;
    this.actCard = el.querySelector(".act-card")!;
    this.actCardNum = el.querySelector(".act-card-num")!;
    this.actCardName = el.querySelector(".act-card-name")!;
    void this.wordmark;
  }

  update(info: FrameInfo) {
    const label = ACT_LABEL[info.act];
    // rotulo do ato (persistente, discreto)
    this.actLabel.textContent = `${label.num} · ${label.name}`;

    // trilho de progresso: altura + cor noite -> amanhecer
    const night = [42, 74, 138];
    const dawn = [201, 139, 58];
    this.railFill.style.height = `${info.globalProgress * 100}%`;
    this.railFill.style.background = lerpColor(night, dawn, info.globalProgress);

    // dica de scroll: some apos o inicio
    this.hint.style.opacity = info.globalProgress < 0.015 ? "1" : "0";

    // cartao de titulo do ato: aparece ao entrar no ato (primeira cena), 0 -> 1 -> 0
    if (info.isActStart && info.activeProgress < 0.5) {
      const a = Math.sin((info.activeProgress / 0.5) * Math.PI);
      this.actCard.style.opacity = String(a);
      this.actCardNum.textContent = label.num;
      this.actCardName.textContent = label.name;
    } else {
      this.actCard.style.opacity = "0";
    }
  }
}
