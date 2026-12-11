"""
Single Linked List
==================

A single (singly) linked list is a chain of nodes. Each node holds:
    - data : the value we store (here, a Call object)
    - next : a reference to the next node in the chain (or None at the end)

We keep two references into the chain:
    - head : the FIRST node  (where we delete from)
    - tail : the LAST node   (where we insert at)

    head                                   tail
     |                                      |
     v                                      v
   [ A | *-]--> [ B | *-]--> [ C | *-]--> [ D | None ]

Keeping a tail reference is what makes "insert at tail" O(1). Without it we
would have to walk the whole list every time to find the last node, which is
O(n).

No Python list or collections.deque is used to store the items. The nodes are
linked to each other only through their `next` references.
"""


class Node:
    """One box in the chain: a piece of data plus a link to the next box."""

    def __init__(self, data):
        self.data = data
        self.next = None  # a new node is not linked to anything yet

    def __repr__(self):
        return f"Node({self.data!r})"


class SinglyLinkedList:
    """A single linked list with head and tail references."""

    def __init__(self):
        self.head = None  # first node (None when the list is empty)
        self.tail = None  # last node  (None when the list is empty)
        self._size = 0    # how many nodes are in the list

    # ------------------------------------------------------------------
    # Insert at tail  ->  used by Queue.enqueue
    # ------------------------------------------------------------------
    def insert_at_tail(self, data):
        """
        Add a new node at the END of the list.  Time: O(1)

        Steps:
            1. Create a new node holding the data (its next is None).
            2. If the list is empty, the new node is both head and tail.
            3. Otherwise, link the current tail to the new node,
               then move the tail reference to the new node.
            4. Increase the size by one.
        """
        new_node = Node(data)                 # step 1

        if self.is_empty():                   # step 2
            self.head = new_node
            self.tail = new_node
        else:                                 # step 3
            self.tail.next = new_node         # old tail now points to new node
            self.tail = new_node              # new node becomes the tail

        self._size += 1                       # step 4
        return new_node

    # ------------------------------------------------------------------
    # Delete from head  ->  used by Queue.dequeue
    # ------------------------------------------------------------------
    def delete_from_head(self):
        """
        Remove the FIRST node and return its data.  Time: O(1)

        Steps:
            1. If the list is empty there is nothing to remove: raise an error.
            2. Remember the current head node.
            3. Move the head reference to the next node.
            4. If the list became empty (head is None), the tail must be
               None too, otherwise it would still point at the removed node.
            5. Unlink the removed node and decrease the size by one.
            6. Return the removed node's data.
        """
        if self.is_empty():                                   # step 1
            raise IndexError("delete_from_head from an empty linked list")

        removed = self.head                                   # step 2
        self.head = removed.next                              # step 3

        if self.head is None:                                 # step 4
            self.tail = None

        removed.next = None                                   # step 5
        self._size -= 1

        return removed.data                                   # step 6

    # ------------------------------------------------------------------
    # Read-only helpers
    # ------------------------------------------------------------------
    def peek_head(self):
        """Return the data in the first node without removing it.  O(1)"""
        if self.is_empty():
            raise IndexError("peek_head from an empty linked list")
        return self.head.data

    def is_empty(self):
        """True when there are no nodes.  O(1)"""
        return self.head is None

    def __len__(self):
        """Number of nodes.  O(1) because we keep a counter."""
        return self._size

    def __iter__(self):
        """
        Traverse the list from head to tail, yielding each node's data.  O(n)

        This is the classic traversal loop:
            current = head
            while current is not None:
                visit current
                current = current.next
        """
        current = self.head
        while current is not None:
            yield current.data
            current = current.next

    def __repr__(self):
        parts = [repr(item) for item in self]
        return " -> ".join(parts + ["None"])
