"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function ContactForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const firstName = String(form.get("firstName") || "").trim();
    const lastName = String(form.get("lastName") || "").trim();
    const email = String(form.get("email") || "").trim();
    const grade = String(form.get("grade") || "").trim();

    if (!firstName || !lastName || !email || !grade) {
      setError("Please complete all required fields.");
      return;
    }

    const params = new URLSearchParams({
      firstName,
      lastName,
      email,
      grade,
    });
    router.push(`/thanks?${params.toString()}`);
  }

  return (
    <form className="student-form" onSubmit={handleSubmit} noValidate>
      <div id="formmessage">
        <h1>Contact us!</h1>
        <p className="smaller">* Indicates a required field</p>
      </div>

      {error ? <p role="alert">{error}</p> : null}

      <label htmlFor="first-name" className="req">
        First name *
      </label>
      <input
        id="first-name"
        name="firstName"
        required
        autoComplete="given-name"
        placeholder="Please enter your first name"
      />

      <label htmlFor="last-name" className="req">
        Last name *
      </label>
      <input
        id="last-name"
        name="lastName"
        required
        autoComplete="family-name"
        placeholder="Please enter your last name"
      />

      <label htmlFor="email" className="req">
        Email address *
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="Please use your email address"
      />

      <label htmlFor="mobile" className="req">
        Mobile
      </label>
      <input
        id="mobile"
        name="mobile"
        type="tel"
        autoComplete="tel"
        placeholder="Please enter your mobile number"
      />

      <label htmlFor="grade" className="req">
        Grade *
      </label>
      <select id="grade" name="grade" required defaultValue="">
        <option value="" disabled>
          Select your grade
        </option>
        <option value="7th">7th</option>
        <option value="8th">8th</option>
        <option value="9th">9th</option>
        <option value="10th">10th</option>
        <option value="11th">11th</option>
      </select>

      <button type="submit">Register</button>
    </form>
  );
}
