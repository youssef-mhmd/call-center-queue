"""Start the web app:  uv run main.py   then open http://127.0.0.1:8000"""

import threading
import webbrowser

import uvicorn

HOST = "127.0.0.1"
PORT = 8000


def main():
    url = f"http://{HOST}:{PORT}"
    print(f"Call Center Queue running at {url}  (Ctrl+C to stop)")
    # open the page in the default browser once the server has started
    threading.Timer(1.5, lambda: webbrowser.open(url)).start()
    uvicorn.run("app.main:app", host=HOST, port=PORT)


if __name__ == "__main__":
    main()
