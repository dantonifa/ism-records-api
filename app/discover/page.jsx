'use client';

import { useState } from 'react';
import Image from 'next/image';
import Navbar from '../../components/Navbar';
import styles from '../../styles/school-pages.module.css';

export default function DiscoverPage() {
  const currentYear = new Date().getFullYear();
  const [query, setQuery] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  async function handleBookSearch(e) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(trimmed)}&limit=6`
      );
      if (!res.ok) {
        throw new Error('Unable to fetch books from Open Library.');
      }
      const data = await res.json();
      setBooks(Array.isArray(data.docs) ? data.docs : []);
    } catch (err) {
      setError(err.message || 'Error searching Open Library.');
      setBooks([]);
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

      <main className={styles.discoverMain}>
        <h2 className={styles.pageTitle}>
          Some activities we do in the High School Salvador Moncada
        </h2>

        <section className={styles.activityCard}>
          <div id="card-1-text" className={styles.cardText}>
            <h2>Science</h2>
            <p>
              Students perform experiments, using the microscope to discover the
              microscopic living creatures.
            </p>
          </div>
          <picture id="science" className={styles.cardMedia}>
            <Image
              src="/images/ism-microscope.webp"
              alt="Students using a microscope in Science class"
              width={800}
              height={600}
              sizes="(max-width: 480px) 100vw, 40vw"
            />
          </picture>
        </section>

        <section className={styles.activityCard}>
          <div id="card-2-text" className={styles.cardText}>
            <h2>Patriotism and Arts</h2>
            <p>
              We celebrate the Independence Day by marching with the Honduras
              flag, accompanied by the martial band.
            </p>
          </div>
          <picture id="Independence-day" className={styles.cardMedia}>
            <Image
              src="/images/ism-independence-day.webp"
              alt="Independence Day march with the Honduras flag"
              width={800}
              height={600}
              sizes="(max-width: 480px) 100vw, 40vw"
            />
          </picture>
        </section>

        <section className={styles.activityCard}>
          <div id="card-3-text" className={styles.cardText}>
            <h2>Pickling Industry</h2>
            <p>
              Students are taught how to preserve vegetables, by pickling them;
              also, they make jam, with tropical fruits like pineapples,
              mangoes, and guava.
            </p>
          </div>
          <picture id="pickling" className={styles.cardMedia}>
            <Image
              src="/images/ism-pickling.webp"
              alt="Students preparing pickled vegetables and tropical fruit jams"
              width={800}
              height={600}
              sizes="(max-width: 480px) 100vw, 40vw"
            />
          </picture>
        </section>

        <section className={styles.searchSection}>
          <h2>Book Search (Open Library)</h2>
          <form
            id="search-container"
            className={styles.searchForm}
            onSubmit={handleBookSearch}
          >
            <input
              type="text"
              id="search-input"
              className={styles.searchInput}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter a science topic (e.g., biology, physics)"
              aria-label="Science topic"
            />
            <button
              type="submit"
              id="search-button"
              className={styles.searchButton}
              disabled={loading}
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          <div id="results-container" className={styles.resultsContainer}>
            {error && (
              <p role="alert" className={styles.errorText}>
                {error}
              </p>
            )}
            {!loading && searched && !error && books.length === 0 && (
              <p>No books found for &ldquo;{query}&rdquo;.</p>
            )}
            {books.length > 0 && (
              <ul className={styles.resultsList}>
                {books.map((book) => (
                  <li key={book.key}>
                    <strong>{book.title}</strong>
                    {book.author_name?.length
                      ? ` — ${book.author_name.slice(0, 2).join(', ')}`
                      : ''}
                    {book.first_publish_year
                      ? ` (${book.first_publish_year})`
                      : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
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
