'use client';

import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';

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
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setMessage('Invalid email or password.');
        setSubmitting(false);
        return;
      }

      window.location.assign('/');
    } catch {
      setMessage('Unable to sign in. Please try again.');
      setSubmitting(false);
    }
  }
  // ...rest of your JSX stays identical

  return (
    <main>
      <h1>Sign in</h1>
      <form onSubmit={submit}>
        <label htmlFor="login-email">
          Email
          <input
            id="login-email"
            name="email"
            type="email"
            required
            autoComplete="email"
          />
        </label>
        <label htmlFor="login-password">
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
      <p role="status">{message}</p>
      <p>
        <a href="/signup">Request an account</a>
      </p>
    </main>
  );
}
