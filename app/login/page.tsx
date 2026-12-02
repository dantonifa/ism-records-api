'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import '../students/students.css';

export default function LoginPage() {
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setMessage('');
    setSubmitting(true);

    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '')
      .trim()
      .toLowerCase();
    const password = String(form.get('password') ?? '');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setMessage(
          data?.error ||
            'Sign-in failed. Check your details and confirm your account is approved.'
        );
        setSubmitting(false);
        return;
      }

      window.location.assign('/');
    } catch {
      setMessage('Unable to sign in. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="student-page student-page-narrow">
        <section className="student-panel">
          <h1>Sign in</h1>
          <p>Use your approved staff account to access the academic records platform.</p>
          <form className="student-form" onSubmit={submit}>
            <label className="student-field" htmlFor="login-email">
              Email
              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
              />
            </label>
            <label className="student-field" htmlFor="login-password">
              Password
              <input
                id="login-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
              />
            </label>
            <button type="submit" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <p role="status" className="student-status student-field-error">
            {message}
          </p>
          <p>
            <Link href="/signup">Request an account</Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
