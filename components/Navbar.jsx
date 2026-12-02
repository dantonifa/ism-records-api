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