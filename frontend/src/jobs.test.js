import { describe, expect, it } from "vitest";

import {
  filterJobs,
  getAvailableCities,
  getFresherJobs,
  isFresher,
  minYears,
  normalizeCity,
} from "./jobs.js";

const sampleJobs = [
  {
    id: "older-analyst",
    company: "Acme",
    title: "Data Analyst",
    city: "Pune",
    experience: "0-2 years",
    posted_on: "2026-01-01",
  },
  {
    id: "newer-developer",
    company: "Pixel",
    title: "Frontend Developer",
    city: "Bangalore",
    experience: "Internship",
    posted_on: "2026-02-01",
  },
  {
    id: "senior",
    company: "Orbit",
    title: "Senior Analyst",
    city: "Pune",
    experience: "5+ years",
    posted_on: "2026-03-01",
  },
  {
    id: "unknown",
    company: "Lotus",
    title: "Coordinator",
    city: "Gurgaon",
    experience: "Not specified",
    posted_on: "2026-04-01",
  },
];

describe("job data helpers", () => {
  it.each([
    ["  BANGALORE ", "Bengaluru"],
    ["Gurgaon", "Gurugram"],
    ["delhi", "New Delhi"],
    ["navi mumbai", "Mumbai"],
    ["  PUNE ", "Pune"],
  ])("normalizes %s to %s", (city, expected) => {
    expect(normalizeCity(city)).toBe(expected);
  });

  it.each([
    ["0-2 years", 0],
    ["1-3 years", 1],
    ["5+ years", 5],
    ["Fresher welcome", 0],
    ["Summer Internship", 0],
    ["Not specified", null],
  ])("finds the minimum experience for %s", (experience, expected) => {
    expect(minYears(experience)).toBe(expected);
  });

  it.each([
    ["0-2 years", true],
    ["1-3 years", true],
    ["2-4 years", false],
    ["Fresher", true],
    ["Internship", true],
    ["Not specified", false],
  ])("classifies %s as fresher: %s", (experience, expected) => {
    expect(isFresher({ experience })).toBe(expected);
  });

  it("keeps fresher roles only, normalizes cities, and sorts newest first", () => {
    const result = getFresherJobs(sampleJobs);

    expect(result.map((job) => job.id)).toEqual([
      "newer-developer",
      "older-analyst",
    ]);
    expect(result[0].city).toBe("Bengaluru");
  });

  it("filters by normalized city and case-insensitive title substring", () => {
    expect(
      filterJobs(sampleJobs, "pune", "ANAL").map((job) => job.id),
    ).toEqual(["older-analyst"]);
  });

  it("treats blank filters as unset and lists only cities with fresh roles", () => {
    expect(filterJobs(sampleJobs, " ", "  ")).toHaveLength(2);
    expect(getAvailableCities(sampleJobs)).toEqual(["Bengaluru", "Pune"]);
  });

  it("removes case- and alias-equivalent duplicates without mutating input", () => {
    const duplicateJobs = [
      { ...sampleJobs[1], city: "bangalore" },
      {
        ...sampleJobs[1],
        id: "duplicate",
        city: "Bengaluru",
        title: "FRONTEND DEVELOPER",
      },
    ];

    expect(getFresherJobs(duplicateJobs).map((job) => job.id)).toEqual([
      "newer-developer",
    ]);
    expect(duplicateJobs[0].city).toBe("bangalore");
  });
});
