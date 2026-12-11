# Basic Call Center Queue System

Simulates how calls are handled in a simple customer service center: the first customer who called is the first one answered (FIFO).

Data structures used:

- **Basic Queue**: holds the waiting calls. New calls are enqueued at the back, agents dequeue from the front.
- **Single Linked List**: the storage behind the queue. Enqueue = insert at tail, dequeue = delete from head.

Features:

- **New Call (Arrival)**: creates a call object and enqueues it (insert at tail of the linked list).
- **Agent Answers (Service)**: dequeues the oldest waiting call (delete from head of the linked list).
- **Check Wait Time**: shows how long the call at the head of the queue has been waiting.

## Run it

You need [uv](https://docs.astral.sh/uv/getting-started/installation/). It installs the right Python and the packages for you. The same commands work on Windows, macOS, Linux and WSL.

```
uv run main.py
```

Then open http://127.0.0.1:8000 (it should open in your browser by itself). Press Ctrl+C to stop.

Run the tests:

```
uv run pytest
```

## Where the code is

```
data_structures/        <- the part to explain in the exam
    linked_list.py      Node and SinglyLinkedList (insert_at_tail, delete_from_head, peek_head)
    basic_queue.py      Queue built on SinglyLinkedList (enqueue, dequeue, peek)
app/
    call_center.py      the 3 features, using the Queue
    main.py             FastAPI web server (JSON API)
    static/             the web page (HTML, CSS, JS)
tests/                  pytest tests for the list, the queue and the app
main.py                 starts the server
```

The data structures are written by hand. No Python list or `collections.deque` is used to store the calls: the nodes are linked to each other only through their `next` references.

## How the queue maps onto the linked list

| Queue operation | Linked list operation | Time |
|---|---|---|
| `enqueue(call)` | `insert_at_tail(call)` | O(1) |
| `dequeue()` | `delete_from_head()` | O(1) |
| `peek()` | `peek_head()` | O(1) |
| `is_empty()` | `is_empty()` | O(1) |
| `size()` | `len(list)` | O(1) |

Why insert at the tail and delete from the head? In a single linked list each node only knows the node after it. Removing the head is O(1) (move `head` to `head.next`). Removing the tail would be O(n), because you would have to walk from the head to find the node before the tail. Keeping a `tail` reference is what makes inserting at the tail O(1).

The web page draws the linked list from head to tail and logs each operation (enqueue, dequeue, peek) as you press the buttons.
