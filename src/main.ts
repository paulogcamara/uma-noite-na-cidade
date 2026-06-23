import "./styles/base.css";
import { ScrollEngine } from "./core/scroll";
import { SceneManager } from "./core/sceneManager";
import { storyboard } from "./scenes/storyboard";
import { createLoader } from "./ui/loader";

const app = document.querySelector<HTMLDivElement>("#app")!;
const loader = createLoader();

const manager = new SceneManager(storyboard, app);
manager.mount();

// pre-carrega o Ato I antes de revelar a experiencia
await manager.preload("act1");
loader.done();

const engine = new ScrollEngine();
engine.onScroll((y) => manager.update(y));
