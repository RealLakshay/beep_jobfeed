"""HTTP API for searching the job feed."""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

from .feed import load, search


def make_handler(jobs):
    class JobsHandler(BaseHTTPRequestHandler):
        def do_GET(self):
            request = urlsplit(self.path)
            if request.path != "/jobs":
                self.send_error(404)
                return

            params = parse_qs(request.query)
            results = search(
                jobs,
                city=params.get("city", [None])[0],
                role_contains=params.get("q", [None])[0],
            )
            body = json.dumps(results).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

    return JobsHandler


def serve(host="127.0.0.1", port=8000):
    with ThreadingHTTPServer((host, port), make_handler(load())) as server:
        server.serve_forever()


if __name__ == "__main__":
    serve()
