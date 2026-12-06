'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import '../students/students.css';

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [saving, setSaving] = useState(false);
  const statusRef = useRef(null);

  const showStatus = useCallback((text, error = false) => {
    setIsError(error);
    setMessage(text);
    requestAnimationFrame(() => {
      statusRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }, []);

  const load = useCallback(async () => {
    try {
      const responses = await Promise.all([
        fetch('/api/admin/users', { credentials: 'include' }),
        fetch('/api/admin/teachers', { credentials: 'include' }),
        fetch('/api/admin/assignments', { credentials: 'include' }),
      ]);
      const results = await Promise.all(
        responses.map((response) => response.json())
      );
      if (responses.some((response) => !response.ok)) {
        const failed = results.find((r) => r?.message || r?.error);
        throw new Error(
          failed?.message || failed?.error || 'Unable to load administration data.'
        );
      }
      if (results.some((result) => !Array.isArray(result?.data))) {
        throw new Error('Invalid administration data received.');
      }
      setUsers(results[0].data);
      setTeachers(results[1].data);
      setAssignments(results[2].data);
      return true;
    } catch (error) {
      showStatus(error.message || 'Unable to load administration data.', true);
      return false;
    }
  }, [showStatus]);

  useEffect(() => {
    load();
  }, [load]);

  async function send(url, method, data, successText = 'Saved successfully.') {
    setSaving(true);
    setMessage('');
    setIsError(false);
    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
      });
      const result = await response.json();
      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || result.error || `Request failed (${response.status}).`
        );
      }
      if (await load()) {
        showStatus(result.message || successText, false);
      }
    } catch (error) {
      showStatus(error.message || 'Request failed.', true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="student-page">
      <Link className="student-back" href="/">
        Back to home
      </Link>
      <h1>Administration</h1>

      {message && (
        <p
          ref={statusRef}
          role={isError ? 'alert' : 'status'}
          className="student-status"
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '6px',
            fontWeight: 600,
            backgroundColor: isError ? '#ffebee' : '#e8f5e9',
            color: isError ? '#b71c1c' : '#1b5e20',
            border: `1px solid ${isError ? '#ef9a9a' : '#a5d6a7'}`,
          }}
        >
          {message}
        </p>
      )}

      <section className="student-panel">
        <h2>Accounts</h2>
        {users.map((user) => (
          <form
            className="student-form"
            key={`${user._id}-${user.role}-${String(user.isActive)}-${user.teacherId || ''}`}
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const selectedTeacher = String(form.get('teacherId') || '').trim();
              send(
                '/api/admin/users',
                'PATCH',
                {
                  userId: user._id,
                  role: form.get('role'),
                  isActive: form.get('isActive') === 'on',
                  teacherId: selectedTeacher || null,
                },
                `Saved account for ${user.name} (${user.email}).`
              );
            }}
          >
            <p>
              {user.name} — {user.email}
            </p>
            <div className="student-form-grid">
              <label className="student-field">
                Role
                <select name="role" defaultValue={user.role}>
                  <option value="staff">Staff</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <label className="student-field">
                Teacher record
                <select name="teacherId" defaultValue={user.teacherId || ''}>
                  <option value="">None</option>
                  {teachers.map((teacher) => (
                    <option key={teacher._id} value={teacher._id}>
                      {teacher.name} ({teacher.teacherId})
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="student-field-inline">
              <input
                name="isActive"
                type="checkbox"
                defaultChecked={Boolean(user.isActive)}
              />{' '}
              Approved
            </label>
            <div>
              <button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save account'}
              </button>
            </div>
          </form>
        ))}
      </section>

      <section className="student-panel">
        <h2>Add teacher record</h2>
        <form
          className="student-form"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            send(
              '/api/admin/teachers',
              'POST',
              Object.fromEntries(form),
              'Teacher record added.'
            );
          }}
        >
          <div className="student-form-grid">
            <label className="student-field">
              Teacher ID <input name="teacherId" required />
            </label>
            <label className="student-field">
              Name <input name="name" required />
            </label>
            <label className="student-field">
              Department <input name="department" required />
            </label>
            <label className="student-field">
              Email <input name="email" type="email" required />
            </label>
          </div>
          <div>
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Add teacher'}
            </button>
          </div>
        </form>
      </section>

      <section className="student-panel">
        <h2>Assign a class</h2>
        <p>Enter existing active student IDs separated by commas.</p>
        <form
          className="student-form"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            send(
              '/api/admin/assignments',
              'PUT',
              {
                teacherId: form.get('teacherId'),
                subjectId: form.get('subjectId'),
                gradeLevel: form.get('gradeLevel'),
                courseSection: form.get('courseSection'),
                year: Number(form.get('year')),
                studentIds: String(form.get('studentIds'))
                  .split(',')
                  .map((id) => id.trim())
                  .filter(Boolean),
              },
              'Assignment saved.'
            );
          }}
        >
          <div className="student-form-grid">
            <label className="student-field">
              Teacher
              <select name="teacherId" required defaultValue="">
                <option value="">Choose</option>
                {teachers.map((teacher) => (
                  <option key={teacher._id} value={teacher._id}>
                    {teacher.name} ({teacher.teacherId})
                  </option>
                ))}
              </select>
            </label>
            <label className="student-field">
              Course code <input name="subjectId" required />
            </label>
            <label className="student-field">
              Grade level <input name="gradeLevel" required />
            </label>
            <label className="student-field">
              Section <input name="courseSection" required />
            </label>
            <label className="student-field">
              Year{' '}
              <input name="year" type="number" min="2000" max="2100" required />
            </label>
          </div>
          <label className="student-field">
            Student IDs <textarea name="studentIds" required />
          </label>
          <div>
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save assignment'}
            </button>
          </div>
        </form>
        {assignments.map((item) => (
          <p className="student-inline-actions" key={item._id}>
            {teachers.find((teacher) => teacher._id === item.teacherId)?.name ||
              'Teacher'}{' '}
            — {item.subjectId}, {item.gradeLevel}, {item.courseSection},{' '}
            {item.year}{' '}
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                send(
                  `/api/admin/assignments?id=${encodeURIComponent(item._id)}`,
                  'DELETE',
                  undefined,
                  'Assignment removed.'
                )
              }
            >
              Remove assignment
            </button>
          </p>
        ))}
      </section>
    </main>
  );
}