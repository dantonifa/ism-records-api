import '@fontsource-variable/roboto';
import '../styles/site.css';

export const metadata = {
  title: 'Instituto Privado Salvador Moncada',
  description: 'Academic Records Management Platform',
  icons: { icon: '/images/favicon.ico' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
