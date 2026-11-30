import Link from "next/link";
import SiteFooter from "../../components/SiteFooter";

export const metadata = {
  title: "Thank you | Instituto Privado Salvador Moncada",
  description: "Your contact request was received.",
};

export default async function ThanksPage({ searchParams }) {
  const params = await searchParams;
  const firstName = typeof params?.firstName === "string" ? params.firstName : "";
  const lastName = typeof params?.lastName === "string" ? params.lastName : "";

  return (
    <>
      <header>
        <div className="heading">
          <h1>Thank you for registering!</h1>
          {firstName || lastName ? (
            <p>
              We received your message{firstName ? `, ${firstName}` : ""}
              {lastName ? ` ${lastName}` : ""}.
            </p>
          ) : null}
          <p>
            <Link href="/">Return to Home Page</Link>
          </p>
          <p>
            <Link href="/signup">Request a staff account</Link>
          </p>
        </div>
      </header>
      <SiteFooter />
    </>
  );
}
