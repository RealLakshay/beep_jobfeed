1. **`normalize_city` (First failure):** `CITY_ALIASES` keys are lowercase (`"bangalore"`), so `CITY_ALIASES.get("Bangalore")` misses and falls back to `c.title()` (`"Bangalore"`). Lowercase `c` before checking the dictionary.
2. **`min_years` (Second failure):** `nums[-1]` grabs the *highest* number (`"0-2 yrs"` returns `2` instead of `0`). Use `min(int(n) for n in nums)` so `"0-2 yrs"` returns `0`.
3. **`dedupe` (Third failure):** The deduplication key `(j["company"], j["title"], j["city"])` is case-sensitive and doesn't normalize city aliases, so `"Data Analyst"` in `"Pune"` and `"DATA ANALYST"` in `"pune"` won't match.

# Implementation notes
- The feed had no general city/role search or HTTP endpoint.
- Added `search()` with normalized city/title filters, fresher-only default, deduplication, and newest-first ordering.
- Added `GET /jobs`; it reads `city` and `q` and returns JSON.
- Added tests for aliases, case-insensitive role matching, fresher defaults, deduplication, empty results, endpoint filtering, and 404s.
- No third-party web framework was added; the API uses Python's standard library.
- Run tests: `python -m pytest -v`.
- Run locally from this folder: `python -m jobfeed.server`.
- Check the endpoint from another terminal: `curl.exe "http://127.0.0.1:8000/jobs?city=Pune&q=analyst"`.
- This is verified as a local runnable demo, not a production deployment configuration.
