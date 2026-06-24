import { defineConfig } from "vite";

// base = nome do repo no GitHub Pages (https://paulogcamara.github.io/uma-noite-na-cidade/)
export default defineConfig({
  base: "/uma-noite-na-cidade/",
  build: { target: "es2022" },
});
