import { useMemo, useState } from "react";

import rawJobs from "../../data/jobs.json";
import { filterJobs, getAvailableCities } from "./jobs.js";

function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function JobCard({ job }) {
  const [comingSoon, setComingSoon] = useState(false);

  return (
    <article className="job-card">
      <div className="job-card__topline">
        <span className="job-company">{job.company}</span>
        <span className="experience-pill">{job.experience}</span>
      </div>
      <h2>{job.title}</h2>
      <div className="job-meta">
        <span>{job.city}</span>
        <span aria-hidden="true">·</span>
        <span>Posted {formatDate(job.posted_on)}</span>
      </div>
      <button
        className="job-link"
        onClick={() => setComingSoon(true)}
        type="button"
      >
        {comingSoon ? "Coming soon" : <>View role <span aria-hidden="true">↗</span></>}
      </button>
    </article>
  );
}

export default function App({ jobs = rawJobs }) {
  const [city, setCity] = useState("");
  const [roleQuery, setRoleQuery] = useState("");
  const cities = useMemo(() => getAvailableCities(jobs), [jobs]);
  const results = useMemo(
    () => filterJobs(jobs, city, roleQuery),
    [jobs, city, roleQuery],
  );

  function clearFilters() {
    setCity("");
    setRoleQuery("");
  }

  return (
    <main className="page-shell">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Beep home">
          <span className="brand-mark" aria-hidden="true">
            b.
          </span>
          beep
        </a>
        <span className="header-note">A little closer to your first job</span>
      </header>

      <section className="hero" aria-labelledby="page-title">
        <div className="hero-copy">
          <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
          <h1 id="page-title">
            Good jobs for
            <br />
            <span>first beginnings.</span>
          </h1>
          <p className="hero-description">
            Fresh opportunities, made easier to find. Every role here welcomes
            early-career talent.
          </p>
        </div>
        <div className="hero-stamp" aria-hidden="true">
          <span>FRESH</span>
          <strong>starts</strong>
          <span>WELCOME</span>
        </div>
      </section>

      <section className="search-panel" aria-label="Filter job listings">
        <label className="filter-field">
          <span>Search roles</span>
          <input
            type="search"
            aria-label="Search job titles"
            placeholder="Try “designer” or “analyst”"
            value={roleQuery}
            onChange={(event) => setRoleQuery(event.target.value)}
          />
        </label>
        <label className="filter-field city-field">
          <span>City</span>
          <select
            aria-label="Filter by city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
          >
            <option value="">All cities</option>
            {cities.map((cityName) => (
              <option key={cityName} value={cityName}>
                {cityName}
              </option>
            ))}
          </select>
        </label>
        <button className="clear-button" onClick={clearFilters} type="button">
          Clear
        </button>
      </section>

      <section className="results-section" aria-labelledby="results-title">
        <div className="results-heading">
          <div>
            <p className="eyebrow">THE FRESH FEED</p>
            <h2 id="results-title">Find your kind of work.</h2>
          </div>
          <p className="result-count" aria-live="polite">
            {results.length} {results.length === 1 ? "role" : "roles"}
          </p>
        </div>

        {results.length > 0 ? (
          <div className="job-grid">
            {results.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-spark" aria-hidden="true">
              ✳
            </span>
            <h3>No fresh roles found</h3>
            <p>Try a different title or choose another city.</p>
            <button className="clear-button" onClick={clearFilters} type="button">
              Clear filters
            </button>
          </div>
        )}
      </section>

      <footer className="site-footer">
        <span>Made for the first step.</span>
        <span>Updated from the job feed</span>
      </footer>
    </main>
  );
}
