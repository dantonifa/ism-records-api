
const GradeSubmission = require("../models/GradeSubmission");

const submissionFields = new Set([
  "subjectId",
  "courseSection",
  "term",
  "grades",
]);

const gradeFields = new Set(["studentId", "score", "comments"]);

function validateGradeSubmission(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be an object" };
  }

  const unexpectedField = Object.keys(body).find(
    (field) => !submissionFields.has(field),
  );

  if (unexpectedField) {
    return { error: `Unexpected field: ${unexpectedField}` };
  }

  if (!Array.isArray(body.grades) || body.grades.length === 0) {
    return { error: "Grades must be a non-empty array" };
  }

  for (const grade of body.grades) {
    if (!grade || typeof grade !== "object" || Array.isArray(grade)) {
      return { error: "Each grade must be an object" };
    }

    const unexpectedGradeField = Object.keys(grade).find(
      (field) => !gradeFields.has(field),
    );

    if (unexpectedGradeField) {
      return { error: `Unexpected grade field: ${unexpectedGradeField}` };
    }

    if (
      typeof grade.score !== "number" ||
      !Number.isFinite(grade.score) ||
      grade.score < 0 ||
      grade.score > 100
    ) {
      return { error: "Each grade score must be between 0 and 100" };
    }

    if (
      typeof grade.studentId !== "string" ||
      !grade.studentId.trim()
    ) {
      return { error: "Each grade must have a valid student ID" };
    }
  }

  // teacherId is deliberately not accepted from the client.
  return { submission: body };
}

module.exports = validateGradeSubmission;
