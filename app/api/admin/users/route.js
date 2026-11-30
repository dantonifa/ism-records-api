import { NextResponse } from "next/server";
import { requireRole } from "../../../../lib/authorization.js";
import { dbConnect } from "../../../../lib/db.js";
import User from "../../../../models/User.js";

export async function GET() {
  const { response } = await requireRole(["admin"]);

  if (response) return response;

  try {
    await dbConnect();

    const users = await User.find({ accountStatus: "pending" })
      .select("name email role studentId accountStatus createdAt")
      .sort({ createdAt: 1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        count: users.length,
        data: users,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error retrieving pending users:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to retrieve pending registrations.",
      },
      { status: 500 },
    );
  }
}