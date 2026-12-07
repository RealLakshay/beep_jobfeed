import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import App from "./App.jsx";

const jobs = [
  {
    id: "analyst",
    company: "Acme",
    title: "Data Analyst",
    city: "Pune",
    experience: "0-2 years",
    posted_on: "2026-03-01",
    url: "https://example.com/analyst",
  },
  {
    id: "developer",
    company: "Pixel",
    title: "Frontend Developer",
    city: "Bangalore",
    experience: "Internship",
    posted_on: "2026-03-05",
    url: "https://example.com/developer",
  },
  {
    id: "senior",
    company: "Orbit",
    title: "Senior Analyst",
    city: "Pune",
    experience: "5+ years",
    posted_on: "2026-03-10",
    url: "https://example.com/senior",
  },
];

describe("job feed page", () => {
  it("shows fresher jobs only, newest first, with coming-soon role buttons", () => {
    render(<App jobs={jobs} />);

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(2);
    expect(within(cards[0]).getByRole("heading", { name: "Frontend Developer" })).toBeTruthy();
    expect(within(cards[1]).getByRole("heading", { name: "Data Analyst" })).toBeTruthy();
    expect(screen.queryByText("Senior Analyst")).toBeNull();
    expect(within(cards[0]).getByRole("button", { name: /view role/i })).toBeTruthy();
  });

  it("shows Coming soon when any role button is clicked without navigating away", () => {
    render(<App jobs={jobs} />);

    const roleButtons = screen.getAllByRole("button", { name: /view role/i });
    expect(roleButtons).toHaveLength(2);

    fireEvent.click(roleButtons[0]);
    fireEvent.click(screen.getByRole("button", { name: /view role/i }));

    expect(screen.getAllByRole("button", { name: "Coming soon" })).toHaveLength(2);
    expect(screen.queryByRole("link", { name: /view role/i })).toBeNull();
  });

  it("filters cards when a city is selected", () => {
    render(<App jobs={jobs} />);

    fireEvent.change(screen.getByRole("combobox", { name: "Filter by city" }), {
      target: { value: "Pune" },
    });

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Data Analyst" })).toBeTruthy();
  });

  it("filters role titles as the search box changes", () => {
    render(<App jobs={jobs} />);

    fireEvent.change(screen.getByRole("searchbox", { name: "Search job titles" }), {
      target: { value: "frontend" },
    });

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Frontend Developer" })).toBeTruthy();
  });

  it("shows an empty state and clears both filters", () => {
    render(<App jobs={jobs} />);

    fireEvent.change(screen.getByRole("searchbox", { name: "Search job titles" }), {
      target: { value: "astronaut" },
    });
    expect(screen.getByRole("heading", { name: "No fresh roles found" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(screen.getAllByRole("article")).toHaveLength(2);
  });
});
