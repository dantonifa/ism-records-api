import Link from "next/link";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import ContactForm from "../../components/ContactForm";

export const metadata = {
  title: "Contact | Instituto Privado Salvador Moncada",
  description: "Contact Instituto Privado Salvador Moncada or request staff account access.",
};

export default function RegisterPage() {
  return (
    <>
      <SiteHeader />
      <main className="site-main">
        <section className="student-panel" style={{ maxWidth: "40rem", margin: "0 auto" }}>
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
