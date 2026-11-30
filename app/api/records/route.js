import { NextResponse } from "next/server";
import { dbConnect } from "../../../lib/db";
import Record from "../../../models/record";
import { requireRole } from "../../../lib/authorization";
import { z } from "zod";

const recordSchema = z
  .object({
    studentId: z.string().trim().min(1).max(50),
    name: z.string().trim().min(2).max(100),
    course: z.string().trim().min(1).max(100),
    grades: z
      .object({
        parcial1: z.number().min(0).max(100),
        parcial2: z.number().min(0).max(100),
        parcial3: z.number().min(0).max(100),
        parcial4: z.number().min(0).max(100),
      })
      .strict(),
    grado: z.string().trim().min(1).max(50),
    seccion: z.string().trim().min(1).max(50),
    year: z.number().int().min(2000).max(2100),
  })
  .strict();

// GET: Admin and staff can view all academic records.
export async function GET() {
  const { response } = await requireRole(["admin", "staff"]);

  if (response) return response;

  try {
    await dbConnect();
    const records = await Record.find({});

    return NextResponse.json(
      {
        success: true,
        count: records.length,
        data: records,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching records:", error);

    return NextResponse.json(
      { success: false, error: "Failed to fetch records." },
      { status: 500 },
    );
  }
}

// POST: Admin and staff can create academic record profiles.
export async function POST(request) {
  const { response } = await requireRole(["admin", "staff"]);

  if (response) return response;

  try {
    const body = await request.json();
    const validation = recordSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid academic record data.",
          details: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    }

    await dbConnect();

    const newRecord = await Record.create(validation.data);

    return NextResponse.json(
      {
        success: true,
        message: "Academic record profile stored successfully.",
        data: newRecord,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    console.error("Error creating record:", error);

    return NextResponse.json(
      { success: false, error: "Failed to create academic record." },
      { status: 500 },
    );
  }
}