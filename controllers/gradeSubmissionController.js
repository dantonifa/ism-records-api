<<<<<<< HEAD
<<<<<<< HEAD
import GradeSubmission from '../models/GradeSubmission.js';

export async function submitGradeSubmission(submission) {
=======
const GradeSubmission = require('../models/GradeSubmission');

async function submitGradeSubmission(submission) {
>>>>>>> origin/main
=======
const GradeSubmission = require('../models/GradeSubmission');

async function submitGradeSubmission(submission) {
>>>>>>> 01f447e374a40f3abc9dd812952baff35dff3b01
  const record = new GradeSubmission(submission);
  return record.save();
}

<<<<<<< HEAD
<<<<<<< HEAD
const gradeSubmissionController = {
  submitGradeSubmission,
};

export default gradeSubmissionController;
=======
module.exports = { submitGradeSubmission };
>>>>>>> origin/main
=======
module.exports = { submitGradeSubmission };
>>>>>>> 01f447e374a40f3abc9dd812952baff35dff3b01
