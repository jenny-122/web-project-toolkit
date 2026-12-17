import { defineConfig } from "vite";

export default defineConfig({
  root: "examples/appearance-demo",
  base: "./",
  build: {
    outDir: "../../dist",
    emptyOutDir: true,
  },
});
