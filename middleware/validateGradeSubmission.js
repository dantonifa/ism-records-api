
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

  if (
    typeof body.subjectId !== "string" ||
    !body.subjectId.trim() ||
    body.subjectId.trim().length > 100
  ) {
    return { error: "A valid subject ID is required" };
  }

  if (
    typeof body.courseSection !== "string" ||
    !body.courseSection.trim() ||
    body.courseSection.trim().length > 100
  ) {
    return { error: "A valid course section is required" };
  }

  if (
    body.term !== undefined &&
    (typeof body.term !== "string" ||
      !body.term.trim() ||
      body.term.trim().length > 50)
  ) {
    return { error: "Term must be a valid string of at most 50 characters" };
  }

  if (!Array.isArray(body.grades) || body.grades.length === 0) {
    return { error: "Grades must be a non-empty array" };
  }

  const studentIds = new Set();
  const validatedGrades = [];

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
      typeof grade.studentId !== "string" ||
      !grade.studentId.trim() ||
      grade.studentId.trim().length > 100
    ) {
      return { error: "Each grade must have a valid student ID" };
    }

    const studentId = grade.studentId.trim();

    if (studentIds.has(studentId)) {
      return { error: `Duplicate student ID: ${studentId}` };
    }

    studentIds.add(studentId);

    if (
      typeof grade.score !== "number" ||
      !Number.isFinite(grade.score) ||
      grade.score < 0 ||
      grade.score > 100
    ) {
      return { error: "Each grade score must be between 0 and 100" };
    }

    if (
      grade.comments !== undefined &&
      (typeof grade.comments !== "string" ||
        grade.comments.length > 500)
    ) {
      return { error: "Grade comments must be text of at most 500 characters" };
    }

    validatedGrades.push({
      studentId,
      score: grade.score,
      ...(grade.comments !== undefined
        ? { comments: grade.comments }
        : {}),
    });
  }

  // Never accept teacherId from the client.
  return {
    submission: {
      subjectId: body.subjectId.trim(),
      courseSection: body.courseSection.trim(),
      ...(body.term !== undefined ? { term: body.term.trim() } : {}),
      grades: validatedGrades,
    },
  };
}

module.exports = validateGradeSubmission;
