import { NextResponse } from "next/server";
import { requireRole } from "../../../../lib/authorization.js";
import { dbConnect } from "../../../../lib/db.js";
import GradeSubmission from "../../../../models/GradeSubmission.js";

export async function GET(request) {
  const { response } = await requireRole(["admin", "staff"]);
  if (response) return response;

  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const requestedStatus = searchParams.get("status");

    const allowedStatuses = [
      "PENDING_REVIEW",
      "APPROVED",
      "REJECTED",
    ];

    if (
      requestedStatus &&
      !allowedStatuses.includes(requestedStatus)
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid submission status." },
        { status: 400 },
      );
    }

    const filter = requestedStatus
      ? { status: requestedStatus }
      : { status: "PENDING_REVIEW" };

    const submissions = await GradeSubmission.find(filter)
      .populate("teacherId", "teacherId department email")
      .sort({ submittedAt: 1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        count: submissions.length,
        data: submissions,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error retrieving grade submissions:", error);

    return NextResponse.json(
      { success: false, error: "Unable to retrieve grade submissions." },
      { status: 500 },
    );
  }
}