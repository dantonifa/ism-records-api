
import mongoose from "mongoose";
import { requireRole } from "../../../../../../lib/authorization.js";
import { dbConnect } from "../../../../../../lib/db.js";
import { handleGradeSubmissionReview } from "../../../../../../lib/gradeSubmissionReviewHandler.js";
import GradeSubmission from "../../../../../../models/GradeSubmission.js";

export async function PATCH(request, { params }) {
  const { id } = await params;

  return handleGradeSubmissionReview(request, id, {
    authorize: () => requireRole(["admin", "staff"]),
    connect: dbConnect,
    isValidId: mongoose.isValidObjectId,

    findAndUpdate: (filter, update, options) =>
      GradeSubmission.findOneAndUpdate(filter, update, options)
        .populate("teacherId", "teacherId department email")
        .lean(),

    exists: (filter) => GradeSubmission.exists(filter),
  });
}
