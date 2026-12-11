import pytest

from data_structures.linked_list import LinkedList
from data_structures.linked_queue import LinkedQueue


def test_queue_is_fifo():
    q = LinkedQueue()
    for x in [10, 20, 30]:
        q.enqueue(x)

    assert q.dequeue() == 10
    assert q.dequeue() == 20
    q.enqueue(40)
    assert q.dequeue() == 30
    assert q.dequeue() == 40
    assert q.is_empty()


def test_peek_does_not_remove():
    q = LinkedQueue()
    q.enqueue("first")
    q.enqueue("second")
    assert q.peek() == "first"
    assert q.size() == 2


def test_empty_queue_errors():
    q = LinkedQueue()
    with pytest.raises(IndexError, match="Queue Underflow"):
        q.dequeue()
    with pytest.raises(IndexError, match="Queue is empty"):
        q.peek()


def test_refill_after_empty():
    q = LinkedQueue()
    q.enqueue(1)
    q.dequeue()
    q.enqueue(2)
    q.enqueue(3)
    assert q.dequeue() == 2
    assert q.dequeue() == 3


def test_queue_is_stored_in_a_linked_list():
    q = LinkedQueue()
    q.enqueue(1)
    assert isinstance(q.llist, LinkedList)
    assert not any(isinstance(v, list) for v in vars(q.llist).values())
