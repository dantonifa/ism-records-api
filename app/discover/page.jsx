import Image from "next/image";
import Navbar from "../../components/Navbar";
import BookSearch from "../../components/BookSearch";
import SiteFooter from "../../components/SiteFooter";

export const metadata = {
  title: "Discover | Instituto Privado Salvador Moncada",
  description: "Explore science, arts, and campus activities at Instituto Privado Salvador Moncada.",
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
        <h2>Some activities we do in the High School Salvador Moncada</h2>

        <section className="card-1">
          <div id="card-1-text">
            <h2>Science</h2>
            <p>
              Students perform experiments, using the microscope to discover the
              microscopic living creatures.
            </p>
          </div>
          <picture id="science">
            <Image
              src="/images/ism-microscope.webp"
              alt="Students using a microscope"
              width={1864}
              height={1243}
              sizes="(max-width: 480px) 100vw, 40vw"
            />
          </picture>
        </section>

        <section className="card-2">
          <div id="card-2-text">
            <h2>Patriotism and Arts</h2>
            <p>
              We celebrate Independence Day by marching with the Honduras flag,
              accompanied by the martial band.
            </p>
          </div>
          <picture id="Independence-day">
            <Image
              src="/images/ism-independence-day.webp"
              alt="Independence Day celebration"
              width={1864}
              height={1243}
              sizes="(max-width: 480px) 100vw, 40vw"
            />
          </picture>
        </section>

        <section className="card-3">
          <div id="card-3-text">
            <h2>Pickling Industry</h2>
            <p>
              Students are taught how to preserve vegetables by pickling them;
              also, they make jam with tropical fruits like pineapples, mangoes,
              and guava.
            </p>
          </div>
          <picture id="pickling">
            <Image
              src="/images/ism-pickling.webp"
              alt="Students learning food preservation"
              width={1864}
              height={1243}
              sizes="(max-width: 480px) 100vw, 40vw"
            />
          </picture>
        </section>

        <section className="card-4">
          <h2>Book Search (Open Library)</h2>
          <BookSearch />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
