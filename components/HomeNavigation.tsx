'use client';

import { useState } from 'react';
import Link from 'next/link';
import SignOutButton from './SignOutButton';

interface NavItem {
  label: string;
  href: string;
  external: boolean;
}

interface MenuGroup {
  id: string;
  label: string;
  items: NavItem[];
}

const MENU_GROUPS: MenuGroup[] = [
  {
    id: 'explore',
    label: 'EXPLORE',
    items: [
      { label: 'HOME', href: '/', external: false },
      { label: 'DISCOVER', href: '/discover.html', external: true },
      { label: 'REGISTER', href: '/register.html', external: true },
      { label: 'RECORDS', href: '/records.html', external: true },
    ],
  },
  {
    id: 'academics',
    label: 'ACADEMICS',
    items: [
      { label: 'STUDENTS', href: '/students', external: false },
      { label: 'COURSES', href: '/courses', external: false },
      { label: 'ENROLLMENTS', href: '/enrollments', external: false },
      { label: 'GRADES', href: '/grades/entry', external: false },
      { label: 'REVIEW GRADES', href: '/grades/review', external: false },
    ],
  },
  {
    id: 'account',
    label: 'ACCOUNT',
    items: [
      { label: 'SIGN IN', href: '/login', external: false },
      { label: 'REQUEST ACCOUNT', href: '/signup', external: false },
      { label: 'ACCOUNT', href: '/account', external: false },
      { label: 'ADMIN', href: '/admin', external: false },
    ],
  },
];

export default function HomeNavigation() {
  const [open, setOpen] = useState<boolean>(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  const toggleGroup = (groupId: string) => {
    setOpenGroup((prev) => (prev === groupId ? null : groupId));
  };

  const closeAll = () => {
    setOpen(false);
    setOpenGroup(null);
  };

  return (
    <>
      <button
        type="button"
        id="menu"
        className={open ? 'open' : ''}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="nav-container"
        onClick={() => setOpen(!open)}
      />
      <nav
        id="nav-container"
        className={open ? 'is-open' : ''}
        aria-label="Main navigation"
      >
        <ul>
          {MENU_GROUPS.map((group) => {
            const isExpanded = openGroup === group.id;

            return (
              <li key={group.id} className={isExpanded ? 'is-open' : ''}>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleGroup(group.id)}
                >
                  {group.label}
                </button>

                {isExpanded && (
                  <ul className="dropdown-menu">
                    {group.items.map((item) => (
                      <li key={`${item.href}-${item.label}`}>
                        {item.external ? (
                          <a href={item.href} onClick={closeAll}>
                            {item.label}
                          </a>
                        ) : (
                          <Link href={item.href} onClick={closeAll}>
                            {item.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}

          <li>
            <SignOutButton />
          </li>
        </ul>
      </nav>
    </>
  );
}
