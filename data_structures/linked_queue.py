# Queue, from the "Queue Data Structure" slides (ArrayQueue), but stored in a
# LinkedList instead of an array:
#   enqueue -> add_last (insert at the tail)
#   dequeue -> self.llist.head = self.llist.head.next (delete the head,
#              the special case from the slides' remove)

from data_structures.linked_list import LinkedList


class LinkedQueue:
    def __init__(self):
        self.llist = LinkedList()
        self.count = 0

    def is_empty(self):
        return self.count == 0

    def size(self):
        return self.count

    def enqueue(self, x):
        self.llist.add_last(x)
        self.count += 1

    def dequeue(self):
        if self.is_empty():
            raise IndexError("Queue Underflow")
        x = self.llist.head.data
        self.llist.head = self.llist.head.next
        self.count -= 1
        return x

    def peek(self):
        if self.is_empty():
            raise IndexError("Queue is empty")
        return self.llist.head.data
