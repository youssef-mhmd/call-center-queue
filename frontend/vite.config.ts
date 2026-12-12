import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Two builds from the same source:
//   npm run build        -> app/static, the page FastAPI serves (`uv run main.py`).
//                           That build is committed, so running it needs no Node.
//   npm run build:pages  -> frontend/dist, the GitHub Pages site. No server there,
//                           so the Python runs in the browser with Pyodide
//                           (VITE_BACKEND=pyodide comes from .env.pages).

// Pyodide's files, served from the site itself under pyodide/
const PYODIDE_FILES = [
  "pyodide.asm.mjs",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
];
const pyodideDir = dirname(createRequire(import.meta.url).resolve("pyodide/package.json"));

function servePyodide(): Plugin {
  return {
    name: "serve-pyodide",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = req.url?.split("?")[0].split("/pyodide/")[1];
        if (!name || !PYODIDE_FILES.includes(name)) return next();
        if (name.endsWith(".wasm")) res.setHeader("Content-Type", "application/wasm");
        if (name.endsWith(".mjs")) res.setHeader("Content-Type", "text/javascript");
        res.end(readFileSync(join(pyodideDir, name)));
      });
    },
    generateBundle() {
      for (const name of PYODIDE_FILES) {
        this.emitFile({ type: "asset", fileName: `pyodide/${name}`, source: readFileSync(join(pyodideDir, name)) });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const pages = mode === "pages";
  return {
    plugins: pages ? [react(), servePyodide()] : [react()],
    // GitHub Pages serves the site at https://youssef-mhmd.github.io/call-center-queue/
    base: pages ? "/call-center-queue/" : "/",
    optimizeDeps: { exclude: ["pyodide"] },
    build: {
      outDir: pages ? "dist" : "../app/static",
      emptyOutDir: true,
    },
    server: {
      // `npm run dev` forwards API calls to the Python server on port 8001
      proxy: { "/api": "http://127.0.0.1:8001" },
      // the page imports the .py files from data_structures/ and app/
      fs: { allow: [".."] },
    },
  };
});
