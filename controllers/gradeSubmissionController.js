import GradeSubmission from '../models/GradeSubmission.js';

export async function submitGradeSubmission(submission) {
  const record = new GradeSubmission(submission);
  return record.save();
}

const gradeSubmissionController = {
  submitGradeSubmission,
};

export default gradeSubmissionController;
