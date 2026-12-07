import json
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.error import HTTPError
from urllib.request import urlopen

import pytest

from jobfeed.server import make_handler


def test_get_jobs_filters_by_city_and_query():
    jobs = [
        {
            "id": "analyst",
            "company": "Acme",
            "title": "Data Analyst",
            "city": "PUNE",
            "experience": "Fresher",
            "posted_on": "2026-01-01",
        },
        {
            "id": "designer",
            "company": "Acme",
            "title": "Graphic Designer",
            "city": "Pune",
            "experience": "Fresher",
            "posted_on": "2026-02-01",
        },
        {
            "id": "senior",
            "company": "Acme",
            "title": "Senior Analyst",
            "city": "Pune",
            "experience": "5+ years",
            "posted_on": "2026-03-01",
        },
    ]
    server = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(jobs))
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()

    try:
        with urlopen("http://127.0.0.1:{}/jobs".format(server.server_port)) as response:
            all_freshers = json.loads(response.read())
        assert [job["id"] for job in all_freshers] == ["designer", "analyst"]

        with urlopen(
            "http://127.0.0.1:{}/jobs?city=Pune&q=Data%20Analyst".format(server.server_port)
        ) as response:
            assert response.headers["Content-Type"] == "application/json; charset=utf-8"
            result = json.loads(response.read())
        assert [job["id"] for job in result] == ["analyst"]

        with pytest.raises(HTTPError) as error:
            urlopen("http://127.0.0.1:{}/unknown".format(server.server_port))
        assert error.value.code == 404
    finally:
        server.shutdown()
        server.server_close()
        thread.join()
