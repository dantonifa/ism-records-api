"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ApiDocsPage() {
  useEffect(() => {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "https://unpkg.com/swagger-ui-dist@5/swagger-ui.css";
    document.head.appendChild(stylesheet);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js";
    script.onload = () => {
      if (window.SwaggerUIBundle) {
        window.SwaggerUIBundle({
          url: "/openapi.json",
          dom_id: "#swagger-ui",
          presets: [window.SwaggerUIBundle.presets.apis],
          layout: "BaseLayout",
        });
      }
    };
    document.body.appendChild(script);

    return () => {
      stylesheet.remove();
      script.remove();
    };
  }, []);

  return (
    <main style={{ padding: "1.5rem", maxWidth: "1200px", margin: "0 auto" }}>
      <p>
        <Link href="/">Back to home</Link>
      </p>
      <h1>API documentation</h1>
      <p>
        OpenAPI reference for the Next.js App Router APIs. Authenticated routes
        expect an Auth.js session cookie from a signed-in browser.
      </p>
      <div id="swagger-ui" />
    </main>
  );
}
