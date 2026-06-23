import { defineConfig } from "vite";

// base sera ajustada no deploy (Task 25) para o nome do repo no GitHub Pages
export default defineConfig({
  base: "./",
  build: { target: "es2022" },
});
