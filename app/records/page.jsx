"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  EmptyState,
  ErrorMessage,
  LoadingState,
} from "../../components/students/Feedback";
import { apiRequest } from "../../lib/apiRequest";

export default function RecordsPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    apiRequest("/api/records", {}, "Unable to load academic records.")
      .then((result) => setRecords(result.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const matches = records.filter((record) =>
    String(record.studentId || "")
      .toLowerCase()
      .includes(filter.trim().toLowerCase()),
  );

  return (
    <main className="student-page">
      <Link className="student-back" href="/">
        Back to home
      </Link>
      <section className="student-panel">
        <div className="student-header">
          <div>
            <h1>Academic records</h1>
            <p>
              Review recorded courses and grades. Open a student profile for
              full academic history.
            </p>
          </div>
          <div className="student-actions">
            <Link href="/students">Students</Link>
          </div>
        </div>

        <form
          className="student-search"
          onSubmit={(event) => event.preventDefault()}
        >
          <label htmlFor="record-search" className="visually-hidden">
            Filter by student ID
          </label>
          <input
            id="record-search"
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter by student ID"
          />
        </form>

        <ErrorMessage message={error} />
        {loading ? <LoadingState message="Loading academic records..." /> : null}
        {!loading && !error && matches.length === 0 ? (
          <EmptyState message="No academic records match this filter." />
        ) : null}

        {!loading && matches.length > 0 ? (
          <div className="student-table-wrap">
            <table className="student-table">
              <thead>
                <tr>
                  <th scope="col">Student ID</th>
                  <th scope="col">Name</th>
                  <th scope="col">Course</th>
                  <th scope="col">Year</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((record) => (
                  <tr key={record._id}>
                    <td>{record.studentId}</td>
                    <td>{record.name}</td>
                    <td>{record.course}</td>
                    <td>{record.year}</td>
                    <td>
                      <Link href={`/students/${encodeURIComponent(record.studentId)}`}>
                        View student
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </main>
  );
}
