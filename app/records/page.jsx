'use client';

import { useState } from 'react';
import Image from 'next/image';
import Navbar from '../../components/Navbar';

const EMPTY_FORM = {
  studentId: '',
  name: '',
  course: '',
  grado: '',
  seccion: '',
  year: new Date().getFullYear(),
  parcial1: '',
  parcial2: '',
  parcial3: '',
  parcial4: '',
};

function parseNullableNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

export default function RecordsPage() {
  const [menuOpen, setMenuOpen] = useState(true);
  const [activeAction, setActiveAction] = useState('list');
  const [recordId, setRecordId] = useState('');
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [records, setRecords] = useState([]);
  const [singleRecord, setSingleRecord] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  function resetFeedback() {
    setStatusMessage('');
    setErrorMessage('');
  }

  function selectAction(action) {
    setActiveAction(action);
    resetFeedback();
    setSingleRecord(null);
    if (action === 'list') {
      handleFetchAll();
    }
  }

  function handleFormChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleFetchAll() {
    resetFeedback();
    setLoading(true);
    try {
      const res = await fetch('/api/records', { credentials: 'include' });
      const payload = await res.json();
      if (!res.ok || payload.success === false) {
        throw new Error(
          payload.error || payload.message || 'Unable to load records.'
        );
      }
      const list = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setRecords(list);
      setStatusMessage(`Loaded ${list.length} academic record(s).`);
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGetById(e) {
    e.preventDefault();
    if (!recordId.trim()) return;
    resetFeedback();
    setLoading(true);
    setSingleRecord(null);
    try {
      const res = await fetch(
        `/api/records/${encodeURIComponent(recordId.trim())}`,
        {
          credentials: 'include',
        }
      );
      const payload = await res.json();
      if (!res.ok || payload.success === false) {
        throw new Error(
          payload.error || payload.message || 'Record not found.'
        );
      }
      const record = payload.data || payload;
      setSingleRecord(record);
      setFormData({
        studentId: record.studentId || '',
        name: record.name || record.studentName || '',
        course: record.course || '',
        grado: record.grado ?? '',
        seccion: record.seccion || '',
        year: record.year || new Date().getFullYear(),
        parcial1: record.grades?.parcial1 ?? '',
        parcial2: record.grades?.parcial2 ?? '',
        parcial3: record.grades?.parcial3 ?? '',
        parcial4: record.grades?.parcial4 ?? '',
      });
      setStatusMessage('Academic record retrieved.');
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  function buildCreateBody() {
    return {
      studentId: formData.studentId.trim(),
      name: formData.name.trim(),
      course: formData.course.trim(),
      grado: String(formData.grado).trim(),
      seccion: formData.seccion.trim(),
      year: Number(formData.year),
      grades: {
        parcial1: parseNullableNumber(formData.parcial1),
        parcial2: parseNullableNumber(formData.parcial2),
        parcial3: parseNullableNumber(formData.parcial3),
        parcial4: parseNullableNumber(formData.parcial4),
      },
    };
  }

  function buildUpdateBody() {
    return {
      name: formData.name.trim(),
      grado: String(formData.grado).trim(),
      seccion: formData.seccion.trim(),
      year: Number(formData.year),
    };
  }

  async function handleCreate(e) {
    e.preventDefault();
    resetFeedback();
    setLoading(true);
    try {
      const res = await fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(buildCreateBody()),
      });
      const payload = await res.json();
      if (!res.ok || payload.success === false) {
        throw new Error(
          payload.error || payload.message || 'Unable to create record.'
        );
      }
      setSingleRecord(payload.data || payload);
      setFormData(EMPTY_FORM);
      setStatusMessage(payload.message || 'Academic record created.');
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    if (!recordId.trim()) return;
    resetFeedback();
    setLoading(true);
    try {
      const res = await fetch(
        `/api/records/${encodeURIComponent(recordId.trim())}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(buildUpdateBody()),
        }
      );
      const payload = await res.json();
      if (!res.ok || payload.success === false) {
        throw new Error(
          payload.error || payload.message || 'Unable to update record.'
        );
      }
      setSingleRecord(payload.data || payload);
      setStatusMessage(payload.message || 'Academic record updated.');
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(e) {
    e.preventDefault();
    if (!recordId.trim()) return;
    resetFeedback();
    setLoading(true);
    try {
      const res = await fetch(
        `/api/records/${encodeURIComponent(recordId.trim())}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      );
      const payload = await res.json();
      if (!res.ok || payload.success === false) {
        throw new Error(
          payload.error || payload.message || 'Unable to archive record.'
        );
      }
      setSingleRecord(null);
      setRecordId('');
      setStatusMessage(payload.message || 'Academic record archived.');
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header>
        <Image
          src="/images/ism-logo.webp"
          alt="Instituto Privado Salvador Moncada Logo"
          width={61}
          height={70}
          style={{ height: '70px', width: 'auto', objectFit: 'contain' }}
        />
        <h1>INSTITUTO PRIVADO SALVADOR MONCADA</h1>
        <Navbar />
      </header>

      <main
        style={{ maxWidth: '960px', margin: '1.5rem auto', padding: '0 1rem' }}
      >
        <h2>Student Records</h2>

        {/* Vertical & Expandable CRUD Menu */}
        <div
          className="vertical-menu-container"
          style={{ marginBottom: '1.5rem' }}
        >
          <button
            type="button"
            className="menu-toggle-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
              padding: '0.75rem 1rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <span>Manage Records Options</span>
            <span>{menuOpen ? '▲' : '▼'}</span>
          </button>

          {menuOpen && (
            <div
              className="vertical-menu-list"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '0.5rem',
                marginTop: '0.5rem',
              }}
            >
              <button
                type="button"
                className="crud-vertical-btn"
                onClick={() => selectAction('list')}
              >
                View All Records
              </button>
              <button
                type="button"
                className="crud-vertical-btn"
                onClick={() => selectAction('get')}
              >
                Get Record by ID
              </button>
              <button
                type="button"
                className="crud-vertical-btn"
                onClick={() => selectAction('create')}
              >
                Create New Record
              </button>
              <button
                type="button"
                className="crud-vertical-btn"
                onClick={() => selectAction('update')}
              >
                Update Record by ID
              </button>
              <button
                type="button"
                className="crud-vertical-btn"
                onClick={() => selectAction('delete')}
              >
                Delete Record by ID
              </button>
            </div>
          )}
        </div>

        {/* Status & Error Banners */}
        {statusMessage && (
          <p
            role="status"
            style={{
              padding: '0.75rem',
              background: '#e8f5e9',
              color: '#1b5e20',
              borderRadius: '4px',
            }}
          >
            {statusMessage}
          </p>
        )}
        {errorMessage && (
          <p
            role="alert"
            style={{
              padding: '0.75rem',
              background: '#ffebee',
              color: '#b71c1c',
              borderRadius: '4px',
            }}
          >
            {errorMessage}
          </p>
        )}

        <section id="records-container">
          {/* Action 0: List All Records */}
          {activeAction === 'list' && (
            <div>
              <button
                type="button"
                onClick={handleFetchAll}
                disabled={loading}
                style={{ marginBottom: '1rem' }}
              >
                {loading ? 'Loading...' : 'Refresh Records'}
              </button>
              {records.length > 0 && (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th
                          style={{
                            border: '1px solid #ccc',
                            padding: '0.5rem',
                          }}
                        >
                          Record ID
                        </th>
                        <th
                          style={{
                            border: '1px solid #ccc',
                            padding: '0.5rem',
                          }}
                        >
                          Student ID
                        </th>
                        <th
                          style={{
                            border: '1px solid #ccc',
                            padding: '0.5rem',
                          }}
                        >
                          Student Name
                        </th>
                        <th
                          style={{
                            border: '1px solid #ccc',
                            padding: '0.5rem',
                          }}
                        >
                          Course
                        </th>
                        <th
                          style={{
                            border: '1px solid #ccc',
                            padding: '0.5rem',
                          }}
                        >
                          Grado
                        </th>
                        <th
                          style={{
                            border: '1px solid #ccc',
                            padding: '0.5rem',
                          }}
                        >
                          Section
                        </th>
                        <th
                          style={{
                            border: '1px solid #ccc',
                            padding: '0.5rem',
                          }}
                        >
                          Year
                        </th>
                        <th
                          style={{
                            border: '1px solid #ccc',
                            padding: '0.5rem',
                          }}
                        >
                          P1 / P2 / P3 / P4
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((rec) => (
                        <tr key={rec._id}>
                          <td
                            style={{
                              border: '1px solid #ccc',
                              padding: '0.5rem',
                              fontFamily: 'monospace',
                            }}
                          >
                            {rec._id}
                          </td>
                          <td
                            style={{
                              border: '1px solid #ccc',
                              padding: '0.5rem',
                            }}
                          >
                            {rec.studentId}
                          </td>
                          <td
                            style={{
                              border: '1px solid #ccc',
                              padding: '0.5rem',
                            }}
                          >
                            {rec.name || rec.studentName}
                          </td>
                          <td
                            style={{
                              border: '1px solid #ccc',
                              padding: '0.5rem',
                            }}
                          >
                            {rec.course}
                          </td>
                          <td
                            style={{
                              border: '1px solid #ccc',
                              padding: '0.5rem',
                            }}
                          >
                            {rec.grado ?? '-'}
                          </td>
                          <td
                            style={{
                              border: '1px solid #ccc',
                              padding: '0.5rem',
                            }}
                          >
                            {rec.seccion}
                          </td>
                          <td
                            style={{
                              border: '1px solid #ccc',
                              padding: '0.5rem',
                            }}
                          >
                            {rec.year}
                          </td>
                          <td
                            style={{
                              border: '1px solid #ccc',
                              padding: '0.5rem',
                            }}
                          >
                            {[
                              rec.grades?.parcial1,
                              rec.grades?.parcial2,
                              rec.grades?.parcial3,
                              rec.grades?.parcial4,
                            ]
                              .map((g) => g ?? '-')
                              .join(' / ')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Action 1: Get Record by ID */}
          {activeAction === 'get' && (
            <form
              onSubmit={handleGetById}
              style={{ display: 'grid', gap: '0.75rem', maxWidth: '480px' }}
            >
              <label>
                Record ID (`_id`)
                <input
                  type="text"
                  value={recordId}
                  onChange={(e) => setRecordId(e.target.value)}
                  required
                  style={{ display: 'block', width: '100%', padding: '0.5rem' }}
                />
              </label>
              <button type="submit" disabled={loading}>
                {loading ? 'Searching...' : 'Fetch Record'}
              </button>
            </form>
          )}

          {/* Action 2 & 3: Create or Update Record */}
          {(activeAction === 'create' || activeAction === 'update') && (
            <form
              onSubmit={activeAction === 'create' ? handleCreate : handleUpdate}
              style={{ display: 'grid', gap: '0.75rem', maxWidth: '540px' }}
            >
              {activeAction === 'update' && (
                <div
                  style={{
                    display: 'flex',
                    gap: '0.5rem',
                    alignItems: 'flex-end',
                  }}
                >
                  <label style={{ flex: 1 }}>
                    Record ID (`_id`)
                    <input
                      type="text"
                      value={recordId}
                      onChange={(e) => setRecordId(e.target.value)}
                      required
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '0.5rem',
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleGetById}
                    disabled={loading || !recordId.trim()}
                  >
                    Load Existing
                  </button>
                </div>
              )}

              <label>
                Student ID
                <input
                  type="text"
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleFormChange}
                  disabled={activeAction === 'update'}
                  required={activeAction === 'create'}
                  style={{ display: 'block', width: '100%', padding: '0.5rem' }}
                />
              </label>

              <label>
                Student Name
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  required
                  style={{ display: 'block', width: '100%', padding: '0.5rem' }}
                />
              </label>

              <label>
                Course Code
                <input
                  type="text"
                  name="course"
                  value={formData.course}
                  onChange={handleFormChange}
                  disabled={activeAction === 'update'}
                  required={activeAction === 'create'}
                  style={{ display: 'block', width: '100%', padding: '0.5rem' }}
                />
              </label>

              <label>
                Grado (`grado`)
                <input
                  type="text"
                  name="grado"
                  value={formData.grado}
                  onChange={handleFormChange}
                  placeholder="e.g., 10, 11"
                  required
                  style={{ display: 'block', width: '100%', padding: '0.5rem' }}
                />
              </label>

              <label>
                Section (`seccion`)
                <input
                  type="text"
                  name="seccion"
                  value={formData.seccion}
                  onChange={handleFormChange}
                  required
                  style={{ display: 'block', width: '100%', padding: '0.5rem' }}
                />
              </label>

              <label>
                Academic Year
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleFormChange}
                  required
                  style={{ display: 'block', width: '100%', padding: '0.5rem' }}
                />
              </label>

              {activeAction === 'create' && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '0.5rem',
                  }}
                >
                  {['parcial1', 'parcial2', 'parcial3', 'parcial4'].map(
                    (field) => (
                      <label key={field}>
                        {field.toUpperCase()}
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          name={field}
                          value={formData[field]}
                          onChange={handleFormChange}
                          style={{
                            display: 'block',
                            width: '100%',
                            padding: '0.5rem',
                          }}
                        />
                      </label>
                    )
                  )}
                </div>
              )}

              <button type="submit" disabled={loading}>
                {loading
                  ? 'Saving...'
                  : activeAction === 'create'
                    ? 'Create Academic Record'
                    : 'Update Academic Record'}
              </button>
            </form>
          )}

          {/* Action 4: Delete / Archive Record by ID */}
          {activeAction === 'delete' && (
            <form
              onSubmit={handleDelete}
              style={{ display: 'grid', gap: '0.75rem', maxWidth: '480px' }}
            >
              <label>
                Record ID (`_id`) to Archive
                <input
                  type="text"
                  value={recordId}
                  onChange={(e) => setRecordId(e.target.value)}
                  required
                  style={{ display: 'block', width: '100%', padding: '0.5rem' }}
                />
              </label>
              <button
                type="submit"
                disabled={loading}
                style={{ background: '#c62828', color: '#fff' }}
              >
                {loading ? 'Archiving...' : 'Archive Record'}
              </button>
            </form>
          )}

          {/* Single Record Result Card */}
          {singleRecord && (
            <pre
              style={{
                marginTop: '1rem',
                padding: '1rem',
                background: '#f5f5f5',
                borderRadius: '4px',
                overflowX: 'auto',
              }}
            >
              {JSON.stringify(singleRecord, null, 2)}
            </pre>
          )}
        </section>
      </main>
    </>
  );
}