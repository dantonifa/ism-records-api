"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

const ROUTE_GROUPS = [
  {
    title: "Auth & Account",
    routes: [
      "POST /api/register",
      "GET /api/account",
      "PATCH /api/account",
      "PUT /api/account/password",
    ],
  },
  {
    title: "Students",
    routes: [
      "GET /api/students",
      "POST /api/students",
      "GET /api/students/{id}",
      "PATCH /api/students/{id}",
      "DELETE /api/students/{id}",
      "GET /api/students/{id}/history",
    ],
  },
  {
    title: "Courses & Enrollments",
    routes: [
      "GET|POST /api/courses",
      "GET|PATCH|DELETE /api/courses/{id}",
      "GET|POST /api/enrollments",
      "GET|PATCH|DELETE /api/enrollments/{id}",
    ],
  },
  {
    title: "Records & Grades",
    routes: [
      "GET|POST /api/records",
      "GET|PATCH|DELETE /api/records/{id}",
      "GET|POST /api/grades",
      "GET|PATCH|DELETE /api/grades/{id}",
      "POST /api/grades/submit",
      "GET /api/secretary/grades",
      "PUT /api/secretary/grades/{submissionId}/approve",
      "PUT /api/secretary/grades/{submissionId}/reject",
      "PUT /api/secretary/grades/batch-approve",
    ],
  },
  {
    title: "Admin",
    routes: [
      "GET|PATCH /api/admin/users",
      "GET|POST /api/admin/teachers",
      "GET|POST /api/admin/assignments",
    ],
  },
];

export default function ApiDocsPage() {
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return undefined;
    mounted.current = true;

    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css";
    document.head.appendChild(stylesheet);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js";
    script.async = true;
    script.onload = () => {
      if (!window.SwaggerUIBundle) return;
      window.SwaggerUIBundle({
        url: "/openapi.json",
        dom_id: "#swagger-ui",
        deepLinking: true,
        docExpansion: "list",
        defaultModelsExpandDepth: -1,
        defaultModelExpandDepth: -1,
        presets: [window.SwaggerUIBundle.presets.apis],
        layout: "BaseLayout",
      });
    };
    document.body.appendChild(script);

    return () => {
      stylesheet.remove();
      script.remove();
    };
  }, []);

  return (
    <main className="api-docs-page">
      <p>
        <Link href="/">Back to home</Link>
      </p>
      <h1>API documentation</h1>
      <p>
        OpenAPI reference for the Next.js App Router APIs. Authenticated routes
        expect an Auth.js session cookie from a signed-in browser. Spec file:{" "}
        <Link href="/openapi.json">/openapi.json</Link>
      </p>

      <section className="api-docs-index" aria-label="API route index">
        <h2>Available API routes</h2>
        <div className="api-docs-index-grid">
          {ROUTE_GROUPS.map((group) => (
            <article key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.routes.map((route) => (
                  <li key={route}>
                    <code>{route}</code>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <h2>Interactive Swagger UI</h2>
      <p>Expand a tag below to try endpoints and inspect request/response schemas.</p>
      <div id="swagger-ui" className="api-docs-swagger" />
    </main>
  );
}
