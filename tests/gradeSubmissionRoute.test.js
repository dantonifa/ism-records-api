const assert = require('node:assert/strict');
const { test } = require('node:test');
const mongoose = require('mongoose');
process.env.MONGODB_URI ??= 'mongodb://127.0.0.1:27017/ism-test';
const GradeSubmission = require('../models/GradeSubmission');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Record = require('../models/record');

function request(body) {
  return new Request('http://localhost/api/grades/submit', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('grade submission requires a teacher and an assigned roster', async (t) => {
  const { createGradeSubmissionHandler } =
    await import('../lib/submitGrade.js');
  const { default: TeachingAssignment } =
    await import('../models/TeachingAssignment.js');
  const teacherId = new mongoose.Types.ObjectId();
  const payload = {
    subjectId: 'math',
    gradeLevel: '10',
    courseSection: 'A',
    year: 2026,
    term: 'Q1',
    grades: [{ studentId: 'student-1', score: 85, comments: 'Good work' }],
  };
  const unauthorized = createGradeSubmissionHandler(async () => ({
    response: Response.json({ success: false }, { status: 401 }),
  }));
  assert.equal((await unauthorized(request(payload))).status, 401);

  const submit = createGradeSubmissionHandler(async () => ({
    user: { teacherId },
  }));
  assert.equal(
    (await submit(request({ ...payload, teacherId: String(teacherId) })))
      .status,
    400
  );
  t.mock.method(mongoose, 'connect', async () => mongoose);
  let assigned = false;
  t.mock.method(TeachingAssignment, 'findOne', () => ({
    lean: async () =>
      assigned
        ? {
            subjectId: 'MATH',
            gradeLevel: '10',
            courseSection: 'A',
            year: 2026,
            studentIds: ['student-1'],
          }
        : null,
  }));
  t.mock.method(Student, 'find', () => ({
    lean: async () => [{ _id: new mongoose.Types.ObjectId() }],
  }));
  t.mock.method(Course, 'findOne', () => ({
    lean: async () => ({ _id: new mongoose.Types.ObjectId() }),
  }));
  let enrolled = true;
  let existingRecords = [];
  t.mock.method(Enrollment, 'find', () => ({
    lean: async () => (enrolled ? [{}] : []),
  }));
  t.mock.method(Record, 'find', () => ({ lean: async () => existingRecords }));
  const save = t.mock.method(
    GradeSubmission.prototype,
    'save',
    async function () {
      return this;
    }
  );

  assert.equal((await submit(request(payload))).status, 403);
  assert.equal(save.mock.callCount(), 0);
  assigned = true;
  const response = await submit(request(payload));
  assert.equal(response.status, 201);
  const result = await response.json();
  assert.equal(result.data.teacherId, String(teacherId));
  assert.equal(result.data.grades[0].comments, 'Good work');
  assert.equal(result.data.grades[0].expectedScore, null);
  assert.equal(result.data.status, 'PENDING_REVIEW');
  enrolled = false;
  assert.equal((await submit(request(payload))).status, 409);
  enrolled = true;
  const removal = {
    ...payload,
    grades: [{ studentId: 'student-1', operation: 'remove' }],
  };
  assert.equal((await submit(request(removal))).status, 409);
  existingRecords = [{ studentId: 'student-1', grades: { parcial1: 0 } }];
  const removed = await submit(request(removal));
  assert.equal(removed.status, 201);
  assert.equal((await removed.json()).data.grades[0].expectedScore, 0);

  for (const term of [
    'Q1',
    'Q2',
    'Q3',
    'Q4',
    'parcial1',
    'parcial2',
    'parcial3',
    'parcial4',
  ]) {
    const accepted = await submit(request({ ...payload, term: ` ${term} ` }));
    assert.equal(accepted.status, 201);
    const data = (await accepted.json()).data;
    assert.equal(data.term, term);
    assert.equal(
      data.grades[0].expectedScore,
      ['Q1', 'parcial1'].includes(term) ? 0 : null
    );
  }
  for (const term of ['Q5', 'parcial5', '']) {
    assert.equal((await submit(request({ ...payload, term }))).status, 400);
  }
});
