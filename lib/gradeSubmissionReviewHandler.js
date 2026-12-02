import { z } from "zod";

const reviewSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("APPROVED"),
  }).strict(),

  z.object({
    status: z.literal("REJECTED"),
    rejectionReason: z.string().trim().min(5).max(500),
  }).strict(),
]);

export async function handleGradeSubmissionReview(request, id, {
  authorize,
  connect,
  isValidId,
  findAndUpdate,
  exists,
}) {
  const { user, response } = await authorize();

  if (response) return response;

  if (!isValidId(id)) {
    return Response.json(
      { success: false, error: "Invalid submission ID" },
      { status: 400 },
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const parsed = reviewSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      {
        success: false,
        error: "Invalid review data",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  try {
    await connect();

    const now = new Date();
    const decision = parsed.data;

    const update = decision.status === "APPROVED"
      ? {
          $set: {
            status: "APPROVED",
            approvedBy: user.id,
            approvedAt: now,
            reviewedBy: user.id,
            reviewedAt: now,
            rejectionReason: null,
          },
        }
      : {
          $set: {
            status: "REJECTED",
            reviewedBy: user.id,
            reviewedAt: now,
            rejectionReason: decision.rejectionReason,
            approvedBy: null,
            approvedAt: null,
          },
        };

    const submission = await findAndUpdate(
      { _id: id, status: "PENDING_REVIEW" },
      update,
      { new: true, runValidators: true },
    );

    if (!submission) {
      const existing = await exists({ _id: id });

      return Response.json(
        {
          success: false,
          error: existing
            ? "This submission has already been reviewed"
            : "Grade submission not found",
        },
        { status: existing ? 409 : 404 },
      );
    }

    return Response.json(
      {
        success: true,
        message: `Grade submission ${decision.status.toLowerCase()}`,
        data: submission,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Grade review failed:", error);

    return Response.json(
      { success: false, error: "Failed to review grade submission" },
      { status: 500 },
    );
  }
}