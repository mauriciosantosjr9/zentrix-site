import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({ plugins: [react()], build: { modulePreload: { polyfill: false }, rollupOptions: { input: ["index.html", "site.html", "busto/index.html"] } } });
