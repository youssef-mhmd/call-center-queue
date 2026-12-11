from fastapi.testclient import TestClient

from app.call_center import CallCenter


class FakeClock:
    def __init__(self):
        self.t = 1000.0

    def __call__(self):
        return self.t


def test_calls_are_answered_in_arrival_order_with_wait_times():
    clock = FakeClock()
    center = CallCenter(clock=clock)

    center.new_call("Alice")
    clock.t += 5
    center.new_call("Bob")
    clock.t += 3

    # head (Alice) has waited 8 seconds
    assert center.check_wait_time() == 8

    call, waited = center.answer_call()
    assert call.caller == "Alice" and waited == 8

    # Bob is now the head and has waited 3 seconds
    assert center.check_wait_time() == 3
    call, waited = center.answer_call()
    assert call.caller == "Bob"

    assert center.answer_call() is None
    assert center.check_wait_time() is None
    assert center.answered_count == 2


def test_blank_name_gets_default():
    center = CallCenter()
    assert center.new_call("   ").caller == "Caller 1"


def test_web_api_flow():
    from app import main

    client = TestClient(main.app)
    client.post("/api/reset")

    assert client.get("/").status_code == 200
    assert client.post("/api/answer").status_code == 409

    client.post("/api/calls", json={"caller": "Alice"})
    client.post("/api/calls", json={"caller": "Bob"})
    state = client.get("/api/state").json()
    assert [c["caller"] for c in state["calls"]] == ["Alice", "Bob"]
    assert client.get("/api/wait-time").json()["wait_seconds"] is not None

    answered = client.post("/api/answer").json()
    assert "Alice" in answered["operation"]
    assert [c["caller"] for c in answered["state"]["calls"]] == ["Bob"]
