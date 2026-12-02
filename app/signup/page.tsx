"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import "../students/students.css";

interface RegistrationResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export default function SignupPage() {
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const data: RegistrationResponse = await response.json();
      if (response.ok && data.success && data.message) {
        setMessage(data.message);
        formElement.reset();
      } else {
        setMessage(data.error || "Unable to request an account.");
      }
    } catch {
      setMessage("Unable to request an account. Please try again.");
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="student-page student-page-narrow">
        <section className="student-panel">
          <h1>Request an account</h1>
          <p>An administrator must approve your account before you can sign in.</p>
          <form className="student-form" onSubmit={submit}>
            <label className="student-field">
              Name
              <input
                name="name"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
              />
            </label>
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
                minLength={8}
                autoComplete="new-password"
              />
            </label>
            <button type="submit">Request account</button>
          </form>
          <p role="status" className="student-status">
            {message}
          </p>
          <p>
            <Link href="/login">Sign in</Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
