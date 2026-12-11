// Code shown next to the diagram. Copied from data_structures/ with the
// comments taken out, so line numbers here are for the panel only.

export type Snippet = {
  file: string;
  lines: string[];
};

export const SNIPPETS = {
  init: {
    file: "data_structures/linked_list.py",
    lines: [
      "def __init__(self):",
      "    self.head = None",
      "    self.tail = None",
      "    self._size = 0",
    ],
  },
  insertAtTail: {
    file: "data_structures/linked_list.py",
    lines: [
      "def insert_at_tail(self, data):",
      "    new_node = Node(data)",
      "",
      "    if self.is_empty():",
      "        self.head = new_node",
      "        self.tail = new_node",
      "    else:",
      "        self.tail.next = new_node",
      "        self.tail = new_node",
      "",
      "    self._size += 1",
    ],
  },
  deleteFromHead: {
    file: "data_structures/linked_list.py",
    lines: [
      "def delete_from_head(self):",
      "    if self.is_empty():",
      '        raise IndexError("...")',
      "",
      "    removed = self.head",
      "    self.head = removed.next",
      "",
      "    if self.head is None:",
      "        self.tail = None",
      "",
      "    removed.next = None",
      "    self._size -= 1",
      "    return removed.data",
    ],
  },
  dequeue: {
    file: "data_structures/basic_queue.py",
    lines: [
      "def dequeue(self):",
      "    if self.is_empty():",
      '        raise EmptyQueueError("dequeue from an empty queue")',
      "    return self._list.delete_from_head()",
    ],
  },
  checkWait: {
    file: "app/call_center.py + data_structures/basic_queue.py",
    lines: [
      "def check_wait_time(self):",
      "    head_call = self.queue.peek()      # self._list.peek_head()",
      "    return self.clock() - head_call.arrived_at",
    ],
  },
  tailDelete: {
    file: "not in the project, for comparison only",
    lines: [
      "def delete_from_tail(self):",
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
  init: [2, 3, 4],
  insertEmpty: [2, 4, 5, 6, 11],
  insertNonEmpty: [2, 7, 8, 9, 11],
  deleteMiddle: [5, 6, 11, 12, 13],
  deleteLast: [5, 6, 8, 9, 11, 12, 13],
  dequeueEmpty: [2, 3],
  checkWait: [2, 3],
};
