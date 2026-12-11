import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SNIPPETS } from "../code";
import { CodePanel } from "../components/CodePanel";
import { ListDiagram } from "../components/ListDiagram";
import { EXAMPLES } from "../walkthroughs";

export function Walkthrough() {
  const [exampleId, setExampleId] = useState(EXAMPLES[0].id);
  const [index, setIndex] = useState(0);

  const example = EXAMPLES.find((e) => e.id === exampleId)!;
  const step = example.steps[index];
  const total = example.steps.length;

  const go = (i: number) => setIndex(Math.min(total - 1, Math.max(0, i)));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (e.key === "ArrowRight") setIndex((i) => Math.min(total - 1, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  const head = step.nodes[0];
  const tail = step.nodes[step.nodes.length - 1];

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Walkthrough</h1>
          <p className="lead">Step through an example and watch the pointers move. New to queues? Start with the first one</p>
        </div>
      </header>

      <div className="tabs" role="tablist">
        {EXAMPLES.map((ex) => (
          <button
            key={ex.id}
            role="tab"
            aria-selected={ex.id === exampleId}
            className={"tab" + (ex.id === exampleId ? " active" : "")}
            onClick={() => {
              setExampleId(ex.id);
              setIndex(0);
            }}
          >
            <span className="tab-name">{ex.name}</span>
            <span className="tab-summary">{ex.summary}</span>
          </button>
        ))}
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>
            <span className="mono muted step-count">
              {index + 1}/{total}
            </span>
            {step.title}
          </h2>
          {step.clock && <span className="meta">clock {step.clock}</span>}
        </div>
        <div className="progress" aria-hidden>
          <div className="progress-fill" style={{ transform: `scaleX(${(index + 1) / total})` }} />
        </div>
        <ListDiagram
          key={`${exampleId}-${index}`}
          nodes={step.nodes}
          removed={step.removed}
          changedLink={step.changedLink ?? null}
          caption={step.result}
        />
        <dl className="pointers">
          <div>
            <dt>head</dt>
            <dd>{head ? head.caller : "None"}</dd>
          </div>
          <div>
            <dt>tail</dt>
            <dd>{tail ? tail.caller : step.staleTail ?? "None"}</dd>
          </div>
          <div>
            <dt>count</dt>
            <dd>{step.nodes.length}</dd>
          </div>
        </dl>
      </section>

      <section className="split">
        <div className="panel explain">
          <p>{step.text}</p>
          <div className="stepper">
            <button className="btn" onClick={() => go(index - 1)} disabled={index === 0}>
              <ChevronLeft size={16} strokeWidth={1.5} />
              Back
            </button>
            <button className="btn primary" onClick={() => go(index + 1)} disabled={index === total - 1}>
              Next step
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>
            <span className="keys muted">
              or <kbd>←</kbd> <kbd>→</kbd>
            </span>
          </div>
        </div>
        <div className="panel">
          <div className="panel-head">
            <h2>Code for this step</h2>
          </div>
          <CodePanel snippet={SNIPPETS[step.code]} highlight={step.highlight} />
        </div>
      </section>
    </div>
  );
}
