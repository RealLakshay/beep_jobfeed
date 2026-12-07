# job-feed-starter 

A small Python job feed. `jobfeed/feed.py` cleans `data/jobs.json` (325 fictional posts) into a fresher-only feed.

## Run and test

From the project directory:

```powershell
python -m pip install pytest
python -m pytest -v
python -m jobfeed.server
```

The API listens locally at `http://127.0.0.1:8000`. Keep the server running,
open another terminal, and check the sample filter with:

```powershell
curl.exe "http://127.0.0.1:8000/jobs?city=Pune&q=analyst"
```

The endpoint returns fresher jobs as JSON, sorted newest first. The `city` and
`q` filters are optional; `q` searches job titles.

## React frontend

The static React app bundles `data/jobs.json`, so it does not need the Python
API to run:

```powershell
cd frontend
npm ci
npm test
npm run dev
```

Create a production build with `npm run build`. A GitHub Actions workflow
builds, tests, and deploys the frontend to GitHub Pages on pushes to `main`.
Enable **Settings → Pages → Build and deployment → GitHub Actions** once in
the repository settings to allow the workflow to publish.
