"""
Entry point for the GitHub Pages version, where Python runs in the browser
(Pyodide) and there is no FastAPI server.

The page calls run(action, ...) the way the local version calls /api/...,
and gets back the same JSON. It uses the same app/actions.py functions.
"""

import json

from app import actions
from app.call_center import CallCenter

center = CallCenter()


def run(action: str, caller: str = "") -> str:
    """Do one action and return the result as a JSON string."""
    global center
    if action == "state":
        result = actions.get_state(center)
    elif action == "new_call":
        result = actions.new_call(center, caller)
    elif action == "answer":
        try:
            result = actions.answer_call(center)
        except actions.EmptyQueueError as err:
            result = {"error": str(err)}
    elif action == "wait_time":
        result = actions.wait_time(center)
    elif action == "reset":
        center = CallCenter()
        result = actions.reset_state(center)
    else:
        result = {"error": f"unknown action: {action}"}
    return json.dumps(result)
