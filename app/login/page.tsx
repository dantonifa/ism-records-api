'use client';

import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import '../students/students.css';

export default function LoginPage() {
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const form = new FormData(event.currentTarget);
    try {
      const result = await signIn('credentials', {
        email: form.get('email'),
        password: form.get('password'),
        redirect: false,
      });
      if (!result?.ok || result.error) {
        setMessage(
          'Sign-in failed. Check your details and confirm your account is approved.'
        );
      } else {
        window.location.assign('/');
      }
    } catch {
      setMessage('Unable to sign in. Please try again.');
    }
  }

  return (
    <main className="student-page student-page-narrow">
      <section className="student-panel">
        <h1>Sign in</h1>
        <form className="student-form" onSubmit={submit}>
          <label className="student-field">
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label className="student-field">
            Password
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
            />
          </label>
          <button type="submit">Sign in</button>
        </form>
        <p role="status" className="student-status student-field-error">
          {message}
        </p>
        <p>
          <a href="/signup">Request an account</a>
        </p>
      </section>
    </main>
  );
}
