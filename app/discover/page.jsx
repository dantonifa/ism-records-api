import Image from "next/image";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import BookSearch from "../../components/BookSearch";

export const metadata = {
  title: "Discover | Instituto Privado Salvador Moncada",
  description: "Explore science, arts, and campus activities at Instituto Privado Salvador Moncada.",
};

export default function DiscoverPage() {
  return (
    <>
      <SiteHeader />
      <main className="site-main">
        <h2 className="site-page-heading">
          Some activities we do in the High School Salvador Moncada
        </h2>

        <section className="site-section card-1">
          <div className="site-section-copy" id="card-1-text">
            <h2>Science</h2>
            <p>
              Students perform experiments, using the microscope to discover the
              microscopic living creatures.
            </p>
          </div>
          <div className="site-section-media" id="science">
            <Image
              src="/images/ism-microscope.webp"
              alt="Students using a microscope"
              width={1864}
              height={1243}
              sizes="(max-width: 768px) 100vw, 36rem"
            />
          </div>
        </section>

        <section className="site-section card-2">
          <div className="site-section-copy" id="card-2-text">
            <h2>Patriotism and Arts</h2>
            <p>
              We celebrate Independence Day by marching with the Honduras flag,
              accompanied by the martial band.
            </p>
          </div>
          <div className="site-section-media" id="Independence-day">
            <Image
              src="/images/ism-independence-day.webp"
              alt="Independence Day celebration"
              width={1864}
              height={1243}
              sizes="(max-width: 768px) 100vw, 36rem"
            />
          </div>
        </section>

        <section className="site-section card-3">
          <div className="site-section-copy" id="card-3-text">
            <h2>Pickling Industry</h2>
            <p>
              Students are taught how to preserve vegetables by pickling them;
              also, they make jam with tropical fruits like pineapples, mangoes,
              and guava.
            </p>
          </div>
          <div className="site-section-media" id="pickling">
            <Image
              src="/images/ism-pickling.webp"
              alt="Students learning food preservation"
              width={1864}
              height={1243}
              sizes="(max-width: 768px) 100vw, 36rem"
            />
          </div>
        </section>

        <section className="site-section card-4">
          <div className="site-section-copy">
            <h2>Book Search (Open Library)</h2>
            <BookSearch />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
