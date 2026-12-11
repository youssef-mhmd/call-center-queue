"""
Basic Queue (built on a Single Linked List)
===========================================

A queue is FIFO: First-In, First-Out. The first item added is the first one
removed, like a line of people waiting.

    front (head)                         back (tail)
        |                                    |
        v                                    v
     [call 1] -> [call 2] -> [call 3] -> [call 4] -> None
        ^                                    ^
     dequeue removes here            enqueue adds here

How the queue maps onto the linked list:

    Queue operation   Linked list operation   Time
    ---------------   ---------------------   ----
    enqueue(item)     insert_at_tail(item)    O(1)
    dequeue()         delete_from_head()      O(1)
    peek()            peek_head()             O(1)
    is_empty()        is_empty()              O(1)
    size()            len(list)               O(1)

Why insert at the tail and delete from the head (and not the other way)?
In a SINGLE linked list each node only knows the node AFTER it. Removing the
head is O(1): just move head to head.next. Removing the tail would be O(n),
because we would have to walk from the head to find the node BEFORE the tail.
So the end we remove from (the front of the queue) must be the head.
"""

from .linked_list import SinglyLinkedList


class EmptyQueueError(Exception):
    """Raised when we try to dequeue or peek from an empty queue."""


class Queue:
    """A FIFO queue whose storage is a SinglyLinkedList."""

    def __init__(self):
        self._list = SinglyLinkedList()  # the only storage the queue uses

    def enqueue(self, item):
        """Add an item to the BACK of the queue (tail of the list).  O(1)"""
        self._list.insert_at_tail(item)

    def dequeue(self):
        """Remove and return the item at the FRONT (head of the list).  O(1)"""
        if self.is_empty():
            raise EmptyQueueError("dequeue from an empty queue")
        return self._list.delete_from_head()

    def peek(self):
        """Return the FRONT item without removing it.  O(1)"""
        if self.is_empty():
            raise EmptyQueueError("peek at an empty queue")
        return self._list.peek_head()

    def is_empty(self):
        """True when the queue has no items.  O(1)"""
        return self._list.is_empty()

    def size(self):
        """Number of items waiting.  O(1)"""
        return len(self._list)

    def __len__(self):
        return self.size()

    def __iter__(self):
        """Walk the items from front to back (head to tail).  O(n)"""
        return iter(self._list)

    def __repr__(self):
        return f"Queue(front -> {self._list!r})"
