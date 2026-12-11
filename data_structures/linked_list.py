# Single linked list, from the "Linked List Operations" slides.
# Only what the queue needs: Node, LinkedList and add_last with a tail pointer
# (the "Keep a tail pointer: O(1)" version from the slides).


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
