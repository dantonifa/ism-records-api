'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import '../../students/students.css';

export default function GradeReviewPage() {
  const [submissions, setSubmissions] = useState([]);
  const [message, setMessage] = useState('');
  const [filters, setFilters] = useState({});
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const loadVersion = useRef(0);

  async function load(activeFilters = {}) {
    const version = ++loadVersion.current;
    setLoading(true);
    try {
      const params = new URLSearchParams(activeFilters);
      const response = await fetch(`/api/secretary/grades?${params}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (version !== loadVersion.current) return;
      setSubmissions(data.data);
      setSelected([]);
    } catch (error) {
      if (version !== loadVersion.current) return;
      setSubmissions([]);
      setSelected([]);
      setMessage(error.message || 'Unable to load submissions');
    } finally {
      if (version === loadVersion.current) setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function review(event, submission, action) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(
        `/api/secretary/grades/${submission._id}/${action}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            action === 'approve'
              ? { year: Number(form.get('year')) }
              : { rejectionReason: form.get('reason') }
          ),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage(
        `Submission ${action === 'approve' ? 'approved' : 'rejected'}.`
      );
      await load(filters);
    } catch (error) {
      setMessage(error.message || 'Unable to review submission');
    }
  }

  function filterSubmissions(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nextFilters = {};
    for (const field of ['teacherId', 'subjectId', 'term']) {
      const value = String(form.get(field)).trim();
      if (value) nextFilters[field] = value;
    }
    setMessage('');
    setFilters(nextFilters);
    load(nextFilters);
  }

  async function approveBatch(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/secretary/grades/batch-approve', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year: Number(form.get('year')),
          submissionIds: selected,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage(`${data.data.length} submissions approved.`);
      await load(filters);
    } catch (error) {
      setMessage(error.message || 'Unable to approve submissions');
    }
  }

  return (
    <main className="student-page">
      <Link className="student-back" href="/">
        Back to home
      </Link>
      <h1>Pending grades</h1>
      <section className="student-panel">
        <form className="student-form" onSubmit={filterSubmissions}>
          <div className="student-form-grid">
            <label className="student-field">
              Teacher database ID <input name="teacherId" />
            </label>
            <label className="student-field">
              Subject <input name="subjectId" />
            </label>
            <label className="student-field">
              Term <input name="term" />
            </label>
          </div>
          <div>
            <button type="submit">Filter</button>
          </div>
        </form>
        <p role="status" className="student-status">
          {message}
        </p>
        {loading && <p className="student-loading">Loading submissions...</p>}
        {!loading && !submissions.length && !message && (
          <p className="student-empty">No pending submissions.</p>
        )}
        <p className="student-hint">
          All selected submissions must be for the same school year.
        </p>
        <form className="student-form" onSubmit={approveBatch}>
          <div className="student-form-grid">
            <label className="student-field">
              School year <input name="year" type="number" min="1" required />
            </label>
          </div>
          <div>
            <button type="submit" disabled={!selected.length || loading}>
              Approve selected ({selected.length})
            </button>
          </div>
        </form>
      </section>
      {submissions.map((submission) => (
        <section className="student-panel" key={submission._id}>
          <label className="student-field-inline">
            <input
              type="checkbox"
              checked={selected.includes(submission._id)}
              disabled={
                loading ||
                (!selected.includes(submission._id) && selected.length >= 50)
              }
              onChange={(event) => {
                const checked = event.target.checked;
                setSelected((current) =>
                  checked
                    ? [...current, submission._id]
                    : current.filter((id) => id !== submission._id)
                );
              }}
            />
            Select for batch approval
          </label>
          <h2>
            {submission.subjectId} — {submission.courseSection},{' '}
            {submission.term}
          </h2>
          <p>Teacher database ID: {submission.teacherId}</p>
          <ul>
            {submission.grades.map((grade) => (
              <li key={grade.studentId}>
                {grade.studentId}:{' '}
                {grade.operation === 'remove'
                  ? 'Remove grade'
                  : `Set grade to ${grade.score}`}
                {grade.expectedScore !== undefined &&
                  ` (current grade: ${grade.expectedScore ?? 'not graded'})`}
                {grade.comments ? ` — ${grade.comments}` : ''}
              </li>
            ))}
          </ul>
          <form
            className="student-form"
            onSubmit={(event) => review(event, submission, 'approve')}
          >
            <div className="student-form-grid">
              <label className="student-field">
                Year
                <input
                  name="year"
                  type="number"
                  min="1"
                  defaultValue={submission.year || ''}
                  required
                />
              </label>
            </div>
            <div>
              <button type="submit">Approve</button>
            </div>
          </form>
          <form
            className="student-form"
            onSubmit={(event) => review(event, submission, 'reject')}
          >
            <div className="student-form-grid">
              <label className="student-field">
                Reason <input name="reason" required />
              </label>
            </div>
            <div>
              <button type="submit">Reject</button>
            </div>
          </form>
        </section>
      ))}
    </main>
  );
}
