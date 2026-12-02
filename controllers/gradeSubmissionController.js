<<<<<<< HEAD
import GradeSubmission from '../models/GradeSubmission.js';

export async function submitGradeSubmission(submission) {
=======
const GradeSubmission = require('../models/GradeSubmission');

async function submitGradeSubmission(submission) {
>>>>>>> origin/main
  const record = new GradeSubmission(submission);
  return record.save();
}

<<<<<<< HEAD
const gradeSubmissionController = {
  submitGradeSubmission,
};

export default gradeSubmissionController;
=======
module.exports = { submitGradeSubmission };
>>>>>>> origin/main
