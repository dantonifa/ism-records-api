# Instituto Salvador Moncada Records

Instituto Salvador Moncada Records helps school administrators, teachers, and
staff manage student profiles, courses, enrollments, grades, and academic
history in one place. The application uses Next.js App Router, React,
JavaScript and TypeScript, Auth.js v5, and MongoDB with Mongoose.

## Team

- David Antonio Fajardo Ponce
- Christina Dobbins
- Abdullahi Bolutife Mohammed
- Emmanuel Okon Bassey
- Pascal Okezie

## Setup and deployment

Clone the [repository](https://github.com/dantonifa/ism-records-api) and install
dependencies:

```bash
git clone https://github.com/dantonifa/ism-records-api.git
cd ism-records-api
npm install
```

Set `MONGODB_URI` and `AUTH_SECRET` in `.env.local`, then run `npm run dev` and
open [localhost:3000](http://localhost:3000). For a production build outside
Vercel, also set `AUTH_URL` to the application's public origin. Obtain secrets
securely and never commit them.

The Next.js app is deployed on
[Vercel](https://ism-records-api-mu.vercel.app/). Configure `MONGODB_URI`,
`AUTH_SECRET`, and `AUTH_URL=https://ism-records-api-mu.vercel.app` in the
Vercel project environment variables, then redeploy the reviewed `main`
branch. Without `AUTH_SECRET`, Auth.js returns `/login?error=Configuration`.

## Demo and access

The application replaces fragmented student record-keeping with a shared
workspace for school administrators, teachers, and staff. Account approval and
role-based permissions help limit access to sensitive information.

An administrator approves accounts and creates courses. Staff can create a
student and enroll them; an administrator assigns the enrolled student to a
teacher. The teacher submits grades for staff review, and approved grades
appear in the student's academic history.

Auth provider: Auth.js v5 (Credentials). Sign in at `/login` on the deployed
app or a local run, then use `/admin`, `/students`, `/courses`, `/enrollments`,
`/grades/entry`, and `/grades/review` to follow the roles above.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `demo.admin@example.invalid` | `GraderDemo2026!` |
| Staff | `demo.staff@example.invalid` | `GraderDemo2026!` |
| Teacher | `demo.teacher@example.invalid` | `GraderDemo2026!` |

These accounts and sample records were created with `npm run seed:demo`. To
reseed locally, set `MONGODB_URI` and `DEMO_PASSWORD` (8–72 characters) in the
environment, then run `npm run seed:demo`. The script keeps existing accounts
and their passwords; it may link an existing demo teacher account to its
teacher record.

Newly registered accounts remain inactive until an administrator approves them.
To establish the first administrator, register an account and have a trusted
database administrator verify it and set its role to `admin` and `isActive` to
true. Review existing accounts before deployment; they are not automatically
deactivated.

## API notes

Protected routes enforce server-side authentication and role checks. Staff and
administrators can create and view students, enrollments, and records; only
administrators can edit or archive them. Teachers can view assigned records and
request grade changes. Courses are available to approved users, but only
administrators can change them.

| Methods and routes | Operations |
| --- | --- |
| `POST /api/register`, `/api/auth/*` | Request an account and authenticate with Auth.js |
| `GET, PATCH /api/account`; `PUT /api/account/password` | View or update the signed-in account; change its password |
| `GET, PATCH /api/admin/users`; `GET, POST /api/admin/teachers`; `GET, PUT, DELETE /api/admin/assignments` | Approve accounts and manage teacher assignments |
| `GET, POST /api/students`; `GET, PATCH, DELETE /api/students/:id` | List, create, view, update, and archive students |
| `GET /api/students/:id/history` | View a student's enrollments and academic records |
| `GET, POST /api/courses`; `GET, PATCH, DELETE /api/courses/:id` | List, create, view, update, and archive courses |
| `GET, POST /api/enrollments`; `GET, PATCH, DELETE /api/enrollments/:id` | List, create, view, archive, and restore enrollments |
| `GET, POST /api/records`; `GET, PATCH, PUT, DELETE /api/records/:studentId` | Manage academic records; use `recordId` to select among a student's records |
| `GET, POST /api/grades`; `GET, PATCH, DELETE /api/grades/:id`; `POST /api/grades/submit` | View grades and request entries, corrections, or removals |
| `GET /api/secretary/grades` | List and filter pending grade requests |
| `PUT /api/secretary/grades/:submissionId/approve` or `/reject` | Approve or reject a pending request |
| `PUT /api/secretary/grades/batch-approve` | Approve 1–50 requests together in a transaction |

Student, course, enrollment, and academic-record deletions are archival.
Student-course enrollment pairs are unique, including archived enrollments;
restore an archived pair instead of creating a duplicate. Course codes are
unique and cannot be reused after archiving. Required unique database indexes
must be in place.

Grade requests remain pending until staff or administrators review them.
New academic records require an existing active student, course, and enrollment
matching the student's section and year; grades must be submitted for review.
Approval requires a matching year and MongoDB transaction support; it rejects
stale or ambiguous records and inactive references. Rejections retain the
reason without changing grades. Reviewed requests retain audit information.

Before deploying against existing data, back up and audit records and teaching
assignments. Normalize course codes, resolve duplicate records manually, and
review unmatched assignments or archived and ambiguous records before creating
the academic-record unique index. Do not merge or discard records automatically.

## Lighthouse and contrast audits

On December 2, 2026, a mobile Lighthouse audit of the home page ran against a
local production build, including changes not yet deployed, using headless
Chrome and an isolated demo database:

| Page | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| Home | 98 | 100 | 100 | 100 |

Accessibility, Best Practices, and SEO are tied for strongest at 100;
Performance is weakest at 98. The preceding run scored 97 for Performance;
scores can vary between runs.

Chrome DevTools CSS Overview reported **zero WCAG AA and AAA contrast issues**
on 19 application pages at 320px and 1280px, and on selected validation,
navigation, teacher, and staff states at 320px. The checks used fictional local
data and did not include third-party content. Repeat both audits against the
final deployment before submitting; local results do not verify the deployed
site or every possible page state.

## Known issues and opportunities

- TypeScript coverage is partial; some pages, components, and APIs use JavaScript.
- The target deployment, database connection, indexes, and complete demo flow
  still need verification in their intended environment.
- Archiving a student or course does not automatically archive enrollments.
- Grade review requires a MongoDB replica set or sharded cluster. Its
  integration test requires an isolated local replica set configured through
  `GRADE_REVIEW_MONGO_TEST_URI`.

## Project resources

- [Project specification](docs/project-specification.md)
- [Week 03 team meeting](docs/week-03-team-meeting.md)
- [Project diagram](docs/project-diagram.svg)
- [GitHub Project Board](https://github.com/users/dantonifa/projects/3)
- [Week 04 milestone](https://github.com/dantonifa/ism-records-api/milestone/1)
- [Week 05 project summary](docs/week-05-project-summary.md)
- [Project Demo](https://youtu.be/MJu1JQdo-Es).
  
  
