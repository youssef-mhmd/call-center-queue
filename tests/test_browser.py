"""app/browser.py is what the GitHub Pages version runs in the browser (Pyodide)."""

import json

from app import browser


def run(action, caller=""):
    return json.loads(browser.run(action, caller))


def test_browser_flow_matches_the_server():
    run("reset")
    assert run("answer") == {"error": "The queue is empty, there is no call to answer."}
    assert run("wait_time")["wait_seconds"] is None

    assert "call #1 (Alice)" in run("new_call", "Alice")["operation"]
    assert "call #2 (Caller 2)" in run("new_call", "")["operation"]
    state = run("state")
    assert [c["caller"] for c in state["calls"]] == ["Alice", "Caller 2"]

    answered = run("answer")
    assert "call #1 (Alice)" in answered["operation"]
    assert answered["state"]["size"] == 1

    assert run("reset")["state"]["size"] == 0


def test_unknown_action():
    assert "error" in run("nope")
