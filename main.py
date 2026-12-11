"""Start the web app:  uv run main.py   then open http://127.0.0.1:8001"""

import socket
import sys
import threading
import webbrowser

import uvicorn

HOST = "127.0.0.1"
# Each of my web apps has its own port, so they can run at the same time:
# call-center-queue 8001, open-methods-root-finder 8002, census-income-ml 8003.
PORT = 8001


def port_in_use(host: str, port: int) -> bool:
    """True if another program is already using this address."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        if s.connect_ex((host, port)) == 0:  # something answered: a server is running there
            return True
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        try:
            s.bind((host, port))
        except OSError:
            return True
    return False


def main():
    url = f"http://{HOST}:{PORT}"
    if port_in_use(HOST, PORT):
        # Stop here instead of opening the browser on whatever is already using the port.
        print(
            f"Port {PORT} is already in use, so Call Center Queue can't start.\n"
            f"Another program (maybe this app in another terminal) is running at {url}.\n"
            f"Stop it with Ctrl+C in its terminal, then run  uv run main.py  again."
        )
        sys.exit(1)
    print(f"Call Center Queue running at {url}  (Ctrl+C to stop)")
    # open the page in the default browser once the server has started
    threading.Timer(1.5, lambda: webbrowser.open(url)).start()
    uvicorn.run("app.main:app", host=HOST, port=PORT)


if __name__ == "__main__":
    main()
