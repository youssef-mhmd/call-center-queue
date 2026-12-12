import { useEffect, useState } from "react";
import { BookOpen, Monitor, Moon, PhoneIncoming, Sun } from "lucide-react";
import { useTheme, type ThemeChoice } from "./theme";
import { Simulator } from "./views/Simulator";
import { Walkthrough } from "./views/Walkthrough";

type View = "simulator" | "walkthrough";

const THEMES: { value: ThemeChoice; label: string; Icon: typeof Sun }[] = [
  { value: "system", label: "System", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

const readHash = (): View => (window.location.hash === "#walkthrough" ? "walkthrough" : "simulator");

export function App() {
  const [view, setView] = useState<View>(readHash);
  const [theme, setTheme] = useTheme();

  useEffect(() => {
    const onHash = () => setView(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden>
            <rect x="0.75" y="0.75" width="8" height="10.5" rx="2" />
            <rect x="13.25" y="0.75" width="8" height="10.5" rx="2" />
            <line x1="8.75" y1="6" x2="13.25" y2="6" />
          </svg>
          <span>Call Center Queue</span>
        </div>

        <nav className="nav">
          <a href="#simulator" className={"nav-item" + (view === "simulator" ? " active" : "")}>
            <PhoneIncoming size={16} strokeWidth={1.5} />
            Simulator
          </a>
          <a href="#walkthrough" className={"nav-item" + (view === "walkthrough" ? " active" : "")}>
            <BookOpen size={16} strokeWidth={1.5} />
            Walkthrough
          </a>
        </nav>

        <div className="nav-section">
          <span className="nav-label">Data structures</span>
          <div className="file">
            <span className="mono">linked_list.py</span>
            <span className="file-desc">Node and LinkedList</span>
          </div>
          <div className="file">
            <span className="mono">linked_queue.py</span>
            <span className="file-desc">LinkedQueue built on the list</span>
          </div>
        </div>

        <div className="nav-section">
          <span className="nav-label">Operations</span>
          <table className="ops">
            <tbody>
              <tr>
                <td>enqueue</td>
                <td>add_last</td>
                <td>O(1)</td>
              </tr>
              <tr>
                <td>dequeue</td>
                <td>head = head.next</td>
                <td>O(1)</td>
              </tr>
              <tr>
                <td>peek</td>
                <td>read the head</td>
                <td>O(1)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="theme" role="group" aria-label="Theme">
          {THEMES.map(({ value, label, Icon }) => (
            <button key={value} aria-pressed={theme === value} onClick={() => setTheme(value)} title={label}>
              <Icon size={16} strokeWidth={1.5} />
              <span className="theme-label">{label}</span>
            </button>
          ))}
        </div>
      </aside>

      <main className="content">{view === "simulator" ? <Simulator /> : <Walkthrough />}</main>
    </div>
  );
}
