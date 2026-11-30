"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";

export default function LoginPage() {
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await signIn("credentials", {
        email: form.get("email"),
        password: form.get("password"),
        redirect: false,
      });
      if (!result?.ok) {
        setMessage("Sign-in failed. Check your details and confirm your account is approved.");
      } else {
        window.location.assign("/");
      }
    } catch {
      setMessage("Unable to sign in. Please try again.");
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="site-main">
        <section className="auth-panel">
          <h1>Sign in</h1>
          <p>Use your approved staff account to access the academic records platform.</p>
          <form className="auth-form" onSubmit={submit}>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              Password
              <input name="password" type="password" required autoComplete="current-password" />
            </label>
            <button type="submit">Sign in</button>
          </form>
          <p role="status">{message}</p>
          <p>
            <Link href="/signup">Request an account</Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
