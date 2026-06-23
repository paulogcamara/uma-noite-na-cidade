import Lenis from "lenis";
/** Inicializa o scroll suave e transmite a posicao a cada frame. */
export class ScrollEngine {
    lenis;
    listeners = new Set();
    constructor() {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        this.lenis = new Lenis({ lerp: reduced ? 1 : 0.1, smoothWheel: !reduced });
        const raf = (time) => {
            this.lenis.raf(time);
            this.emit();
            requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
    }
    emit() {
        const scrollY = this.lenis.scroll;
        const limit = this.lenis.limit;
        for (const l of this.listeners)
            l(scrollY, limit);
    }
    onScroll(l) {
        this.listeners.add(l);
        return () => this.listeners.delete(l);
    }
}
