
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { requireRole } from "../../../../../lib/authorization.js";
import { dbConnect } from "../../../../../lib/db.js";
import User from "../../../../../models/User.js";

const decisionSchema = z.discriminatedUnion("accountStatus", [
  z.object({
    accountStatus: z.literal("approved"),
    role: z.enum(["teacher", "staff", "student"]),
    studentId: z.string().trim().min(1).max(50).optional(),
  }).strict(),
  z.object({
    accountStatus: z.literal("rejected"),
  }).strict(),
]);

export async function PATCH(request, { params }) {
  const { user, response } = await requireRole(["admin"]);

  if (response) return response;

  const { id } = await params;
  if (user.id === id) {
    return NextResponse.json(
      {
        success: false,
        error: "Administrators cannot approve or reject their own accounts.",
      },
      { status: 403 },
    );
  }

  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json(
      { success: false, error: "Invalid user ID." },
      { status: 400 },
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = decisionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid account decision.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const decision = parsed.data;

  if (
    decision.accountStatus === "approved" &&
    decision.role === "student" &&
    !decision.studentId
  ) {
    return NextResponse.json(
      {
        success: false,
        error: "A student ID is required for student accounts.",
      },
      { status: 400 },
    );
  }

  try {
    await dbConnect();

    const filter = {
      _id: id,
      accountStatus: "pending",
    };

    let update;

    if (decision.accountStatus === "approved") {
      update = {
        $set: {
          accountStatus: "approved",
          isActive: true,
          role: decision.role,
          approvedBy: user.id,
          approvedAt: new Date(),
          studentId:
            decision.role === "student" ? decision.studentId : null,
        },
      };
    } else {
      update = {
        $set: {
          accountStatus: "rejected",
          isActive: false,
        },
      };
    }

    const updatedUser = await User.findOneAndUpdate(filter, update, {
      new: true,
      runValidators: true,
    })
      .select("name email role studentId accountStatus isActive approvedAt")
      .lean();

    if (!updatedUser) {
      return NextResponse.json(
        {
          success: false,
          error: "Pending user not found or already processed.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          decision.accountStatus === "approved"
            ? "User approved successfully."
            : "Registration rejected successfully.",
        data: updatedUser,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          error: "This student ID is already linked to another account.",
        },
        { status: 409 },
      );
    }

    console.error("Error processing account decision:", error);

    return NextResponse.json(
      { success: false, error: "Unable to process account decision." },
      { status: 500 },
    );
  }
}
