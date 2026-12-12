// GitHub Pages version: no server, so Python runs in the browser with Pyodide.
// The .py files below are the same ones `uv run main.py` uses. Vite copies
// their text into the page when it builds, so they never drift apart.
import { loadPyodide } from "pyodide";

import dsInit from "../../data_structures/__init__.py?raw";
import linkedList from "../../data_structures/linked_list.py?raw";
import linkedQueue from "../../data_structures/linked_queue.py?raw";
import appInit from "../../app/__init__.py?raw";
import callCenter from "../../app/call_center.py?raw";
import actions from "../../app/actions.py?raw";
import browser from "../../app/browser.py?raw";

const FILES: Record<string, string> = {
  "data_structures/__init__.py": dsInit,
  "data_structures/linked_list.py": linkedList,
  "data_structures/linked_queue.py": linkedQueue,
  "app/__init__.py": appInit,
  "app/call_center.py": callCenter,
  "app/actions.py": actions,
  "app/browser.py": browser,
};

type RunFn = (action: string, caller?: string) => string;

let ready: Promise<RunFn> | null = null;

async function start(): Promise<RunFn> {
  // Pyodide's own files are served from this site (see vite.config.ts)
  const indexURL = new URL(`${import.meta.env.BASE_URL}pyodide/`, window.location.href).href;
  const py = await loadPyodide({ indexURL });
  py.FS.mkdirTree("/home/pyodide/data_structures");
  py.FS.mkdirTree("/home/pyodide/app");
  for (const [path, text] of Object.entries(FILES)) {
    py.FS.writeFile(`/home/pyodide/${path}`, text);
  }
  const module = py.pyimport("app.browser");
  return (action, caller = "") => module.run(action, caller);
}

export async function run<T>(action: string, caller = ""): Promise<T> {
  ready ??= start();
  const result = JSON.parse((await ready)(action, caller));
  if (result.error) throw new Error(result.error);
  return result as T;
}
