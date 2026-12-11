import pytest

from data_structures import EmptyQueueError, Queue


def test_queue_is_fifo():
    q = Queue()
    for x in [10, 20, 30]:
        q.enqueue(x)

    assert q.dequeue() == 10
    assert q.dequeue() == 20
    q.enqueue(40)
    assert q.dequeue() == 30
    assert q.dequeue() == 40
    assert q.is_empty()


def test_peek_does_not_remove():
    q = Queue()
    q.enqueue("first")
    q.enqueue("second")
    assert q.peek() == "first"
    assert q.size() == 2


def test_iteration_goes_front_to_back():
    q = Queue()
    for x in "abc":
        q.enqueue(x)
    assert list(q) == ["a", "b", "c"]


def test_empty_queue_errors():
    q = Queue()
    with pytest.raises(EmptyQueueError):
        q.dequeue()
    with pytest.raises(EmptyQueueError):
        q.peek()


def test_queue_does_not_use_python_list_or_deque():
    q = Queue()
    q.enqueue(1)
    storage = vars(q)["_list"]
    assert type(storage).__name__ == "SinglyLinkedList"
    assert not any(isinstance(v, list) for v in vars(storage).values())
