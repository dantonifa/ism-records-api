"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import "./Navbar.css";

const ALL_ROLES = ["admin", "staff", "teacher"];

const NAV_GROUPS = [
  {
    id: "school",
    label: "SCHOOL",
    items: [
      { label: "Discover", href: "/discover", roles: null },
      { label: "Contact", href: "/register", roles: null },
      { label: "Request Account", href: "/signup", roles: ["guest"] },
    ],
  },
  {
    id: "academics",
    label: "ACADEMICS",
    items: [
      { label: "Students", href: "/students", roles: ALL_ROLES },
      { label: "Courses", href: "/courses", roles: ALL_ROLES },
      { label: "Enrollments", href: "/enrollments", roles: ["admin", "staff"] },
    ],
  },
  {
    id: "grades-records",
    label: "GRADES & RECORDS",
    items: [
      { label: "Records", href: "/records", roles: ALL_ROLES },
      { label: "Grades", href: "/grades/entry", roles: ["teacher"] },
      { label: "Review Grades", href: "/grades/review", roles: ["admin", "staff"] },
    ],
  },
  {
    id: "account",
    label: "ACCOUNT",
    items: [
      { label: "My Account", href: "/account", roles: ALL_ROLES },
      { label: "Admin", href: "/admin", roles: ["admin"] },
      { label: "API Docs", href: "/api-docs", roles: null },
      { label: "Sign In", href: "/login", roles: ["guest"] },
    ],
  },
];

function itemVisible(item, role) {
  if (item.roles === null) return true;
  if (item.roles.includes("guest")) return !role;
  return Boolean(role && item.roles.includes(role));
}

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const role = status === "authenticated" ? session?.user?.role : null;
  const userName = status === "authenticated" ? session?.user?.name : null;

  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef(null);
  const triggerRefs = useRef({});

  const visibleGroups = useMemo(
    () =>
      NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => itemVisible(item, role)),
      })).filter((group) => group.items.length > 0),
    [role],
  );

  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        const previousOpen = openDropdown;
        setOpenDropdown(null);
        setMobileMenuOpen(false);
        if (previousOpen && triggerRefs.current[previousOpen]) {
          triggerRefs.current[previousOpen].focus();
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDropdown]);

  async function handleSignOut() {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    await signOut({ callbackUrl: "/" });
  }

  return (
    <nav
      ref={navRef}
      className="ism-navbar"
      aria-label="Primary Navigation"
    >
      <button
        type="button"
        className="ism-mobile-toggle"
        aria-expanded={mobileMenuOpen}
        aria-controls="ism-nav-list"
        aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setMobileMenuOpen((prev) => !prev)}
      >
        <span className="ism-hamburger-icon" aria-hidden="true">
          {mobileMenuOpen ? "✕" : "☰"}
        </span>
      </button>

      <ul
        id="ism-nav-list"
        className={`ism-nav-list ${mobileMenuOpen ? "is-open" : ""}`}
      >
        <li className="ism-nav-item">
          <Link
            href="/"
            className={`ism-nav-link ${pathname === "/" ? "is-active" : ""}`}
            aria-current={pathname === "/" ? "page" : undefined}
          >
            HOME
          </Link>
        </li>

        {visibleGroups.map((group) => {
          const isOpen = openDropdown === group.id;
          const hasActiveChild = group.items.some(
            (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
          );

          return (
            <li
              key={group.id}
              className={`ism-dropdown ism-nav-item ${isOpen ? "is-open" : ""}`}
              onMouseEnter={() => {
                if (window.innerWidth >= 768) setOpenDropdown(group.id);
              }}
              onMouseLeave={() => {
                if (window.innerWidth >= 768) setOpenDropdown(null);
              }}
            >
              <button
                ref={(el) => {
                  triggerRefs.current[group.id] = el;
                }}
                type="button"
                className={`ism-dropdown-trigger ${hasActiveChild ? "is-active" : ""}`}
                aria-expanded={isOpen}
                aria-haspopup="true"
                aria-controls={`dropdown-${group.id}`}
                onClick={() => setOpenDropdown((prev) => (prev === group.id ? null : group.id))}
              >
                <span>{group.label}</span>
                <span className="ism-chevron" aria-hidden="true">
                  ▾
                </span>
              </button>

              <ul
                id={`dropdown-${group.id}`}
                className="ism-dropdown-menu"
                hidden={!isOpen}
              >
                {group.items.map((item) => {
                  const isActive =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <li key={item.href} className="ism-dropdown-item">
                      <Link
                        href={item.href}
                        className={`ism-dropdown-link ${isActive ? "is-active" : ""}`}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => {
                          setOpenDropdown(null);
                          setMobileMenuOpen(false);
                        }}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}

                {group.id === "account" && role ? (
                  <li className="ism-dropdown-item ism-dropdown-divider">
                    <button
                      type="button"
                      className="ism-dropdown-link ism-signout-btn"
                      onClick={handleSignOut}
                    >
                      Sign Out{userName ? ` (${userName})` : ""}
                    </button>
                  </li>
                ) : null}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
