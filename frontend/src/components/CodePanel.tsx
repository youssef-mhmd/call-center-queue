import { FileCode } from "lucide-react";
import type { Snippet } from "../code";

// Shows the Python from data_structures/linked_queue.py that runs for an operation.
export function CodePanel({ snippet, highlight }: { snippet: Snippet; highlight: number[] }) {
  return (
    <div className="code-panel">
      <div className="code-file">
        <FileCode size={16} strokeWidth={1.5} />
        <span>{snippet.file}</span>
      </div>
      <pre className="code">
        {snippet.lines.map((line, i) => {
          const on = line.lineNumber !== undefined && highlight.includes(line.lineNumber);
          return (
            <div key={i} className={"code-line" + (on ? " on" : "")}>
              <span className="ln">{line.lineNumber ?? ""}</span>
              <span>{line.text || " "}</span>
            </div>
          );
        })}
      </pre>
    </div>
  );
}
