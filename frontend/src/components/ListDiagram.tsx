import { ticket } from "../api";

export type DiagramNode = {
  id: number;
  caller: string;
  meta?: string;
  // changed: touched by this step, visiting: where a traversal is now
  mark?: "changed" | "visiting";
};

type Props = {
  nodes: DiagramNode[];
  // a node that was just unlinked from the head, drawn apart from the chain
  removed?: DiagramNode | null;
  // index of the node whose `next` link changed in this step
  changedLink?: number | null;
  caption?: string;
};

// Draws the single linked list: head pointer, nodes with data and next,
// arrows for each next reference, the tail pointer, and None at the end.
export function ListDiagram({ nodes, removed, changedLink = null, caption }: Props) {
  return (
    <div className="diagram">
      {removed && (
        <div className="removed">
          <div className="pointer-row">
            <span className="pointer-label muted">removed</span>
          </div>
          <NodeBox node={removed} isLast detached />
        </div>
      )}

      {nodes.length === 0 ? (
        <div className="empty-list">
          <code>
            <span className="accent-ink">head</span> = None
          </code>
          <span className="muted">
            The queue is empty because head is None. add_last checks head first, so tail isn't used until the next call
            arrives.
          </span>
        </div>
      ) : (
        <div className="chain">
          {nodes.map((node, i) => {
            const isHead = i === 0;
            const isLast = i === nodes.length - 1;
            return (
              <div className="slot" key={node.id}>
                <div className="slot-col">
                  <div className="pointer-row">
                    {isHead && <span className="pointer-label accent-ink">head</span>}
                    {isLast && <span className="pointer-label tail-ink">tail</span>}
                  </div>
                  <NodeBox node={node} isLast={isLast} linkChanged={changedLink === i} />
                </div>
                {!isLast && <Link changed={changedLink === i} />}
              </div>
            );
          })}
        </div>
      )}
      {caption && <p className="diagram-caption">{caption}</p>}
    </div>
  );
}

function NodeBox({
  node,
  isLast,
  linkChanged = false,
  detached = false,
}: {
  node: DiagramNode;
  isLast: boolean;
  linkChanged?: boolean;
  detached?: boolean;
}) {
  const cls = ["node", node.mark ?? "", detached ? "detached" : ""].join(" ");
  return (
    <div className={cls}>
      <div className="node-data">
        <span className="node-ticket">{ticket(node.id)}</span>
        <span className="node-name">{node.caller}</span>
        {node.meta && <span className="node-meta">{node.meta}</span>}
      </div>
      <div className={"node-next" + (linkChanged ? " changed" : "")}>
        <span className="next-label">next</span>
        {isLast || detached ? <span className="next-none">None</span> : <span className="next-dot" />}
      </div>
    </div>
  );
}

function Link({ changed }: { changed: boolean }) {
  return (
    <div className="link-col">
      <div className="pointer-row" />
      <svg className={"link" + (changed ? " changed" : "")} width="40" height="12" viewBox="0 0 40 12">
        <line x1="0" y1="6" x2="33" y2="6" />
        <path d="M32 1.5 L38.5 6 L32 10.5" />
      </svg>
    </div>
  );
}
