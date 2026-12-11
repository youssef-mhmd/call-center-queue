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

Then open http://127.0.0.1:8001 (it should open in your browser by itself). Press Ctrl+C to stop.

This app always uses port 8001, so it can run next to my other web apps (the root finder uses 8002). If 8001 is already taken, it says so and stops instead of opening the wrong page.

The page has two parts:

- **Simulator**: a live queue. Add calls, answer them and check the wait time. The page draws the linked list (head, nodes, next links, tail) and shows the Python lines that ran for each operation.
- **Walkthrough**: step-by-step examples for people who have never seen a queue or a linked list. "A morning shift" follows four callers through enqueue, peek and dequeue, including the empty-queue edge cases. "Why calls leave from the head" shows why deleting from the tail of a single linked list would be O(n).

Run the tests:

```
uv run pytest
```

## Where the code is

```
data_structures/        <- the part to explain in the exam
    linked_list.py      Node and LinkedList (add_last with a tail pointer)
    linked_queue.py     LinkedQueue built on LinkedList (enqueue, dequeue, peek)
app/
    call_center.py      the 3 features, using LinkedQueue
    main.py             FastAPI web server (JSON API + the built page)
    static/             the built web page (made by `npm run build`, committed)
frontend/               the web page source: React + TypeScript + Vite
tests/                  pytest tests for the list, the queue and the app
main.py                 starts the server
```

The data structures use only code from the course slides ("Linked List Operations" and "Queue Data Structure"). `LinkedQueue` has the same methods and errors as the slides' `ArrayQueue`, but it stores the calls in a `LinkedList` instead of an array. No Python list or `collections.deque` is used to store the calls: the nodes are linked only through their `next` references.

Everything else the app needs (the call's arrival time, the wait time, walking the list to draw it) is in `app/call_center.py`, not in `data_structures/`.

## How the queue maps onto the linked list

| Queue operation | Linked list operation | Time |
|---|---|---|
| `enqueue(x)` | `add_last(x)` (the tail pointer version) | O(1) |
| `dequeue()` | `self.llist.head = self.llist.head.next` (removing the head) | O(1) |
| `peek()` | read `self.llist.head.data` | O(1) |
| `is_empty()` | `self.count == 0` | O(1) |
| `size()` | `self.count` | O(1) |

Why insert at the tail and delete from the head? In a single linked list each node only knows the node after it. Removing the head is O(1) (move `head` to `head.next`). Removing the tail would be O(n), because you would have to walk from the head to find the node before the tail. Keeping a `tail` reference is what makes inserting at the tail O(1).

The web page draws the linked list from head to tail and logs each operation (enqueue, dequeue, peek) as you press the buttons.

## Changing the web page (optional)

You only need this if you want to edit the page. Running the project does not need Node, because the built page is already in `app/static`.

With [Node.js](https://nodejs.org) 20 or newer:

```
cd frontend
npm install
npm run dev      # live-reloading page on http://localhost:5173, keep `uv run main.py` running for the API
npm run build    # writes the finished page into app/static
```

The interface design follows the [unslop](https://github.com/heydamir/unslop) guidelines by Damir Sokolovsky (CC BY 4.0).

