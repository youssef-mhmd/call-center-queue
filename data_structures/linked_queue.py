class Node:
    def __init__(self, data):
        self.data = data
        self.next = None


class LinkedList:
    def __init__(self):
        self.head = None
        self.tail = None

    def add_last(self, data):
        new_node = Node(data)
        if self.head is None:
            self.head = self.tail = new_node
        else:
            self.tail.next = new_node
            self.tail = new_node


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
            print("Queue Underflow")
            return
        x = self.llist.head.data
        self.llist.head = self.llist.head.next
        self.count -= 1
        return x

    def peek(self):
        if self.is_empty():
            print("Queue is empty")
            return
        return self.llist.head.data
