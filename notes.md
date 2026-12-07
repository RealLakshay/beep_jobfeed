1. **Debugging:** `normalize_city` missed aliases when city casing differed; lookup now uses lowercase.
2. **Debugging:** `min_years` chose the largest range value; it now uses the smallest accepted year.
3. **Debugging:** `dedupe` compared city/title/company case-sensitively; keys now normalize these fields.
# Backend
- Added `search()` filters for city and title, fresher-only by default, deduplication, and newest-first results.
- Added standard-library `GET /jobs` JSON endpoint and backend tests.
# Frontend
- Built a mobile-first React page with city and role filters, using `data/jobs.json`.
- Every “View role” button now displays “Coming soon” instead of navigating away.
- Added 26 frontend tests and GitHub Pages deployment; live at https://reallakshay.github.io/beep_jobfeed/.
