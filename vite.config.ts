import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { capsuleApiPlugin } from "./server/vite-plugin.js";

export default defineConfig({
  plugins: [react(), capsuleApiPlugin()],
  build: {
    target: "es2022",
  },
});
