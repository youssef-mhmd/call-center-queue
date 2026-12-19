// Code shown next to the diagram, read directly from data_structures/linked_queue.py
// so the GUI always matches the actual file and shows its real line numbers.
import linkedQueueSource from "../../data_structures/linked_queue.py?raw";

export type CodeLine = {
  lineNumber?: number;
  text: string;
};

export type Snippet = {
  file: string;
  lines: CodeLine[];
};

const SOURCE_FILE = "data_structures/linked_queue.py";
const SOURCE_LINES = linkedQueueSource.replace(/\r\n/g, "\n").trimEnd().split("\n");

function extractBlock(header: string, stopBefore?: string): CodeLine[] {
  const start = SOURCE_LINES.findIndex((line) => line.trim() === header);
  if (start === -1) return [];
  const baseIndent = SOURCE_LINES[start].match(/^ */)![0].length;
  const out: CodeLine[] = [];
  for (let i = start; i < SOURCE_LINES.length; i++) {
    const raw = SOURCE_LINES[i];
    const trimmed = raw.trim();
    if (i > start) {
      if (stopBefore && trimmed === stopBefore) break;
      if (trimmed !== "" && raw.match(/^ */)![0].length <= baseIndent) break;
    }
    const lineIndent = raw.match(/^ */)![0].length;
    out.push({
      lineNumber: i + 1,
      text: raw.slice(Math.min(baseIndent, lineIndent)),
    });
  }
  while (out.length > 0 && out[out.length - 1].text.trim() === "") out.pop();
  return out;
}

function findLines(block: CodeLine[], ...targets: string[]): number[] {
  return block
    .filter((line) => line.lineNumber !== undefined && targets.some((t) => line.text.trim() === t))
    .map((line) => line.lineNumber!);
}

function joinBlocks(...blocks: CodeLine[][]): CodeLine[] {
  const out: CodeLine[] = [];
  blocks.forEach((block, i) => {
    if (i > 0) out.push({ text: "" });
    out.push(...block);
  });
  return out;
}

const listInit = extractBlock("class LinkedList:", "def add_last(self, data):");
const queueInit = extractBlock("class LinkedQueue:", "def is_empty(self):");
const enqueueBlock = extractBlock("def enqueue(self, x):");
const addLastBlock = extractBlock("def add_last(self, data):");
const dequeueBlock = extractBlock("def dequeue(self):");
const peekBlock = extractBlock("def peek(self):");

const TAIL_DELETE_LINES: CodeLine[] = [
  "def delete_last(self):",
  "    current = self.head",
  "    while current.next is not self.tail:",
  "        current = current.next",
  "    current.next = None",
  "    self.tail = current",
].map((text, i) => ({ lineNumber: i + 1, text }));

export const SNIPPETS = {
  init: {
    file: SOURCE_FILE,
    lines: joinBlocks(queueInit, listInit),
  },
  insertAtTail: {
    file: SOURCE_FILE,
    lines: joinBlocks(enqueueBlock, addLastBlock),
  },
  deleteFromHead: {
    file: SOURCE_FILE,
    lines: dequeueBlock,
  },
  dequeue: {
    file: SOURCE_FILE,
    lines: dequeueBlock,
  },
  checkWait: {
    file: SOURCE_FILE,
    lines: peekBlock,
  },
  tailDelete: {
    file: "not in the project, for comparison only",
    lines: TAIL_DELETE_LINES,
  },
} satisfies Record<string, Snippet>;

export type SnippetKey = keyof typeof SNIPPETS;

export const HIGHLIGHT = {
  init: [
    ...findLines(queueInit, "self.llist = LinkedList()", "self.count = 0"),
    ...findLines(listInit, "self.head = None", "self.tail = None"),
  ],
  whyHeadInit: findLines(listInit, "self.head = None", "self.tail = None"),
  insertEmpty: [
    ...findLines(enqueueBlock, "self.llist.add_last(x)", "self.count += 1"),
    ...findLines(addLastBlock, "new_node = Node(data)", "if self.head is None:", "self.head = self.tail = new_node"),
  ],
  insertNonEmpty: [
    ...findLines(enqueueBlock, "self.llist.add_last(x)", "self.count += 1"),
    ...findLines(addLastBlock, "new_node = Node(data)", "self.tail.next = new_node", "self.tail = new_node"),
  ],
  whyHeadTail: findLines(addLastBlock, "self.tail.next = new_node", "self.tail = new_node"),
  deleteMiddle: findLines(
    dequeueBlock,
    "x = self.llist.head.data",
    "self.llist.head = self.llist.head.next",
    "self.count -= 1",
    "return x",
  ),
  deleteLast: findLines(
    dequeueBlock,
    "x = self.llist.head.data",
    "self.llist.head = self.llist.head.next",
    "self.count -= 1",
    "return x",
  ),
  whyHeadRemove: findLines(dequeueBlock, "self.llist.head = self.llist.head.next"),
  dequeueEmpty: findLines(dequeueBlock, "if self.is_empty():", 'print("Queue Underflow")', "return"),
  checkWait: findLines(peekBlock, "return self.llist.head.data"),
  peekEmpty: findLines(peekBlock, "if self.is_empty():", 'print("Queue is empty")', "return"),
};
