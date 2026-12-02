
import assert from "node:assert/strict";
import test from "node:test";

import {
  handleGradeSubmissionReview,
} from "../lib/gradeSubmissionReviewHandler.js";

const submissionId = "507f1f77bcf86cd799439011";
const reviewerId = "507f191e810c19729de860ea";

function request(body) {
  return new Request("http://localhost/api/grades/submissions/test/review", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

function dependencies(overrides = {}) {
  const calls = {
    connect: 0,
    findAndUpdate: [],
    exists: [],
  };

  return {
    calls,

    authorize: async () => ({
      user: { id: reviewerId, role: "staff" },
      response: null,
    }),

    connect: async () => {
      calls.connect += 1;
    },

    isValidId: (id) => id === submissionId,

    findAndUpdate: async (filter, update, options) => {
      calls.findAndUpdate.push({ filter, update, options });
      return {
        _id: submissionId,
        ...update.$set,
      };
    },

    exists: async (filter) => {
      calls.exists.push(filter);
      return null;
    },

    ...overrides,
  };
}

test("rejects unauthenticated requests", async () => {
  const deps = dependencies({
    authorize: async () => ({
      user: null,
      response: Response.json(
        { error: "Unauthorized" },
        { status: 401 },
      ),
    }),
  });

  const response = await handleGradeSubmissionReview(
    request(JSON.stringify({ status: "APPROVED" })),
    submissionId,
    deps,
  );

  assert.equal(response.status, 401);
  assert.equal(deps.calls.connect, 0);
});

test("rejects users without review permission", async () => {
  const deps = dependencies({
    authorize: async () => ({
      user: null,
      response: Response.json(
        { error: "Forbidden" },
        { status: 403 },
      ),
    }),
  });

  const response = await handleGradeSubmissionReview(
    request(JSON.stringify({ status: "APPROVED" })),
    submissionId,
    deps,
  );

  assert.equal(response.status, 403);
  assert.equal(deps.calls.connect, 0);
});

test("rejects invalid submission IDs", async () => {
  const deps = dependencies();

  const response = await handleGradeSubmissionReview(
    request(JSON.stringify({ status: "APPROVED" })),
    "invalid-id",
    deps,
  );

  assert.equal(response.status, 400);
  assert.equal(deps.calls.connect, 0);
});

test("rejects malformed JSON", async () => {
  const deps = dependencies();

  const response = await handleGradeSubmissionReview(
    request("{invalid-json"),
    submissionId,
    deps,
  );

  assert.equal(response.status, 400);
  assert.equal(deps.calls.connect, 0);
});

test("rejects invalid review decisions", async () => {
  const deps = dependencies();

  const response = await handleGradeSubmissionReview(
    request(JSON.stringify({
      status: "REJECTED",
      rejectionReason: "No",
    })),
    submissionId,
    deps,
  );

  assert.equal(response.status, 400);
  assert.equal(deps.calls.connect, 0);
});

test("approves a pending submission and records the reviewer", async () => {
  const deps = dependencies();

  const response = await handleGradeSubmissionReview(
    request(JSON.stringify({ status: "APPROVED" })),
    submissionId,
    deps,
  );

  const result = await response.json();
  const call = deps.calls.findAndUpdate[0];

  assert.equal(response.status, 200);
  assert.equal(result.success, true);
  assert.equal(result.data.status, "APPROVED");

  assert.deepEqual(call.filter, {
    _id: submissionId,
    status: "PENDING_REVIEW",
  });

  assert.equal(call.update.$set.approvedBy, reviewerId);
  assert.equal(call.update.$set.reviewedBy, reviewerId);
  assert.ok(call.update.$set.approvedAt instanceof Date);
  assert.ok(call.update.$set.reviewedAt instanceof Date);
  assert.equal(call.update.$set.rejectionReason, null);
  assert.equal(call.options.new, true);
  assert.equal(call.options.runValidators, true);
  assert.equal(deps.calls.connect, 1);
});

test("rejects a pending submission and records the reason", async () => {
  const deps = dependencies();

  const response = await handleGradeSubmissionReview(
    request(JSON.stringify({
      status: "REJECTED",
      rejectionReason: "Incorrect student grades",
    })),
    submissionId,
    deps,
  );

  const result = await response.json();
  const update = deps.calls.findAndUpdate[0].update.$set;

  assert.equal(response.status, 200);
  assert.equal(result.success, true);
  assert.equal(result.data.status, "REJECTED");
  assert.equal(update.reviewedBy, reviewerId);
  assert.ok(update.reviewedAt instanceof Date);
  assert.equal(update.rejectionReason, "Incorrect student grades");
  assert.equal(update.approvedBy, null);
  assert.equal(update.approvedAt, null);
});

test("returns 404 when the submission does not exist", async () => {
  const deps = dependencies({
    findAndUpdate: async () => null,
    exists: async () => null,
  });

  const response = await handleGradeSubmissionReview(
    request(JSON.stringify({ status: "APPROVED" })),
    submissionId,
    deps,
  );

  assert.equal(response.status, 404);
});

test("returns 409 when the submission has already been reviewed", async () => {
  const deps = dependencies({
    findAndUpdate: async () => null,
    exists: async () => ({ _id: submissionId }),
  });

  const response = await handleGradeSubmissionReview(
    request(JSON.stringify({ status: "APPROVED" })),
    submissionId,
    deps,
  );

  assert.equal(response.status, 409);
});

test("returns 500 when the database operation fails", async (t) => {
  t.mock.method(console, "error", () => {});

  const deps = dependencies({
    connect: async () => {
      throw new Error("Database unavailable");
    },
  });

  const response = await handleGradeSubmissionReview(
    request(JSON.stringify({ status: "APPROVED" })),
    submissionId,
    deps,
  );

  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), {
    success: false,
    error: "Failed to review grade submission",
  });
});
