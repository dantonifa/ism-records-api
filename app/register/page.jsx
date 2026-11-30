import Image from "next/image";
import Link from "next/link";
import Navbar from "../../components/Navbar";

export const metadata = {
  title: "Contact | Instituto Privado Salvador Moncada",
  description: "Contact Instituto Privado Salvador Moncada or request staff account access.",
};

export default function RegisterPage() {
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
            <h2>Contact and registration</h2>
            <p>
              For school contact requests, email the front office or visit the
              campus in Barrio Rio de Piedras, San Pedro Sula.
            </p>
            <p>
              Staff who need application access should{" "}
              <Link href="/signup">request an account</Link>. Existing users can{" "}
              <Link href="/login">sign in</Link>. Student academic profiles are
              managed by authorized staff under{" "}
              <Link href="/students">Students</Link>.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
