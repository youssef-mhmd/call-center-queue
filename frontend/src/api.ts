// How the page talks to the Python code. There are two ways:
//   - `uv run main.py`: the FastAPI server in app/main.py, over /api/...
//   - GitHub Pages (built with `npm run build:pages`): Python runs in the
//     browser with Pyodide, see pyodideBackend.ts
// Both run the same functions from app/actions.py and return the same JSON.

export const IN_BROWSER = import.meta.env.VITE_BACKEND === "pyodide";

export type CallInfo = {
  id: number;
  caller: string;
  arrived_at: number;
  wait_seconds: number;
};

export type QueueState = {
  now: number;
  size: number;
  calls: CallInfo[]; // traversal of the linked list, head first
  head_wait_seconds: number | null;
  answered_count: number;
  last_answered: { id: number; caller: string; waited_seconds: number } | null;
};

export type OperationResult = {
  operation: string;
  state: QueueState;
};

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail ?? res.statusText);
  return data as T;
}

const server = {
  state: () => request<QueueState>("GET", "/api/state"),
  newCall: (caller: string) => request<OperationResult>("POST", "/api/calls", { caller }),
  answer: () => request<OperationResult>("POST", "/api/answer"),
  waitTime: () =>
    request<{ operation: string; wait_seconds: number | null }>("GET", "/api/wait-time"),
  reset: () => request<OperationResult>("POST", "/api/reset"),
};

// loaded only in the Pages build, so the local page doesn't carry Pyodide
const py = <T>(action: string, caller = "") =>
  import("./pyodideBackend").then((m) => m.run<T>(action, caller));

const browser: typeof server = {
  state: () => py<QueueState>("state"),
  newCall: (caller: string) => py<OperationResult>("new_call", caller),
  answer: () => py<OperationResult>("answer"),
  waitTime: () => py<{ operation: string; wait_seconds: number | null }>("wait_time"),
  reset: () => py<OperationResult>("reset"),
};

export const api = IN_BROWSER ? browser : server;

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return "–";
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

export function ticket(id: number): string {
  return `#${String(id).padStart(3, "0")}`;
}
