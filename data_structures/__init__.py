"""
The data structures used by the call center, kept apart from the web app.

    linked_list.py  ->  Node and SinglyLinkedList
    basic_queue.py  ->  Queue (FIFO), built on SinglyLinkedList

The rest of the project only imports from here.
"""

from .basic_queue import EmptyQueueError, Queue
from .linked_list import Node, SinglyLinkedList

__all__ = ["Node", "SinglyLinkedList", "Queue", "EmptyQueueError"]
