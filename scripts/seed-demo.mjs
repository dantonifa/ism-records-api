// Seeds fictional demo accounts and records so a grader can explore the app.
// Safe to run repeatedly: existing documents are kept, never overwritten.
// Usage: MONGODB_URI=... DEMO_PASSWORD=... npm run seed:demo
import mongoose from 'mongoose';
import User from '../models/User.js';
import Teacher from '../models/teacher.js';
import TeachingAssignment from '../models/TeachingAssignment.js';
import Student from '../models/Student.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Record from '../models/record.js';

const { MONGODB_URI, DEMO_PASSWORD } = process.env;

if (!MONGODB_URI) {
  console.error('Set MONGODB_URI to the target database.');
  process.exit(1);
}
if (!DEMO_PASSWORD || DEMO_PASSWORD.length < 8 || DEMO_PASSWORD.length > 72) {
  console.error(
    'Set DEMO_PASSWORD (8-72 characters) for the demo accounts. Do not commit it.'
  );
  process.exit(1);
}

const YEAR = 2026;

const students = [
  ['STU-DEMO-001', 'Avery', 'Example', '10', 'A'],
  ['STU-DEMO-002', 'Jordan', 'Sample', '10', 'A'],
  ['STU-DEMO-003', 'Riley', 'Placeholder', '11', 'B'],
];

const courses = [
  ['MATH101', 'Algebra I', 'Introductory algebra for grade 10.'],
  ['SCI201', 'Biology', 'Life sciences survey course.'],
];

async function ensure(model, filter, doc, label) {
  const existing = await model.findOne(filter);
  if (existing) return { doc: existing, created: false };
  const created = await model.create(doc);
  console.log(`Created ${label}`);
  return { doc: created, created: true };
}

async function ensureUser(name, email, role, extra = {}) {
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Kept existing account ${email} (password unchanged)`);
    return existing;
  }
  const user = await User.create({
    name,
    email,
    password: DEMO_PASSWORD,
    role,
    isActive: true,
    ...extra,
  });
  console.log(`Created ${role} account ${email}`);
  return user;
}

async function main() {
  await mongoose.connect(MONGODB_URI);

  const { doc: teacher } = await ensure(
    Teacher,
    { teacherId: 'T-DEMO-100' },
    {
      teacherId: 'T-DEMO-100',
      name: 'Demo Teacher',
      department: 'Mathematics',
      email: 'demo.teacher@example.invalid',
    },
    'teacher record T-DEMO-100'
  );

  await ensureUser('Demo Administrator', 'demo.admin@example.invalid', 'admin');
  await ensureUser('Demo Staff', 'demo.staff@example.invalid', 'staff');
  const teacherUser = await ensureUser(
    'Demo Teacher',
    'demo.teacher@example.invalid',
    'teacher',
    { teacherId: teacher._id }
  );
  if (!teacherUser.teacherId) {
    await User.updateOne({ _id: teacherUser._id }, { teacherId: teacher._id });
    console.log('Linked demo teacher account to its teacher record');
  }

  const studentDocs = {};
  for (const [
    studentId,
    firstName,
    lastName,
    gradeLevel,
    section,
  ] of students) {
    const { doc } = await ensure(
      Student,
      { studentId },
      {
        studentId,
        firstName,
        lastName,
        email: `${studentId.toLowerCase()}@example.invalid`,
        gradeLevel,
        section,
        year: YEAR,
      },
      `student ${studentId}`
    );
    studentDocs[studentId] = doc;
  }

  const courseDocs = {};
  for (const [code, name, description] of courses) {
    const { doc } = await ensure(
      Course,
      { code },
      { code, name, description },
      `course ${code}`
    );
    courseDocs[code] = doc;
  }

  const enrollments = [
    ['STU-DEMO-001', 'MATH101'],
    ['STU-DEMO-002', 'MATH101'],
    ['STU-DEMO-003', 'SCI201'],
  ];
  for (const [studentId, code] of enrollments) {
    await ensure(
      Enrollment,
      { student: studentDocs[studentId]._id, course: courseDocs[code]._id },
      { student: studentDocs[studentId]._id, course: courseDocs[code]._id },
      `enrollment ${studentId} in ${code}`
    );
  }

  await ensure(
    TeachingAssignment,
    {
      teacherId: teacher._id,
      subjectId: 'MATH101',
      gradeLevel: '10',
      courseSection: 'A',
      year: YEAR,
    },
    {
      teacherId: teacher._id,
      subjectId: 'MATH101',
      gradeLevel: '10',
      courseSection: 'A',
      year: YEAR,
      studentIds: ['STU-DEMO-001', 'STU-DEMO-002'],
    },
    'teaching assignment MATH101 A'
  );

  await ensure(
    Record,
    { studentId: 'STU-DEMO-001', course: 'MATH101', seccion: 'A', year: YEAR },
    {
      studentId: 'STU-DEMO-001',
      name: 'Avery Example',
      course: 'MATH101',
      grades: { parcial1: 88, parcial2: 92 },
      grado: '10',
      seccion: 'A',
      year: YEAR,
    },
    'academic record for STU-DEMO-001'
  );

  console.log('Demo data is ready.');
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error('Seeding failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
