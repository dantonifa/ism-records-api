'use client';

import { useState } from 'react';
import Image from 'next/image';
import Navbar from '../../components/Navbar';
import styles from '../../styles/school-pages.module.css';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  mobile: '',
  grade: '',
};

export default function RegisterPage() {
  const currentYear = new Date().getFullYear();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submittedData, setSubmittedData] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSubmittedData({ ...formData });
    setFormData(INITIAL_FORM);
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

      <main className={styles.registerMain}>
        {submittedData ? (
          <section role="status" className={styles.statusCard}>
            <h2>Thank you for registering!</h2>
            <p>
              We have received your enrollment inquiry for{' '}
              <strong>
                {submittedData.firstName} {submittedData.lastName}
              </strong>{' '}
              ({submittedData.grade} Grade). Our admissions team will reach out
              to <strong>{submittedData.email}</strong> shortly.
            </p>
            <button
              type="button"
              className={styles.submitButton}
              onClick={() => setSubmittedData(null)}
            >
              Submit Another Inquiry
            </button>
          </section>
        ) : (
          <form onSubmit={handleSubmit} className={styles.registerForm}>
            <div id="formmessage" className={styles.formHeader}>
              <h2>Contact us!</h2>
              <p className={styles.smaller}>* Indicates a required field</p>
            </div>

            <label
              htmlFor="first-name"
              className={`${styles.fieldLabel} ${styles.req}`}
            >
              First name *
            </label>
            <input
              type="text"
              id="first-name"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              title="Enter your first name"
              required
              placeholder="Please enter your first name"
              className={styles.fieldInput}
            />

            <label
              htmlFor="last-name"
              className={`${styles.fieldLabel} ${styles.req}`}
            >
              Last name *
            </label>
            <input
              type="text"
              id="last-name"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              title="Enter your last name"
              required
              placeholder="Please enter your last name"
              className={styles.fieldInput}
            />

            <label
              htmlFor="email"
              className={`${styles.fieldLabel} ${styles.req}`}
            >
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Please use your email address"
              className={styles.fieldInput}
            />

            <label htmlFor="mobile" className={styles.fieldLabel}>
              Mobile
            </label>
            <input
              type="tel"
              id="mobile"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              placeholder="Please enter your mobile number"
              className={styles.fieldInput}
            />

            <label
              htmlFor="grade"
              className={`${styles.fieldLabel} ${styles.req}`}
            >
              Grade *
            </label>
            <select
              id="grade"
              name="grade"
              value={formData.grade}
              onChange={handleChange}
              required
              className={styles.fieldSelect}
            >
              <option value="" disabled>
                Select your grade
              </option>
              <option value="7th">7th</option>
              <option value="8th">8th</option>
              <option value="9th">9th</option>
              <option value="10th">10th</option>
              <option value="11th">11th</option>
            </select>

            <button type="submit" className={styles.submitButton}>
              Register
            </button>
          </form>
        )}
      </main>

      <footer>
        <div id="flag-container">
          <div id="text">
            <p>
              &copy;<span id="currentyear">{currentYear}</span> | David Antonio
              Fajardo Ponce | Honduras
            </p>
          </div>
          <div id="flag">
            <Image
              src="/images/honduras_flag.webp"
              alt="Honduras Flag"
              width={255}
              height={128}
            />
          </div>
        </div>
        <div id="social_media">
          <a
            href="https://www.facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            title="Visit our Facebook page"
          >
            <Image
              src="/images/facebook_icon.svg"
              alt="Facebook"
              width={32}
              height={32}
            />
          </a>
          <a
            href="https://www.youtube.com/watch?v=eYJzbcT9A8A"
            target="_blank"
            rel="noopener noreferrer"
            title="Visit our YouTube channel"
          >
            <Image
              src="/images/youtube_icon.svg"
              alt="YouTube"
              width={32}
              height={32}
            />
          </a>
          <a
            href="https://www.linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            title="Visit our LinkedIn page"
          >
            <Image
              src="/images/Linkedin_icon.svg"
              alt="David Fajardo LinkedIn"
              width={32}
              height={32}
            />
          </a>
        </div>
      </footer>
    </>
  );
}
