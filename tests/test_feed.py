import json

import pytest

from jobfeed.feed import (
    dedupe,
    fresher_feed,
    is_fresher,
    load,
    min_years,
    normalize_city,
    search,
)


@pytest.mark.parametrize(
    ("city", "expected"),
    [
        ("  BANGALORE ", "Bengaluru"),
        ("Gurgaon", "Gurugram"),
        ("delhi", "New Delhi"),
        ("Navi Mumbai", "Mumbai"),
        ("  PUNE  ", "Pune"),
    ],
)
def test_normalize_city_aliases_and_whitespace(city, expected):
    assert normalize_city(city) == expected


@pytest.mark.parametrize(
    ("experience", "expected"),
    [
        ("0-2 yrs", 0),
        ("1-3 years", 1),
        ("5+ years", 5),
        ("FRESHER", 0),
        ("Summer Internship", 0),
        ("Experience not specified", None),
    ],
)
def test_min_years_handles_ranges_special_cases_and_missing_numbers(experience, expected):
    assert min_years(experience) == expected


@pytest.mark.parametrize(
    ("experience", "expected"),
    [
        ("0-2 years", True),
        ("1-3 years", True),
        ("2-4 years", False),
        ("5+ years", False),
        ("Internship", True),
        ("Not specified", False),
    ],
)
def test_is_fresher_boundary_cases(experience, expected):
    job = {"experience": experience}
    assert is_fresher(job) is expected


def test_load_reads_json_from_a_given_path(tmp_path):
    jobs = [{"id": "test-job", "title": "Analyst"}]
    path = tmp_path / "jobs.json"
    path.write_text(json.dumps(jobs), encoding="utf-8")

    assert load(path) == jobs


def test_fresher_feed_filters_deduplicates_and_normalizes_without_mutating_input():
    fresher = {
        "id": "first",
        "company": "Acme",
        "title": "Developer",
        "city": "bangalore",
        "experience": "Fresher",
    }
    duplicate = {
        "id": "duplicate",
        "company": "ACME",
        "title": "DEVELOPER",
        "city": "Bengaluru",
        "experience": "Fresher",
    }
    experienced = {
        "id": "experienced",
        "company": "Other",
        "title": "Analyst",
        "city": "Pune",
        "experience": "3+ years",
    }

    result = fresher_feed([fresher, duplicate, experienced])

    assert [job["id"] for job in result] == ["first"]
    assert result[0]["city"] == "Bengaluru"
    assert fresher["city"] == "bangalore"

def test_city_aliases_ignore_case():
    assert normalize_city("bangalore") == "Bengaluru"
    assert normalize_city("Bangalore") == "Bengaluru"
    assert normalize_city("PUNE") == "Pune"

def test_min_years_takes_the_lowest_number():
    assert min_years("0-2 yrs") == 0
    assert min_years("1-3 years") == 1
    assert min_years("5+ years") == 5

def test_dedupe_ignores_case_and_tracking_params():
    a = {"company": "Acme Labs", "title": "Data Analyst", "city": "Pune", "url": "https://x/1"}
    b = {"company": "Acme Labs", "title": "DATA ANALYST", "city": "pune", "url": "https://x/1?utm_source=feed"}
    assert len(dedupe([a, b])) == 1

def test_search_filters_and_sorts_newest_first():
    jobs = [
        {"id": "older", "company": "Acme", "title": "Data Analyst", "city": "PUNE",
         "experience": "0-2 years", "posted_on": "2026-01-01"},
        {"id": "newer", "company": "Other", "title": "Junior Analyst", "city": "Pune",
         "experience": "Fresher", "posted_on": "2026-02-01"},
        {"id": "other-city", "company": "Acme", "title": "Data Analyst", "city": "Delhi",
         "experience": "Fresher", "posted_on": "2026-03-01"},
    ]

    result = search(jobs, city="pune", role_contains="analyst")

    assert [job["id"] for job in result] == ["newer", "older"]
    assert all(job["city"] == "Pune" for job in result)

def test_search_can_include_non_fresher_jobs():
    jobs = [
        {"id": "experienced", "company": "Acme", "title": "Data Analyst", "city": "Pune",
         "experience": "3-5 years", "posted_on": "2026-01-01"},
    ]

    assert [job["id"] for job in search(jobs, fresher_only=False)] == ["experienced"]

def test_search_matches_city_alias_and_role_case_insensitively():
    jobs = [
        {"id": "backend", "company": "Acme", "title": "Backend Developer", "city": "Bangalore",
         "experience": "Fresher", "posted_on": "2026-01-01"},
    ]

    result = search(jobs, city="BENGALURU", role_contains="BACK")

    assert [job["id"] for job in result] == ["backend"]
    assert result[0]["city"] == "Bengaluru"

def test_search_defaults_to_fresher_jobs_when_filters_are_omitted():
    jobs = [
        {"id": "fresher", "company": "Acme", "title": "Analyst", "city": "Pune",
         "experience": "Fresher", "posted_on": "2026-01-01"},
        {"id": "experienced", "company": "Other", "title": "Analyst", "city": "Delhi",
         "experience": "3+ years", "posted_on": "2026-02-01"},
    ]

    assert [job["id"] for job in search(jobs)] == ["fresher"]

def test_search_deduplicates_case_and_city_variants():
    jobs = [
        {"id": "first", "company": "Acme", "title": "Data Analyst", "city": "Pune",
         "experience": "Fresher", "posted_on": "2026-01-01"},
        {"id": "duplicate", "company": "ACME", "title": "DATA ANALYST", "city": "pune",
         "experience": "Fresher", "posted_on": "2026-02-01"},
    ]

    assert [job["id"] for job in search(jobs)] == ["first"]

def test_search_returns_no_results_for_nonmatching_filters():
    jobs = [
        {"id": "analyst", "company": "Acme", "title": "Data Analyst", "city": "Pune",
         "experience": "Fresher", "posted_on": "2026-01-01"},
    ]

    assert search(jobs, city="Mumbai", role_contains="engineer") == []


def test_search_with_no_filters_returns_all_freshers_newest_first():
    jobs = [
        {"id": "old", "company": "Acme", "title": "Analyst", "city": "Pune",
         "experience": "Fresher", "posted_on": "2026-01-01"},
        {"id": "new", "company": "Other", "title": "Developer", "city": "Delhi",
         "experience": "0-2 years", "posted_on": "2026-02-01"},
        {"id": "senior", "company": "Third", "title": "Manager", "city": "Mumbai",
         "experience": "5+ years", "posted_on": "2026-03-01"},
    ]

    assert [job["id"] for job in search(jobs)] == ["new", "old"]


def test_search_treats_blank_filters_as_unset():
    jobs = [
        {"id": "fresher", "company": "Acme", "title": "Analyst", "city": "Pune",
         "experience": "Fresher", "posted_on": "2026-01-01"},
    ]

    assert [job["id"] for job in search(jobs, city="", role_contains="   ")] == ["fresher"]
