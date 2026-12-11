import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The built files go into app/static, which FastAPI serves.
// That build is committed, so `uv run main.py` works without Node.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "../app/static",
    emptyOutDir: true,
  },
  server: {
    // `npm run dev` forwards API calls to the Python server on port 8001
    proxy: { "/api": "http://127.0.0.1:8001" },
  },
});
