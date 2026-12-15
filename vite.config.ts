import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // screenshot tooling writes locked browser-profile files here; watching them crashes the dev server on Windows
    watch: { ignored: ["**/.taste-skill/**", "**/shots/**", "**/old-site/**", "**/dist/**"] },
  },
});
