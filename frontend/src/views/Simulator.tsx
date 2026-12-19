import { useEffect, useState } from "react";
import { Headphones, ListPlus, PhoneIncoming, RotateCcw, Timer } from "lucide-react";
import { api, formatDuration, IN_BROWSER, ticket, type QueueState } from "../api";
import { HIGHLIGHT, SNIPPETS, type SnippetKey } from "../code";
import { CodePanel } from "../components/CodePanel";
import { ListDiagram, type DiagramNode } from "../components/ListDiagram";

type LogEntry = { id: number; op: string; text: string; error?: boolean };

const EXAMPLE_NAMES = ["Amira Haddad", "Ben Okafor", "Chloe Martin", "Dan Ruiz", "Elif Kaya", "Farah Nasser"];

let logId = 0;

export function Simulator() {
  const [state, setState] = useState<QueueState | null>(null);
  const [offset, setOffset] = useState(0); // server clock minus browser clock
  const [, setTick] = useState(0);
  const [caller, setCaller] = useState("");
  const [log, setLog] = useState<LogEntry[]>([]);
  const [code, setCode] = useState<{ key: SnippetKey; lines: number[] }>({ key: "init", lines: HIGHLIGHT.init });
  const [removed, setRemoved] = useState<DiagramNode | null>(null);
  const [changedLink, setChangedLink] = useState<number | null>(null);
  const [exampleIndex, setExampleIndex] = useState(0);

  const apply = (s: QueueState) => {
    setState(s);
    setOffset(s.now - Date.now() / 1000);
  };

  const addLog = (op: string, text: string, error = false) =>
    setLog((l) => [{ id: ++logId, op, text, error }, ...l].slice(0, 40));

  useEffect(() => {
    api.state().then(apply);
    const t = setInterval(() => setTick((n) => n + 1), 1000); // live wait times
    return () => clearInterval(t);
  }, []);

  const now = Date.now() / 1000 + offset;

  async function newCall(name: string) {
    const wasEmpty = (state?.size ?? 0) === 0;
    const size = state?.size ?? 0;
    const res = await api.newCall(name);
    apply(res.state);
    setRemoved(null);
    setChangedLink(wasEmpty ? null : size - 1);
    setCode({ key: "insertAtTail", lines: wasEmpty ? HIGHLIGHT.insertEmpty : HIGHLIGHT.insertNonEmpty });
    addLog("enqueue", res.operation.replace(/^enqueue -> add_last: /, ""));
  }

  async function onNewCall(e: React.FormEvent) {
    e.preventDefault();
    await newCall(caller);
    setCaller("");
  }

  async function addExamples() {
    let i = exampleIndex;
    for (let n = 0; n < 3; n++) {
      await newCall(EXAMPLE_NAMES[i % EXAMPLE_NAMES.length]);
      i++;
    }
    setExampleIndex(i);
  }

  async function answer() {
    const size = state?.size ?? 0;
    setChangedLink(null);
    try {
      const head = state?.calls[0];
      const res = await api.answer();
      apply(res.state);
      setCode({ key: "deleteFromHead", lines: size === 1 ? HIGHLIGHT.deleteLast : HIGHLIGHT.deleteMiddle });
      const waited = res.state.last_answered?.waited_seconds ?? null;
      if (head) setRemoved({ id: head.id, caller: head.caller, meta: `waited ${formatDuration(waited)}` });
      addLog("dequeue", res.operation.replace(/^dequeue -> head = head\.next: /, ""));
    } catch (err) {
      setRemoved(null);
      setCode({ key: "dequeue", lines: HIGHLIGHT.dequeueEmpty });
      addLog("dequeue", (err as Error).message, true);
    }
  }

  async function checkWait() {
    const wasEmpty = (state?.size ?? 0) === 0;
    const res = await api.waitTime();
    setChangedLink(null);
    setCode({ key: "checkWait", lines: wasEmpty ? HIGHLIGHT.peekEmpty : HIGHLIGHT.checkWait });
    addLog("peek", res.operation.replace(/^peek -> /, "").replace(/^peek: /, ""));
    apply(await api.state());
  }

  async function reset() {
    const res = await api.reset();
    apply(res.state);
    setRemoved(null);
    setChangedLink(null);
    setCode({ key: "init", lines: HIGHLIGHT.init });
    setExampleIndex(0);
    addLog("reset", "new empty queue");
  }

  const calls = state?.calls ?? [];
  const headWait = calls.length ? now - calls[0].arrived_at : null;
  const nodes: DiagramNode[] = calls.map((c) => ({
    id: c.id,
    caller: c.caller,
    meta: `waiting ${formatDuration(now - c.arrived_at)}`,
  }));

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Simulator</h1>
          <p className="lead">
            {IN_BROWSER
              ? "A live queue, with Python running in your browser. "
              : "A live queue on the server. "}
            Every button runs a real operation from <code>data_structures/linked_queue.py</code>
          </p>
          {IN_BROWSER && !state && <p className="muted">Loading Python in your browser…</p>}
        </div>
      </header>

      <section className="toolbar">
        <form className="new-call" onSubmit={onNewCall}>
          <input
            value={caller}
            onChange={(e) => setCaller(e.target.value)}
            placeholder="Caller name"
            maxLength={40}
            aria-label="Caller name"
          />
          <button type="submit" className="btn primary">
            <PhoneIncoming size={16} strokeWidth={1.5} />
            New call
          </button>
        </form>
        <button className="btn" onClick={answer}>
          <Headphones size={16} strokeWidth={1.5} />
          Answer next call
        </button>
        <button className="btn" onClick={checkWait}>
          <Timer size={16} strokeWidth={1.5} />
          Check wait time
        </button>
        <div className="toolbar-end">
          <button className="btn quiet" onClick={addExamples}>
            <ListPlus size={16} strokeWidth={1.5} />
            Add 3 example calls
          </button>
          <button className="btn quiet" onClick={reset}>
            <RotateCcw size={16} strokeWidth={1.5} />
            Reset
          </button>
        </div>
      </section>

      <section className="stats">
        <div className="stat">
          <span className="stat-label">Calls waiting</span>
          <span className="stat-figure">{state?.size ?? 0}</span>
        </div>
        <div className="stat key">
          <span className="stat-label">Longest wait, the call at the head</span>
          <span className="stat-figure">{formatDuration(headWait)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Answered</span>
          <span className="stat-figure">{state?.answered_count ?? 0}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Last answered</span>
          {state?.last_answered ? (
            <span className="stat-text">
              <span className="mono muted">{ticket(state.last_answered.id)}</span> {state.last_answered.caller}
              <span className="stat-sub">waited {formatDuration(state.last_answered.waited_seconds)}</span>
            </span>
          ) : (
            <span className="stat-figure muted">–</span>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>The queue in memory</h2>
          <span className="meta">Single linked list, head to tail</span>
        </div>
        <ListDiagram nodes={nodes} removed={removed} changedLink={changedLink} />
      </section>

      <section className="split">
        <div className="panel">
          <div className="panel-head">
            <h2>Code that just ran</h2>
          </div>
          <CodePanel snippet={SNIPPETS[code.key]} highlight={code.lines} />
        </div>
        <div className="panel">
          <div className="panel-head">
            <h2>Operations</h2>
            <span className="meta">{log.length}</span>
          </div>
          {log.length === 0 ? (
            <p className="muted small">Add a call to see each operation listed here</p>
          ) : (
            <ol className="oplog">
              {log.map((entry) => (
                <li key={entry.id} className={entry.error ? "error" : ""}>
                  <span className="op">{entry.op}</span>
                  <span>{entry.text}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  );
}
