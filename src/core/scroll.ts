import Lenis from "lenis";

export type ScrollListener = (scrollY: number, limit: number) => void;

/** Inicializa o scroll suave e transmite a posicao a cada frame. */
export class ScrollEngine {
  private lenis: Lenis;
  private listeners = new Set<ScrollListener>();

  constructor() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.lenis = new Lenis({ lerp: reduced ? 1 : 0.1, smoothWheel: !reduced });
    const raf = (time: number) => {
      this.lenis.raf(time);
      this.emit();
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  private emit() {
    const scrollY = this.lenis.scroll;
    const limit = this.lenis.limit;
    for (const l of this.listeners) l(scrollY, limit);
  }

  onScroll(l: ScrollListener): () => void {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }
}
