import { FileCode } from "lucide-react";
import type { Snippet } from "../code";

// Shows the Python that runs for an operation, with the lines that ran marked.
export function CodePanel({ snippet, highlight }: { snippet: Snippet; highlight: number[] }) {
  return (
    <div className="code-panel">
      <div className="code-file">
        <FileCode size={16} strokeWidth={1.5} />
        <span>{snippet.file}</span>
      </div>
      <pre className="code">
        {snippet.lines.map((line, i) => {
          const n = i + 1;
          const on = highlight.includes(n);
          return (
            <div key={n} className={"code-line" + (on ? " on" : "")}>
              <span className="ln">{n}</span>
              <span>{line || " "}</span>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
