import { mapRange } from "../core/math";
/** Cena estatica com camadas de imagem que deslizam em parallax conforme o progresso. */
export class StaticParallaxScene {
    id;
    act;
    vh;
    cfg;
    els = [];
    holder;
    constructor(cfg) { this.id = cfg.id; this.act = cfg.act; this.vh = cfg.vh; this.cfg = cfg; }
    mount(container) {
        this.holder = document.createElement("div");
        this.holder.className = "parallax-holder";
        container.appendChild(this.holder);
        if (this.cfg.caption) {
            const cap = document.createElement("p");
            cap.className = "scene-caption";
            cap.textContent = this.cfg.caption;
            container.appendChild(cap);
        }
    }
    async load() {
        await Promise.all(this.cfg.layers.map((layer) => new Promise((resolve) => {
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
    update(progress) {
        for (const img of this.els) {
            const depth = Number(img.dataset.depth);
            const shift = mapRange(progress, 0, 1, 0, -12 * depth); // camadas frontais movem mais
            img.style.transform = `translate3d(0, ${shift}vh, 0) scale(1.15)`;
        }
    }
    unload() { this.els = []; this.holder.innerHTML = ""; }
}
