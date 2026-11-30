import Image from "next/image";
import Link from "next/link";
import Navbar from "../../components/Navbar";

export const metadata = {
  title: "Discover | Instituto Privado Salvador Moncada",
  description: "Learn about Instituto Privado Salvador Moncada, its mission, and campus life.",
};

export default function DiscoverPage() {
  return (
    <>
      <header>
        <Image
          src="/images/ism-logo.webp"
          alt="Instituto Privado Salvador Moncada Logo"
          width={61}
          height={70}
          style={{ height: "70px", width: "auto", objectFit: "contain" }}
        />
        <h1>INSTITUTO PRIVADO SALVADOR MONCADA</h1>
        <Navbar />
      </header>
      <main>
        <section className="card-1">
          <div id="card-1-text">
            <h2>Discover our school</h2>
            <p>
              Instituto Privado Salvador Moncada prepares students for advanced
              academic careers in science and the arts. Explore our programs,
              campus community, and the values that guide teaching and learning
              in San Pedro Sula.
            </p>
            <p>
              Authorized staff can manage students, courses, enrollments, and
              grades in the Next.js application. Visitors may{" "}
              <Link href="/signup">request an account</Link> or{" "}
              <Link href="/login">sign in</Link> when ready.
            </p>
          </div>
          <picture id="science">
            <Image
              src="/images/ism-science.webp"
              alt="Science classroom"
              width={1864}
              height={1243}
              sizes="(max-width: 480px) 100vw, 40vw"
            />
          </picture>
        </section>
      </main>
    </>
  );
}
