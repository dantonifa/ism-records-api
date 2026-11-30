import Image from "next/image";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import ContactForm from "../../components/ContactForm";
import SiteFooter from "../../components/SiteFooter";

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
        <section className="student-panel" style={{ margin: "1.5rem auto", maxWidth: "40rem" }}>
          <ContactForm />
          <p style={{ marginTop: "1.25rem" }}>
            Staff who need application access should{" "}
            <Link href="/signup">request an account</Link>. Existing users can{" "}
            <Link href="/login">sign in</Link>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
