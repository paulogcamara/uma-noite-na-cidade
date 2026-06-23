import { frameIndexForProgress } from "./math";
/** Desenha a sequencia de quadros num canvas, escolhendo o quadro pelo progresso. */
export class FrameSequencePlayer {
    manifest;
    canvas;
    ctx;
    images = [];
    loaded = false;
    current = -1;
    lastProgress = 0;
    constructor(manifest) {
        this.manifest = manifest;
        this.canvas = document.createElement("canvas");
        this.canvas.className = "frame-canvas";
        this.ctx = this.canvas.getContext("2d", { alpha: false });
    }
    get element() { return this.canvas; }
    async load() {
        const loaders = this.manifest.frames.map((name) => {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => reject(new Error(`falha no quadro ${name}`));
                img.src = `${this.manifest.base}/${name}`;
            });
        });
        this.images = await Promise.all(loaders);
        this.loaded = true;
        this.resize();
        this.draw(0);
    }
    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = window.innerWidth * dpr;
        this.canvas.height = window.innerHeight * dpr;
        this.canvas.style.width = "100vw";
        this.canvas.style.height = "100vh";
        if (this.loaded) {
            this.current = -1;
            this.draw(this.lastProgress);
        }
    }
    draw(progress) {
        this.lastProgress = progress;
        if (!this.loaded)
            return;
        const idx = frameIndexForProgress(progress, this.images.length);
        if (idx === this.current)
            return;
        this.current = idx;
        const img = this.images[idx];
        // cover: preenche a tela mantendo proporcao
        const cw = this.canvas.width, ch = this.canvas.height;
        const ir = img.width / img.height, cr = cw / ch;
        let dw = cw, dh = ch, dx = 0, dy = 0;
        if (ir > cr) {
            dh = ch;
            dw = ch * ir;
            dx = (cw - dw) / 2;
        }
        else {
            dw = cw;
            dh = cw / ir;
            dy = (ch - dh) / 2;
        }
        this.ctx.drawImage(img, dx, dy, dw, dh);
    }
    dispose() { this.images = []; this.loaded = false; }
}
