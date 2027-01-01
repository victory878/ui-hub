import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // 相对 base：站点可部署在任意子路径（GitHub Pages /ui-hub/、自建 nginx 子目录）
  base: "./",
  plugins: [react()],
  server: { port: 5175, open: false },
  build: { outDir: "dist" },
});
