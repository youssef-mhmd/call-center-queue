"""FastAPI web server: a small JSON API plus the web page.

The page is a React app. Its source is in frontend/, and its built files are
in app/static (committed, so no Node is needed to run the project).
What each endpoint does is in app/actions.py, which the GitHub Pages version
also runs in the browser.
"""

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from app import actions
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
    return actions.get_state(center)


@app.post("/api/calls")
def new_call(body: NewCallRequest):
    return actions.new_call(center, body.caller)


@app.post("/api/answer")
def answer_call():
    try:
        return actions.answer_call(center)
    except actions.EmptyQueueError as err:
        raise HTTPException(status_code=409, detail=str(err))


@app.get("/api/wait-time")
def wait_time():
    return actions.wait_time(center)


@app.post("/api/reset")
def reset():
    global center
    center = CallCenter()
    return actions.reset_state(center)


app.mount("/assets", StaticFiles(directory=STATIC_DIR / "assets"), name="assets")
