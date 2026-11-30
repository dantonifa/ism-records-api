import Image from "next/image";
import Navbar from "./Navbar";

export default function SiteHeader({ title = "INSTITUTO PRIVADO SALVADOR MONCADA" }) {
  return (
    <header className="site-header">
      <div className="site-brand">
        <Image
          className="site-logo"
          src="/images/ism-logo.webp"
          alt="Instituto Privado Salvador Moncada Logo"
          width={70}
          height={80}
          priority
        />
        <h1 className="site-title">{title}</h1>
      </div>
      <Navbar />
    </header>
  );
}
