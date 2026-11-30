"use client";

import { useState, type FormEvent } from "react";

interface BookDoc {
  key: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
}

export default function BookSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BookDoc[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const topic = query.trim();
    if (!topic) {
      setError("Enter a science topic to search.");
      setResults([]);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(topic)}&limit=8`,
      );
      if (!response.ok) throw new Error("Unable to search Open Library.");
      const payload = await response.json();
      setResults(Array.isArray(payload.docs) ? payload.docs : []);
      if (!payload.docs?.length) setError("No books matched that topic.");
    } catch (err) {
      setResults([]);
      setError(err instanceof Error ? err.message : "Unable to search Open Library.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="search-container">
      <form className="student-search" onSubmit={handleSearch}>
        <label htmlFor="search-input" className="visually-hidden">
          Search science books
        </label>
        <input
          id="search-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Enter a science topic (e.g., biology, physics)"
        />
        <button type="submit" id="search-button" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>
      {error ? <p>{error}</p> : null}
      <div id="results-container">
        {results.map((book) => (
          <article key={book.key} className="record-card" style={{ marginTop: "0.75rem" }}>
            <h3>{book.title || "Untitled"}</h3>
            <p>
              {(book.author_name || ["Unknown author"]).join(", ")}
              {book.first_publish_year ? ` · ${book.first_publish_year}` : ""}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
