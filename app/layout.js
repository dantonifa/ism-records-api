import "./../public/styles/site.css";
import Providers from "../components/Providers";

export const metadata = {
  title: "Instituto Privado Salvador Moncada",
  description: "Academic Records Management Platform",
  icons: { icon: "/images/favicon.ico" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
