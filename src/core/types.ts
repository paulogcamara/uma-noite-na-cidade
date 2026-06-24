export type Act = "act1" | "act2" | "act3";

/** Texto de narracao exibido pela camada de interface (fora do video). */
export interface Narration {
  kicker?: string;
  title?: string;
  body?: string;
}

/** Cada cena ocupa uma faixa vertical e reage ao progresso normalizado [0..1]. */
export interface Scene {
  readonly id: string;
  readonly act: Act;
  /** altura da cena em multiplos de 100vh (define quanto scroll ela consome) */
  readonly vh: number;
  /** texto de narracao (renderizado pela camada de UI, nao dentro da cena) */
  readonly narration?: Narration;
  /** cria o DOM da cena dentro do container, mas NAO baixa assets pesados ainda */
  mount(container: HTMLElement): void;
  /** carrega assets pesados (chamado quando o ato entra na zona de pre-carga) */
  load(): Promise<void>;
  /** chamado a cada frame enquanto a cena esta visivel, com progresso [0..1] */
  update(progress: number): void;
  /** libera assets e remove listeners quando o ato sai de cena */
  unload(): void;
}

export interface FrameManifest {
  /** caminho base, ex: /media/act2/leap */
  base: string;
  /** nome dos arquivos em ordem, ex: ["0001.webp", ...] */
  frames: string[];
  width: number;
  height: number;
}
