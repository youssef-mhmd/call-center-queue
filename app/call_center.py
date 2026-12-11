"""
Call center logic: the three features from the project spec.

    New Call (Arrival)  -> create a Call object, queue.enqueue(call)
    Agent Answers       -> queue.dequeue() gives the oldest waiting call
    Check Wait Time     -> queue.peek() gives the head call; now - its arrival

All storage of waiting calls goes through LinkedQueue from data_structures.
Everything the slides don't cover (arrival time, wait time, walking the list
to draw it) lives here, not in data_structures/.
"""

import time
from dataclasses import dataclass

from data_structures.linked_queue import LinkedQueue


@dataclass
class Call:
    """One customer call waiting in the queue."""

    call_id: int
    caller: str
    arrived_at: float  # seconds since the epoch, from the clock below

    def wait_seconds(self, now: float) -> float:
        return max(0.0, now - self.arrived_at)

    def to_dict(self, now: float) -> dict:
        return {
            "id": self.call_id,
            "caller": self.caller,
            "arrived_at": self.arrived_at,
            "wait_seconds": round(self.wait_seconds(now), 1),
        }


class CallCenter:
    def __init__(self, clock=time.time):
        self.queue = LinkedQueue()  # the waiting calls, oldest at the head
        self.clock = clock        # swappable so tests can control time
        self._next_id = 1
        self.answered_count = 0
        self.last_answered = None  # (call, how long it waited)

    # Feature 1: New Call (Arrival) -> enqueue at the tail
    def new_call(self, caller: str = "") -> Call:
        caller = caller.strip() or f"Caller {self._next_id}"
        call = Call(self._next_id, caller, self.clock())
        self._next_id += 1
        self.queue.enqueue(call)
        return call

    # Feature 2: Agent Answers (Service) -> dequeue from the head
    def answer_call(self):
        """Return (call, waited_seconds), or None when nobody is waiting."""
        try:
            call = self.queue.dequeue()
        except IndexError:  # "Queue Underflow" / "Queue is empty"
            return None
        waited = call.wait_seconds(self.clock())
        self.answered_count += 1
        self.last_answered = (call, waited)
        return call, waited

    # Feature 3: Check Wait Time -> look at the head without removing it
    def check_wait_time(self):
        """Seconds the head call has waited, or None when the queue is empty."""
        try:
            head_call = self.queue.peek()
        except IndexError:  # "Queue Underflow" / "Queue is empty"
            return None
        return head_call.wait_seconds(self.clock())

    def waiting_calls(self) -> list:
        """Walk the linked list from head to tail, like the slides' search loop."""
        calls = []
        current = self.queue.llist.head
        while current is not None:
            calls.append(current.data)
            current = current.next
        return calls

    def snapshot(self) -> dict:
        """Everything the web page needs to draw the queue."""
        now = self.clock()
        head_wait = self.check_wait_time()
        last = None
        if self.last_answered is not None:
            call, waited = self.last_answered
            last = {"id": call.call_id, "caller": call.caller, "waited_seconds": round(waited, 1)}
        return {
            "now": now,
            "size": self.queue.size(),
            "calls": [call.to_dict(now) for call in self.waiting_calls()],
            "head_wait_seconds": None if head_wait is None else round(head_wait, 1),
            "answered_count": self.answered_count,
            "last_answered": last,
        }
