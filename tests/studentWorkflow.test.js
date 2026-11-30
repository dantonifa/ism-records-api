const assert = require("node:assert/strict");
const { test } = require("node:test");
const mongoose = require("mongoose");
process.env.MONGODB_URI ??= "mongodb://127.0.0.1:27017/ism-test";

const studentId = "STU-1001";
const context = { params: Promise.resolve({ id: studentId }) };

function request(method, data, url = "http://localhost/api/students") {
  return new Request(url, {
    method,
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });
}

const validStudent = {
  studentId,
  firstName: "Ana",
  lastName: "Lopez",
  email: "ana.lopez@example.invalid",
  gradeLevel: "10",
  section: "A",
  year: 2026,
};

async function setup(sessionUser, assignedFilter = async () => ({ _id: { $in: [] } })) {
  const { createStudentHandlers } = await import("../lib/studentHandlers.js");
  const { createAuthorization } = await import("../lib/accessPolicy.js");
  let session = sessionUser ? { user: { id: new mongoose.Types.ObjectId().toString() } } : null;
  const account = sessionUser
    ? { ...sessionUser, isActive: true, _id: new mongoose.Types.ObjectId() }
    : null;
  const authorize = createAuthorization(
    async () => session,
    async () => {},
    async () => account,
  );
  return createStudentHandlers(authorize, assignedFilter);
}

test("student routes require a signed-in user with an allowed role", async () => {
  const handlers = await setup(null);
  assert.equal((await handlers.list(request("GET"))).status, 401);
  assert.equal((await handlers.create(request("POST", validStudent))).status, 401);

  const staff = await setup({ role: "staff" });
  assert.equal((await staff.update(request("PATCH", { firstName: "Ann" }), context)).status, 403);
  assert.equal((await staff.archive(request("DELETE"), context)).status, 403);

  const teacher = await setup({ role: "teacher", teacherId: new mongoose.Types.ObjectId() });
  assert.equal((await teacher.create(request("POST", validStudent))).status, 403);
});

test("creating students validates fields, forces active status, and reports duplicates", async (t) => {
  const { default: Student } = await import("../models/Student.js");
  const handlers = await setup({ role: "staff" });
  t.mock.method(mongoose, "connect", async () => mongoose);
  let duplicate = false;
  const create = t.mock.method(Student, "create", async (data) => {
    if (duplicate) throw Object.assign(new Error("duplicate"), { code: 11000 });
    return data;
  });

  assert.equal((await handlers.create(request("POST", {}))).status, 400);
  assert.equal((await handlers.create(request("POST", { ...validStudent, status: "archived" }))).status, 400);
  assert.equal(create.mock.callCount(), 0);

  const response = await handlers.create(request("POST", validStudent));
  assert.equal(response.status, 201);
  assert.equal(create.mock.calls[0].arguments[0].status, "active");
  assert.equal((await response.json()).data.studentId, studentId);

  duplicate = true;
  assert.equal((await handlers.create(request("POST", validStudent))).status, 400);
});

test("teachers only see assigned active students and stay visible after section changes", async (t) => {
  const { default: Student } = await import("../models/Student.js");
  const assignedIds = ["STU-1001", "STU-1002"];
  const handlers = await setup(
    { role: "teacher", teacherId: new mongoose.Types.ObjectId() },
    async () => ({ status: "active", studentId: { $in: assignedIds } }),
  );
  t.mock.method(mongoose, "connect", async () => mongoose);

  const find = t.mock.method(Student, "find", (query) => {
    assert.equal(query.status, "active");
    assert.deepEqual(query.$and[0], { status: "active", studentId: { $in: assignedIds } });
    return {
      sort: () => [
        { studentId: "STU-1001", section: "B", year: 2027, status: "active" },
      ],
    };
  });
  const listed = await handlers.list(request("GET"));
  assert.equal(listed.status, 200);
  assert.equal(find.mock.callCount(), 1);
  assert.equal((await listed.json()).canCreate, false);

  t.mock.method(Student, "findOne", async (query) => {
    assert.deepEqual(query, {
      $and: [
        { status: "active", studentId: { $in: assignedIds } },
        { studentId: "STU-1001" },
      ],
    });
    return {
      studentId: "STU-1001",
      section: "Z",
      year: 2099,
      status: "active",
    };
  });
  const detail = await handlers.get(request("GET"), context);
  assert.equal(detail.status, 200);
  assert.equal((await detail.json()).canViewHistory, false);
});

test("student updates and archive honor admin access and idempotent archive", async (t) => {
  const { default: Student } = await import("../models/Student.js");
  const handlers = await setup({ role: "admin" });
  t.mock.method(mongoose, "connect", async () => mongoose);
  let stored = { ...validStudent, status: "active" };

  t.mock.method(Student, "findOneAndUpdate", async (query, update) => {
    if (query.studentId !== studentId) return null;
    if (query.status && stored.status !== query.status) return null;
    stored = { ...stored, ...update };
    return stored;
  });
  t.mock.method(Student, "findOne", async (query) =>
    query.studentId === studentId ? stored : null,
  );

  assert.equal((await handlers.update(request("PATCH", { studentId: "OTHER" }), context)).status, 400);
  assert.equal((await handlers.update(request("PATCH", { firstName: "Anita" }), context)).status, 200);
  assert.equal(stored.firstName, "Anita");

  assert.equal((await handlers.archive(request("DELETE"), context)).status, 200);
  assert.equal(stored.status, "archived");
  assert.equal((await handlers.archive(request("DELETE"), context)).status, 200);
});

test("assignedStudentFilter uses assignment student IDs without section or year coupling", async (t) => {
  const { default: TeachingAssignment } = await import("../models/TeachingAssignment.js");
  const { assignedStudentFilter } = await import("../lib/assignmentFilters.js");
  const teacherId = new mongoose.Types.ObjectId();
  t.mock.method(TeachingAssignment, "find", () => ({
    lean: async () => [
      { courseSection: "A", year: 2026, studentIds: ["STU-1", "STU-2"] },
      { courseSection: "B", year: 2027, studentIds: ["STU-2", "STU-3"] },
    ],
  }));

  assert.deepEqual(await assignedStudentFilter({ teacherId }), {
    status: "active",
    studentId: { $in: ["STU-1", "STU-2", "STU-3"] },
  });
  assert.deepEqual(await assignedStudentFilter({}), { _id: { $in: [] } });
});
