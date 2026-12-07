const CITY_ALIASES = {
  bangalore: "Bengaluru",
  gurgaon: "Gurugram",
  delhi: "New Delhi",
  "navi mumbai": "Mumbai",
};

export function normalizeCity(city) {
  const cleaned = city.trim();
  return (
    CITY_ALIASES[cleaned.toLowerCase()] ??
    cleaned.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

export function minYears(experience) {
  const normalized = experience.toLowerCase();
  if (normalized.includes("fresher") || normalized.includes("intern")) {
    return 0;
  }

  const years = (normalized.match(/\d+/g) ?? []).map(Number);
  return years.length > 0 ? Math.min(...years) : null;
}

export function isFresher(job) {
  const years = minYears(job.experience);
  return years !== null && years <= 1;
}

export function getFresherJobs(jobs) {
  const seen = new Set();
  const freshJobs = [];

  for (const job of jobs) {
    const city = normalizeCity(job.city);
    const key = [
      job.company.trim().toLowerCase(),
      job.title.trim().toLowerCase(),
      city.toLowerCase(),
    ].join("|");
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);

    if (isFresher(job)) {
      freshJobs.push({ ...job, city });
    }
  }

  return freshJobs.sort((first, second) =>
    second.posted_on.localeCompare(first.posted_on),
  );
}

export function filterJobs(jobs, city = "", roleQuery = "") {
  const normalizedCity = city ? normalizeCity(city).toLowerCase() : "";
  const normalizedRole = roleQuery.trim().toLowerCase();

  return getFresherJobs(jobs).filter((job) => {
    const matchesCity =
      !normalizedCity || job.city.toLowerCase() === normalizedCity;
    const matchesRole =
      !normalizedRole || job.title.toLowerCase().includes(normalizedRole);
    return matchesCity && matchesRole;
  });
}

export function getAvailableCities(jobs) {
  return [...new Set(getFresherJobs(jobs).map((job) => job.city))].sort(
    (first, second) => first.localeCompare(second),
  );
}
