"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import "./Navbar.css";

const NAV_GROUPS = [
  {
    id: "school",
    label: "SCHOOL",
    items: [
      { label: "Discover", href: "/discover" },
      { label: "Register", href: "/register" },
      { label: "Request Account", href: "/signup" },
    ],
  },
  {
    id: "academics",
    label: "ACADEMICS",
    items: [
      { label: "Students", href: "/students" },
      { label: "Courses", href: "/courses" },
      { label: "Enrollments", href: "/enrollments" },
    ],
  },
  {
    id: "grades-records",
    label: "GRADES & RECORDS",
    items: [
      { label: "Records", href: "/records" },
      { label: "Grades", href: "/grades/entry" },
      { label: "Review Grades", href: "/grades/review" },
    ],
  },
  {
    id: "account",
    label: "ACCOUNT",
    items: [
      { label: "Admin", href: "/admin" },
      { label: "Sign In", href: "/api/auth/signin", externalStatic: true },
    ],
  },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="ism-navbar" aria-label="Primary navigation">
      <ul className="ism-nav-list">
        {NAV_GROUPS.map((group) => (
          <li key={group.id} className="ism-nav-item">
            <span className="ism-dropdown-trigger">{group.label}</span>
            <ul className="ism-dropdown-menu">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                const linkClass = isActive
                  ? "ism-dropdown-link is-active"
                  : "ism-dropdown-link";

                if (item.externalStatic) {
                  return (
                    <li key={item.href} className="ism-dropdown-item">
                      <a href={item.href} className={linkClass}>
                        {item.label}
                      </a>
                    </li>
                  );
                }

                return (
                  <li key={item.href} className="ism-dropdown-item">
                    <Link
                      href={item.href}
                      className={linkClass}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}