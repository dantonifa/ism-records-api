'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SignOutButton from './SignOutButton';
import './Navbar.css';

const NAV_GROUPS = [
  {
    id: 'school',
    label: 'SCHOOL',
    items: [
      { label: 'Discover', href: '/discover' },
      { label: 'Register', href: '/register' },
      { label: 'Request Account', href: '/signup' },
    ],
  },
  {
    id: 'academics',
    label: 'ACADEMICS',
    items: [
      { label: 'Students', href: '/students' },
      { label: 'Courses', href: '/courses' },
      { label: 'Enrollments', href: '/enrollments' },
    ],
  },
  {
    id: 'grades-records',
    label: 'GRADES & RECORDS',
    items: [
      { label: 'Records', href: '/records' },
      { label: 'Grades', href: '/grades/entry' },
      { label: 'Review Grades', href: '/grades/review' },
    ],
  },
  {
    id: 'account',
    label: 'ACCOUNT',
    items: [
      { label: 'Admin', href: '/admin' },
      { label: 'Account', href: '/account' },
      { label: 'Sign In', href: '/login' },
    ],
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const navRef = useRef(null);
  const [openGroupId, setOpenGroupId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close open dropdowns and mobile drawer when navigating to a new route
  useEffect(() => {
    setOpenGroupId(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close menus on outside click or Escape key
  useEffect(() => {
    function handleOutsideClick(event) {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenGroupId(null);
        setMobileMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpenGroupId(null);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  function handleToggleGroup(groupId) {
    setOpenGroupId((prev) => (prev === groupId ? null : groupId));
  }

  function handleCloseAll() {
    setOpenGroupId(null);
    setMobileMenuOpen(false);
  }

  return (
    <nav ref={navRef} className="ism-navbar" aria-label="Primary navigation">
      <button
        type="button"
        className="ism-mobile-toggle"
        aria-expanded={mobileMenuOpen}
        aria-controls="ism-primary-nav-list"
        aria-label={
          mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
        }
        onClick={() => setMobileMenuOpen((prev) => !prev)}
      >
        {mobileMenuOpen ? '✕' : '☰'}
      </button>

      <ul
        id="ism-primary-nav-list"
        className={`ism-nav-list${mobileMenuOpen ? ' is-open' : ''}`}
      >
        {NAV_GROUPS.map((group) => {
          const isOpen = openGroupId === group.id;
          const hasActiveChild = group.items.some(
            (item) => item.href === pathname
          );

          return (
            <li
              key={group.id}
              className={`ism-nav-item ism-dropdown${isOpen ? ' is-open' : ''}`}
            >
              <button
                type="button"
                className={`ism-dropdown-trigger${hasActiveChild ? ' is-active' : ''}`}
                aria-expanded={isOpen}
                onClick={() => handleToggleGroup(group.id)}
              >
                <span>{group.label}</span>
                <span className="ism-chevron" aria-hidden="true">
                  ▾
                </span>
              </button>

              <ul className="ism-dropdown-menu" hidden={!isOpen}>
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  const linkClass = isActive
                    ? 'ism-dropdown-link is-active'
                    : 'ism-dropdown-link';

                  if (item.externalStatic) {
                    return (
                      <li key={item.href} className="ism-dropdown-item">
                        <a
                          href={item.href}
                          className={linkClass}
                          onClick={handleCloseAll}
                        >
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
                        aria-current={isActive ? 'page' : undefined}
                        onClick={handleCloseAll}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
                {group.id === 'account' && (
                  <li className="ism-dropdown-item">
                    <SignOutButton className="ism-dropdown-link ism-signout-btn" />
                  </li>
                )}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
