// Front end: calls the JSON API and draws the linked list.
// All queue logic lives in Python (data_structures/ and app/call_center.py).

let state = null;
let clockOffset = 0; // server time minus browser time, so wait times tick live

const $ = (id) => document.getElementById(id);

function formatSeconds(s) {
  if (s === null || s === undefined) return "-";
  s = Math.max(0, Math.floor(s));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

function serverNow() {
  return Date.now() / 1000 + clockOffset;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function render() {
  if (!state) return;
  const now = serverNow();

  $("size").textContent = state.size;
  $("answered").textContent = state.answered_count;
  $("head-wait").textContent = state.calls.length ? formatSeconds(now - state.calls[0].arrived_at) : "-";
  $("last").textContent = state.last_answered
    ? `#${state.last_answered.id} ${state.last_answered.caller}, waited ${formatSeconds(state.last_answered.waited_seconds)}`
    : "-";

  const list = $("list");
  list.replaceChildren();

  if (state.calls.length === 0) {
    list.append(el("span", "pointer", "head = None, tail = None"));
    list.append(el("span", "empty", "  (empty queue)"));
    return;
  }

  state.calls.forEach((call, i) => {
    const isHead = i === 0;
    const isTail = i === state.calls.length - 1;

    const node = el("div", "node" + (isHead ? " head" : "") + (isTail ? " tail" : ""));
    if (isHead) node.append(el("span", "tag head", "HEAD"));
    if (isTail) node.append(el("span", "tag tail", "TAIL"));

    const data = el("div", "data");
    data.append(el("div", "id", `call #${call.id}`));
    data.append(el("div", "name", call.caller));
    data.append(el("div", "wait", `waiting ${formatSeconds(now - call.arrived_at)}`));
    node.append(data);
    node.append(el("div", "next", isTail ? "next: None" : "next"));

    list.append(node);
    list.append(el("span", "arrow", "→"));
  });
  list.append(el("span", "none", "None"));
}

function log(message, isError = false) {
  const item = el("li", isError ? "error" : "", message);
  $("log").prepend(item);
}

function setState(newState) {
  state = newState;
  clockOffset = state.now - Date.now() / 1000;
  render();
}

async function api(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || res.statusText);
  return data;
}

async function refresh() {
  setState(await api("GET", "/api/state"));
}

$("new-call-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const caller = $("caller").value;
  const data = await api("POST", "/api/calls", { caller });
  $("caller").value = "";
  log(data.operation);
  setState(data.state);
});

$("answer-btn").addEventListener("click", async () => {
  try {
    const data = await api("POST", "/api/answer");
    log(data.operation);
    setState(data.state);
  } catch (err) {
    log(`dequeue failed: ${err.message}`, true);
  }
});

$("wait-btn").addEventListener("click", async () => {
  const data = await api("GET", "/api/wait-time");
  log(data.operation);
  await refresh();
});

$("reset-btn").addEventListener("click", async () => {
  const data = await api("POST", "/api/reset");
  log(data.operation);
  setState(data.state);
});

refresh();
setInterval(render, 1000); // tick the wait times every second
