import "./styles/base.css";
import { ScrollEngine } from "./core/scroll";
import { SceneManager } from "./core/sceneManager";
import { storyboard } from "./scenes/storyboard";
import { createLoader } from "./ui/loader";
import { Narrator } from "./ui/Narrator";
import { Chrome } from "./ui/Chrome";

const app = document.querySelector<HTMLDivElement>("#app")!;
const loader = createLoader();

// camada de interface fixa, por cima do video de fundo
const ui = document.createElement("div");
ui.className = "ui-layer";
document.body.appendChild(ui);
const narrator = new Narrator(ui);
const chrome = new Chrome(ui);

const manager = new SceneManager(storyboard, app);
manager.mount();
manager.onFrame = (info) => {
  narrator.update(info.scene.id, info.scene.narration, info.activeProgress);
  chrome.update(info);
};

// pre-carrega o Ato I antes de revelar a experiencia
await manager.preload("act1");
loader.done();

const engine = new ScrollEngine();
engine.onScroll((y) => manager.update(y));
