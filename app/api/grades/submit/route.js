
import validateGradeSubmission from "../../../../middleware/validateGradeSubmission.js";
import gradeSubmissionController from "../../../../controllers/gradeSubmissionController.js";
import Teacher from "../../../../models/teacher.js";
import { dbConnect } from "../../../../lib/db.js";
import { requireRole } from "../../../../lib/authorization.js";
import { handleGradeSubmission } from "../../../../lib/gradeSubmissionHandler.js";

export async function POST(request) {
  return handleGradeSubmission(request, {
    authorize: () => requireRole(["teacher"]),
    connect: dbConnect,
    findTeacher: (userId) => Teacher.findOne({ userId }),
    validate: validateGradeSubmission,
    save: (submission) =>
      gradeSubmissionController.submitGradeSubmission(submission),
  });
}
