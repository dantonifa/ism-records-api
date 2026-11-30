/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/discover.html", destination: "/discover", permanent: true },
      { source: "/register.html", destination: "/register", permanent: true },
      { source: "/records.html", destination: "/records", permanent: true },
      { source: "/thanks.html", destination: "/thanks", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
