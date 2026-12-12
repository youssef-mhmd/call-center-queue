"""
What each button on the web page does, as plain functions.

Both ways of running the app call these same functions:
    - app/main.py (FastAPI) wraps them in /api/... endpoints for `uv run main.py`
    - the GitHub Pages version runs this file in the browser with Pyodide

Each function takes the CallCenter and returns a dict that the page reads.
This file only formats results; the queue work is in app/call_center.py.
"""

from app.call_center import CallCenter


class EmptyQueueError(Exception):
    """Raised when an agent tries to answer but no call is waiting."""


def get_state(center: CallCenter) -> dict:
    return center.snapshot()


def new_call(center: CallCenter, caller: str = "") -> dict:
    call = center.new_call(caller)
    return {
        "operation": f"enqueue -> add_last: call #{call.call_id} ({call.caller}) is the new tail",
        "state": center.snapshot(),
    }


def answer_call(center: CallCenter) -> dict:
    result = center.answer_call()
    if result is None:
        raise EmptyQueueError("The queue is empty, there is no call to answer.")
    call, waited = result
    return {
        "operation": (
            f"dequeue -> head = head.next: agent answered call #{call.call_id} "
            f"({call.caller}) after {waited:.1f}s"
        ),
        "state": center.snapshot(),
    }


def wait_time(center: CallCenter) -> dict:
    seconds = center.check_wait_time()
    if seconds is None:
        return {"operation": "peek: the queue is empty", "wait_seconds": None}
    head = center.queue.peek()
    return {
        "operation": f"peek -> head is call #{head.call_id} ({head.caller}), waiting {seconds:.1f}s",
        "wait_seconds": round(seconds, 1),
    }


def reset_state(center: CallCenter) -> dict:
    """Call this with the new, empty CallCenter."""
    return {"operation": "reset: new empty queue", "state": center.snapshot()}
