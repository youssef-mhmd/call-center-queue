// Small client for the FastAPI server in app/main.py.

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

export const api = {
  state: () => request<QueueState>("GET", "/api/state"),
  newCall: (caller: string) => request<OperationResult>("POST", "/api/calls", { caller }),
  answer: () => request<OperationResult>("POST", "/api/answer"),
  waitTime: () =>
    request<{ operation: string; wait_seconds: number | null }>("GET", "/api/wait-time"),
  reset: () => request<OperationResult>("POST", "/api/reset"),
};

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return "–";
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

export function ticket(id: number): string {
  return `#${String(id).padStart(3, "0")}`;
}
