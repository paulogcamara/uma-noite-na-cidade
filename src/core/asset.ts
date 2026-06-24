/**
 * Resolve um caminho de asset publico respeitando o base do Vite.
 * Em dev BASE_URL = "/"; no GitHub Pages = "/uma-noite-na-cidade/".
 * Recebe um caminho sem barra inicial (ex: "media/act2/leap/manifest.json").
 */
export function asset(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\//, "");
}
