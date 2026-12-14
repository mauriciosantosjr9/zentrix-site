import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({ plugins: [react()], build: { modulePreload: { polyfill: false }, rollupOptions: { input: { site: "index.html", historia: "historia/index.html", vitrine: "vitrine/index.html" } } } });
