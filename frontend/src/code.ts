// Code shown next to the diagram. Copied from data_structures/ (the code from
// the course slides) with the comments taken out, so line numbers here are
// for the panel only.

export type Snippet = {
  file: string;
  lines: string[];
};

const DEQUEUE = [
  "def dequeue(self):",
  "    if self.is_empty():",
  '        raise IndexError("Queue Underflow")',
  "    x = self.llist.head.data",
  "    self.llist.head = self.llist.head.next",
  "    self.count -= 1",
  "    return x",
];

export const SNIPPETS = {
  init: {
    file: "data_structures/linked_queue.py + linked_list.py",
    lines: [
      "class LinkedQueue:",
      "    def __init__(self):",
      "        self.llist = LinkedList()",
      "        self.count = 0",
      "",
      "class LinkedList:",
      "    def __init__(self):",
      "        self.head = None",
      "        self.tail = None",
    ],
  },
  insertAtTail: {
    file: "data_structures/linked_queue.py + linked_list.py",
    lines: [
      "def enqueue(self, x):",
      "    self.llist.add_last(x)",
      "    self.count += 1",
      "",
      "def add_last(self, data):",
      "    new_node = Node(data)",
      "    if self.head is None:",
      "        self.head = self.tail = new_node",
      "    else:",
      "        self.tail.next = new_node",
      "        self.tail = new_node",
    ],
  },
  deleteFromHead: {
    file: "data_structures/linked_queue.py",
    lines: DEQUEUE,
  },
  dequeue: {
    file: "data_structures/linked_queue.py",
    lines: DEQUEUE,
  },
  checkWait: {
    file: "app/call_center.py + data_structures/linked_queue.py",
    lines: [
      "def check_wait_time(self):",
      "    head_call = self.queue.peek()      # self.llist.head.data",
      "    return self.clock() - head_call.arrived_at",
    ],
  },
  tailDelete: {
    file: "not in the project, for comparison only",
    lines: [
      "def delete_last(self):",
      "    current = self.head",
      "    while current.next is not self.tail:",
      "        current = current.next",
      "    current.next = None",
      "    self.tail = current",
    ],
  },
} satisfies Record<string, Snippet>;

export type SnippetKey = keyof typeof SNIPPETS;

// line numbers (1-based) to highlight for each case
export const HIGHLIGHT = {
  init: [3, 4, 8, 9],
  insertEmpty: [2, 3, 6, 7, 8],
  insertNonEmpty: [2, 3, 6, 10, 11],
  deleteMiddle: [4, 5, 6, 7],
  deleteLast: [4, 5, 6, 7],
  dequeueEmpty: [2, 3],
  checkWait: [2, 3],
};
