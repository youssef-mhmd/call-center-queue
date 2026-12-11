import pytest

from data_structures import SinglyLinkedList


def test_new_list_is_empty():
    lst = SinglyLinkedList()
    assert lst.is_empty()
    assert len(lst) == 0
    assert lst.head is None and lst.tail is None


def test_insert_at_tail_links_nodes_in_order():
    lst = SinglyLinkedList()
    for x in ["a", "b", "c"]:
        lst.insert_at_tail(x)

    assert list(lst) == ["a", "b", "c"]
    assert lst.head.data == "a"
    assert lst.tail.data == "c"
    assert lst.head.next.data == "b"
    assert lst.tail.next is None
    assert len(lst) == 3


def test_delete_from_head_returns_first_and_moves_head():
    lst = SinglyLinkedList()
    for x in [1, 2, 3]:
        lst.insert_at_tail(x)

    assert lst.delete_from_head() == 1
    assert lst.head.data == 2
    assert len(lst) == 2


def test_deleting_last_node_clears_tail():
    lst = SinglyLinkedList()
    lst.insert_at_tail("only")
    assert lst.delete_from_head() == "only"
    assert lst.head is None
    assert lst.tail is None
    # the list still works after becoming empty
    lst.insert_at_tail("again")
    assert lst.head is lst.tail


def test_delete_and_peek_on_empty_raise():
    lst = SinglyLinkedList()
    with pytest.raises(IndexError):
        lst.delete_from_head()
    with pytest.raises(IndexError):
        lst.peek_head()
