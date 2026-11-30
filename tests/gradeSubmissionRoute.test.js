
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { handleGradeSubmission } = require("../lib/gradeSubmissionHandler.js");

const teacherId = "teacher-document-123";
const userId = "user-account-123";

const validPayload = {
  subjectId: "math",
  courseSection: "A",
  term: "Q1",
  grades: [{ studentId: "student-1", score: 85 }],
};

function request(body) {
  return new Request("http://localhost/api/grades/submit", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
}

function dependencies(overrides = {}) {
  const calls = {
    connect: 0,
    findTeacher: [],
    save: [],
  };

  return {
    calls,
    authorize: async () => ({
      user: { id: userId, role: "teacher" },
      response: null,
    }),
    connect: async () => {
      calls.connect++;
    },
    findTeacher: async (id) => {
      calls.findTeacher.push(id);
      return { _id: teacherId };
    },
    validate: (body) => {
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Request body must be an object" };
      }

      if (Object.hasOwn(body, "teacherId")) {
        return { error: "Unexpected field: teacherId" };
      }

      if (!Array.isArray(body.grades) || body.grades.length === 0) {
        return { error: "Grades must be a non-empty array" };
      }

      return { submission: body };
    },
    save: async (submission) => {
      calls.save.push(submission);
      return {
        ...submission,
        status: "PENDING_REVIEW",
      };
    },
    ...overrides,
  };
}

test("rejects unauthenticated requests", async () => {
  const deps = dependencies({
    authorize: async () => ({
      user: null,
      response: Response.json(
        { success: false, error: "Authentication required." },
        { status: 401 },
      ),
    }),
  });

  const response = await handleGradeSubmission(
    request(JSON.stringify(validPayload)),
    deps,
  );

  assert.equal(response.status, 401);
  assert.equal(deps.calls.connect, 0);
  assert.equal(deps.calls.save.length, 0);
});

test("rejects users without the teacher role", async () => {
  const deps = dependencies({
    authorize: async () => ({
      user: null,
      response: Response.json(
        { success: false, error: "You do not have permission to perform this action." },
        { status: 403 },
      ),
    }),
  });

  const response = await handleGradeSubmission(
    request(JSON.stringify(validPayload)),
    deps,
  );

  assert.equal(response.status, 403);
  assert.equal(deps.calls.connect, 0);
});

test("rejects malformed JSON", async () => {
  const deps = dependencies();

  const response = await handleGradeSubmission(
    request("{"),
    deps,
  );

  assert.equal(response.status, 400);
  assert.equal(deps.calls.connect, 0);
});

test("rejects client-supplied teacherId", async () => {
  const deps = dependencies();

  const response = await handleGradeSubmission(
    request(JSON.stringify({
      ...validPayload,
      teacherId: "forged-teacher-id",
    })),
    deps,
  );

  assert.equal(response.status, 400);
  assert.equal(deps.calls.connect, 0);
  assert.equal(deps.calls.save.length, 0);
});

test("rejects submissions without grades", async () => {
  const deps = dependencies();

  const response = await handleGradeSubmission(
    request(JSON.stringify({ ...validPayload, grades: [] })),
    deps,
  );

  assert.equal(response.status, 400);
  assert.equal(deps.calls.connect, 0);
});


test("rejects teachers without a linked Teacher profile", async () => {
  const calls = [];

  const deps = dependencies({
    findTeacher: async (id) => {
      calls.push(id);
      return null;
    },
  });

  const response = await handleGradeSubmission(
    request(JSON.stringify(validPayload)),
    deps,
  );

  assert.equal(response.status, 403);
  assert.deepEqual(calls, [userId]);
  assert.equal(deps.calls.save.length, 0);
});


test("saves grades using the server-resolved Teacher ID", async () => {
  const deps = dependencies();

  const response = await handleGradeSubmission(
    request(JSON.stringify(validPayload)),
    deps,
  );

  const result = await response.json();

  assert.equal(response.status, 201);
  assert.equal(result.success, true);
  assert.equal(result.data.teacherId, teacherId);
  assert.equal(result.data.status, "PENDING_REVIEW");
  assert.equal(result.data.grades[0].score, 85);
  assert.deepEqual(deps.calls.findTeacher, [userId]);
  assert.equal(deps.calls.save.length, 1);
  assert.equal(deps.calls.connect, 1);
});

test("returns 500 when saving fails", async (t) => {
  t.mock.method(console, "error", () => {});

  const deps = dependencies({
    save: async () => {
      throw new Error("Database unavailable");
    },
  });

  const response = await handleGradeSubmission(
    request(JSON.stringify(validPayload)),
    deps,
  );

  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), {
    success: false,
    error: "Failed to submit grades",
  });
});
