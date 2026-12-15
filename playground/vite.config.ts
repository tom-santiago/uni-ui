import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Em dev, consome o código-fonte do core (sem precisar rebuildar o dist).
    alias: {
      "uni-ui-core": fileURLToPath(
        new URL("../packages/core/src/index.ts", import.meta.url),
      ),
    },
    // The library sources (../../packages/react/src) live outside the playground root and would
    // otherwise pick up the repo-root React install, creating two React copies
    // ("rendered more hooks" / null dispatcher crashes). Force a single copy.
    dedupe: ["react", "react-dom", "react/jsx-runtime"],
  },
});
