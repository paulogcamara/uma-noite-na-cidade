import "./styles/base.css";
import { ScrollEngine } from "./core/scroll";
import { SceneManager } from "./core/sceneManager";
import type { Scene, Act } from "./core/types";

// Placeholder de andaime: prova o motor de scroll + gerenciador de cenas SEM depender
// de midia (que entra nas Fases 4 a 6). Cada cena real substitui um destes blocos.
class PlaceholderScene implements Scene {
  private el!: HTMLElement;
  constructor(
    readonly id: string,
    readonly act: Act,
    readonly vh: number,
    private label: string,
    private from: string,
    private to: string,
  ) {}
  mount(container: HTMLElement) {
    this.el = document.createElement("div");
    this.el.className = "parallax-holder";
    this.el.style.background = `linear-gradient(180deg, ${this.from}, ${this.to})`;
    this.el.style.display = "flex";
    this.el.style.alignItems = "center";
    this.el.style.justifyContent = "center";
    this.el.innerHTML = `<span style="opacity:.6;letter-spacing:.2em">${this.label}</span>`;
    container.appendChild(this.el);
  }
  async load() {}
  update(progress: number) {
    this.el.style.filter = `brightness(${0.7 + progress * 0.6})`;
  }
  unload() {}
}

const app = document.querySelector<HTMLDivElement>("#app")!;

const scenes: Scene[] = [
  new PlaceholderScene("act1-intro", "act1", 1.5, "Uma noite na cidade", "#05060a", "#1a0608"),
  new PlaceholderScene("act1-rooftop", "act1", 2, "O Mito", "#1a0608", "#3a0d12"),
  new PlaceholderScene("act2-leap", "act2", 3, "A Adrenalina", "#3a0d12", "#0d2b3a"),
  new PlaceholderScene("act3-dawn", "act3", 2, "A Realidade", "#0d2b3a", "#c98b3a"),
];

const manager = new SceneManager(scenes, app);
manager.mount();

const engine = new ScrollEngine();
engine.onScroll((y) => manager.update(y));
