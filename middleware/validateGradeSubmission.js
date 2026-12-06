const GradeSubmission = require('../models/GradeSubmission');

const MIN_SCORE = 0;
const MAX_SCORE = 100;
const ALLOWED_TERMS = new Set([
  'Q1',
  'Q2',
  'Q3',
  'Q4',
  'parcial1',
  'parcial2',
  'parcial3',
  'parcial4',
]);

const submissionFields = new Set([
  'teacherId',
  'subjectId',
  'gradeLevel',
  'courseSection',
  'term',
  'year',
  'grades',
]);

const gradeFields = new Set(['studentId', 'score', 'comments', 'operation']);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateGradeSubmission(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be a non-empty object' };
  }

  if (Object.keys(body).length === 0) {
    return { error: 'Request body cannot be empty' };
  }

  const unexpectedField = Object.keys(body).find(
    (field) => !submissionFields.has(field)
  );

  if (unexpectedField) {
    return { error: `Unexpected field: ${unexpectedField}` };
  }

  if (!isNonEmptyString(body.subjectId)) {
    return { error: 'subjectId is required and must be a non-empty string' };
  }

  if (!isNonEmptyString(body.gradeLevel) || body.gradeLevel.trim().length > 40) {
    return {
      error: 'gradeLevel is required and must be a string of at most 40 characters',
    };
  }

  if (!isNonEmptyString(body.courseSection)) {
    return {
      error: 'courseSection is required and must be a non-empty string',
    };
  }

  if (!isNonEmptyString(body.term) || !ALLOWED_TERMS.has(body.term.trim())) {
    return {
      error: `term must be one of: ${Array.from(ALLOWED_TERMS).join(', ')}`,
    };
  }

  if (!Array.isArray(body.grades) || body.grades.length === 0) {
    return { error: 'Grades must be a non-empty array' };
  }

  for (const grade of body.grades) {
    if (!grade || typeof grade !== 'object' || Array.isArray(grade)) {
      return { error: 'Each grade must be an object' };
    }

    if (Object.keys(grade).length === 0) {
      return { error: 'Each grade entry cannot be empty' };
    }

    const unexpectedGradeField = Object.keys(grade).find(
      (field) => !gradeFields.has(field)
    );

    if (unexpectedGradeField) {
      return { error: `Unexpected grade field: ${unexpectedGradeField}` };
    }

    if (!isNonEmptyString(grade.studentId)) {
      return { error: 'Each grade must include a valid studentId' };
    }

    if (
      grade.operation !== undefined &&
      !['set', 'remove'].includes(grade.operation)
    ) {
      return { error: 'Each grade operation must be set or remove' };
    }
    if (grade.operation === 'remove' && grade.score !== undefined) {
      return { error: 'A removal request must not include a score' };
    }
    if (
      grade.operation !== 'remove' &&
      (typeof grade.score !== 'number' ||
        !Number.isFinite(grade.score) ||
        grade.score < MIN_SCORE ||
        grade.score > MAX_SCORE)
    ) {
      return {
        error: `Each grade score must be a finite number between ${MIN_SCORE} and ${MAX_SCORE}`,
      };
    }

    if (grade.comments !== undefined && typeof grade.comments !== 'string') {
      return { error: 'Grade comments must be a string when provided' };
    }
  }

  const normalizedBody = {
    ...body,
    subjectId: body.subjectId.trim(),
    gradeLevel: body.gradeLevel.trim(),
    courseSection: body.courseSection.trim(),
    term: body.term.trim(),
    grades: body.grades.map((grade) => ({
      ...grade,
      studentId: grade.studentId.trim(),
    })),
  };

  const submission = new GradeSubmission(normalizedBody);
  const validationError = submission.validateSync();

  if (validationError) {
    return { error: validationError.message };
  }

  return { submission };
}

module.exports = validateGradeSubmission;
