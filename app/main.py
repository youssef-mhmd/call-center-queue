"""FastAPI web server: a small JSON API plus the web page.

The page is a React app. Its source is in frontend/, and its built files are
in app/static (committed, so no Node is needed to run the project).
"""

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from app.call_center import CallCenter

STATIC_DIR = Path(__file__).parent / "static"

app = FastAPI(title="Call Center Queue")
center = CallCenter()


class NewCallRequest(BaseModel):
    caller: str = ""


@app.get("/")
def index():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/api/state")
def get_state():
    return center.snapshot()


@app.post("/api/calls")
def new_call(body: NewCallRequest):
    call = center.new_call(body.caller)
    return {
        "operation": f"enqueue -> insert_at_tail: call #{call.call_id} ({call.caller}) is the new tail",
        "state": center.snapshot(),
    }


@app.post("/api/answer")
def answer_call():
    result = center.answer_call()
    if result is None:
        raise HTTPException(status_code=409, detail="The queue is empty, there is no call to answer.")
    call, waited = result
    return {
        "operation": (
            f"dequeue -> delete_from_head: agent answered call #{call.call_id} "
            f"({call.caller}) after {waited:.1f}s"
        ),
        "state": center.snapshot(),
    }


@app.get("/api/wait-time")
def wait_time():
    seconds = center.check_wait_time()
    if seconds is None:
        return {"operation": "peek: the queue is empty", "wait_seconds": None}
    head = center.queue.peek()
    return {
        "operation": f"peek -> head is call #{head.call_id} ({head.caller}), waiting {seconds:.1f}s",
        "wait_seconds": round(seconds, 1),
    }


@app.post("/api/reset")
def reset():
    global center
    center = CallCenter()
    return {"operation": "reset: new empty queue", "state": center.snapshot()}


app.mount("/assets", StaticFiles(directory=STATIC_DIR / "assets"), name="assets")
