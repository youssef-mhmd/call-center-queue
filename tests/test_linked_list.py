from data_structures.linked_queue import LinkedList


def walk(llist):
    items = []
    current = llist.head
    while current is not None:
        items.append(current.data)
        current = current.next
    return items


def test_new_list_is_empty():
    llist = LinkedList()
    assert llist.head is None and llist.tail is None


def test_add_last_links_nodes_in_order():
    llist = LinkedList()
    for x in ["a", "b", "c"]:
        llist.add_last(x)

    assert walk(llist) == ["a", "b", "c"]
    assert llist.head.data == "a"
    assert llist.tail.data == "c"
    assert llist.head.next.data == "b"
    assert llist.tail.next is None


def test_add_last_after_list_was_emptied():
    llist = LinkedList()
    llist.add_last("old")
    llist.head = llist.head.next  # remove the only node, as dequeue does
    llist.add_last("new")
    assert walk(llist) == ["new"]
    assert llist.head is llist.tail
