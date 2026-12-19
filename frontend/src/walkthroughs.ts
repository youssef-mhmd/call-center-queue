import { HIGHLIGHT, type SnippetKey } from "./code";
import type { DiagramNode } from "./components/ListDiagram";

export type Step = {
  title: string;
  clock?: string;
  text: string;
  nodes: DiagramNode[];
  removed?: DiagramNode;
  changedLink?: number;
  code: SnippetKey;
  highlight: number[];
  result?: string;
  staleTail?: string;
};

export type Example = {
  id: string;
  name: string;
  summary: string;
  steps: Step[];
};

const amira = { id: 1, caller: "Amira" };
const ben = { id: 2, caller: "Ben" };
const chloe = { id: 3, caller: "Chloe" };
const dan = { id: 4, caller: "Dan" };

const at = (node: { id: number; caller: string }, time: string, mark?: DiagramNode["mark"]): DiagramNode => ({
  ...node,
  meta: `called ${time}`,
  mark,
});

const morningShift: Example = {
  id: "morning",
  name: "A morning shift",
  summary: "Four customers call, one agent answers them in the order they called",
  steps: [
    {
      title: "The line starts empty",
      clock: "09:00:00",
      text:
        "A queue works like a line at a counter: the first person in is the first one served (FIFO). " +
        "Here the line is a single linked list. It starts with no nodes, so head and tail both point to None.",
      nodes: [],
      code: "init",
      highlight: HIGHLIGHT.init,
    },
    {
      title: "Amira calls",
      clock: "09:00:00",
      text:
        "New Call runs enqueue, which runs add_last and adds 1 to count. A new node is made for Amira. " +
        "head is None, so the first branch runs: this one node becomes both the head and the tail.",
      nodes: [at(amira, "09:00:00", "changed")],
      code: "insertAtTail",
      highlight: HIGHLIGHT.insertEmpty,
    },
    {
      title: "Ben calls",
      clock: "09:00:40",
      text:
        "The list is not empty now, so the else branch runs. The old tail (Amira) gets its next set to Ben's node, " +
        "then the tail pointer moves to Ben. No walking through the list is needed, so this is O(1).",
      nodes: [at(amira, "09:00:00"), at(ben, "09:00:40", "changed")],
      changedLink: 0,
      code: "insertAtTail",
      highlight: HIGHLIGHT.insertNonEmpty,
    },
    {
      title: "Chloe calls",
      clock: "09:01:15",
      text: "Same steps again: Ben's next points to Chloe, and Chloe becomes the tail. The head never moves when someone joins.",
      nodes: [at(amira, "09:00:00"), at(ben, "09:00:40"), at(chloe, "09:01:15", "changed")],
      changedLink: 1,
      code: "insertAtTail",
      highlight: HIGHLIGHT.insertNonEmpty,
    },
    {
      title: "Check the wait time",
      clock: "09:02:30",
      text:
        "Check Wait Time looks at the head with peek, without removing it. The head is always the oldest call, " +
        "so its wait is the longest one in the queue: 09:02:30 minus 09:00:00.",
      nodes: [at(amira, "09:00:00", "changed"), at(ben, "09:00:40"), at(chloe, "09:01:15")],
      code: "checkWait",
      highlight: HIGHLIGHT.checkWait,
      result: "Amira has waited 2:30",
    },
    {
      title: "An agent answers",
      clock: "09:02:30",
      text:
        "Agent Answers runs dequeue. It saves the head's data in x, then moves head to head.next (Ben), " +
        "the same special case as removing the head in the slides. Amira's call is returned to the agent. This is O(1) too.",
      nodes: [at(ben, "09:00:40", "changed"), at(chloe, "09:01:15")],
      removed: { ...amira, meta: "waited 2:30" },
      code: "deleteFromHead",
      highlight: HIGHLIGHT.deleteMiddle,
    },
    {
      title: "Dan calls while others wait",
      clock: "09:03:10",
      text: "Dan joins at the tail, behind Chloe. He can't skip ahead: whoever called first is answered first.",
      nodes: [at(ben, "09:00:40"), at(chloe, "09:01:15"), at(dan, "09:03:10", "changed")],
      changedLink: 1,
      code: "insertAtTail",
      highlight: HIGHLIGHT.insertNonEmpty,
    },
    {
      title: "Ben is answered",
      clock: "09:04:00",
      text: "The next dequeue takes Ben from the head, the oldest call still waiting.",
      nodes: [at(chloe, "09:01:15", "changed"), at(dan, "09:03:10")],
      removed: { ...ben, meta: "waited 3:20" },
      code: "deleteFromHead",
      highlight: HIGHLIGHT.deleteMiddle,
    },
    {
      title: "Chloe is answered",
      clock: "09:04:30",
      text: "Chloe leaves from the head. Dan is now both the head and the tail, because he is the only node left.",
      nodes: [at(dan, "09:03:10", "changed")],
      removed: { ...chloe, meta: "waited 3:15" },
      code: "deleteFromHead",
      highlight: HIGHLIGHT.deleteMiddle,
    },
    {
      title: "The last call is answered",
      clock: "09:05:00",
      text:
        "Moving head to head.next sets head to None, and count goes back to 0. tail still points at Dan's old node, " +
        "but that's harmless: add_last checks self.head is None first, and sets head and tail to the new node together.",
      nodes: [],
      removed: { ...dan, meta: "waited 1:50" },
      staleTail: "Dan's old node",
      code: "deleteFromHead",
      highlight: HIGHLIGHT.deleteLast,
    },
    {
      title: "An agent tries an empty queue",
      clock: "09:05:30",
      text:
        "count is 0, so dequeue prints \"Queue Underflow\" and returns None. " +
        "The app sees None and tells the agent that no calls are waiting.",
      nodes: [],
      staleTail: "Dan's old node",
      code: "dequeue",
      highlight: HIGHLIGHT.dequeueEmpty,
      result: "No calls waiting",
    },
  ],
};

const a = { id: 1, caller: "A" };
const b = { id: 2, caller: "B" };
const c = { id: 3, caller: "C" };

const whyHead: Example = {
  id: "why-head",
  name: "Why calls leave from the head",
  summary: "Why enqueue uses the tail and dequeue uses the head, and not the other way round",
  steps: [
    {
      title: "Each node only knows the next one",
      text:
        "In a single linked list a node holds its data and one link, next. There is no link back to the node before it. " +
        "The list keeps two pointers into it: head and tail.",
      nodes: [a, b, c],
      code: "init",
      highlight: HIGHLIGHT.whyHeadInit,
    },
    {
      title: "Removing the head takes one step",
      text: "To remove the first node we only move head to head.next, as dequeue does. The list size doesn't matter, so this is O(1).",
      nodes: [{ ...b, mark: "changed" }, c],
      removed: a,
      code: "deleteFromHead",
      highlight: HIGHLIGHT.whyHeadRemove,
    },
    {
      title: "Removing the tail would need the node before it",
      text:
        "Now picture removing C, the tail, instead. Its previous node (B) must get next = None, but C has no link back to B. " +
        "The only way to find B is to start at the head and walk.",
      nodes: [{ ...a, mark: "visiting" }, b, c],
      code: "tailDelete",
      highlight: [2],
      result: "current = A",
    },
    {
      title: "Walk until the next node is the tail",
      text:
        "current moves one node at a time until current.next is the tail. With n nodes that is n - 2 moves, " +
        "which grows with the list, so deleting from the tail is O(n). A queue of 1,000 calls would need 998 moves for each answer.",
      nodes: [a, { ...b, mark: "visiting" }, c],
      code: "tailDelete",
      highlight: [3, 4],
      result: "current = B, found after 1 move",
    },
    {
      title: "So the front of the queue is the head",
      text:
        "Insert at the tail is O(1) because we keep a tail pointer. Delete from the head is O(1) because head.next is right there. " +
        "Putting the queue's front at the head gives O(1) for both enqueue and dequeue.",
      nodes: [a, b, c],
      code: "insertAtTail",
      highlight: HIGHLIGHT.whyHeadTail,
    },
  ],
};

export const EXAMPLES: Example[] = [morningShift, whyHead];
