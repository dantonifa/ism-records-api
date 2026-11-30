import { NextResponse } from "next/server";
import { dbConnect } from "../../../../lib/db";
import Record from "../../../../models/record";
import { requireRole } from "../../../../lib/authorization";
import { z } from "zod";

const updateRecordSchema = z
  .object({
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
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

// GET: Admin and staff can retrieve an individual student record.
export async function GET(request, { params }) {
  const { response } = await requireRole(["admin", "staff"]);

  if (response) return response;

  try {
    await dbConnect();
    const { id } = await params;

    const student = await Record.findOne({ studentId: id });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student profile not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: true, data: student },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching single record:", error);

    return NextResponse.json(
      { success: false, error: "Failed to fetch student record." },
      { status: 500 },
    );
  }
}

// PUT: Admin and staff can update an individual student record.
export async function PUT(request, { params }) {
  const { response } = await requireRole(["admin", "staff"]);

  if (response) return response;

  try {
    const body = await request.json();
    const validation = updateRecordSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid student record data.",
          details: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    }

    await dbConnect();
    const { id } = await params;

    const updatedRecord = await Record.findOneAndUpdate(
      { studentId: id },
      { $set: validation.data },
      { new: true, runValidators: true },
    );

    if (!updatedRecord) {
      return NextResponse.json(
        { success: false, message: "Student profile not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Student record updated successfully.",
        data: updatedRecord,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 },
      );
    }

    console.error("Error updating record:", error);

    return NextResponse.json(
      { success: false, error: "Failed to update student record." },
      { status: 500 },
    );
  }
}

// DELETE: Admin and staff can delete an individual student record.
export async function DELETE(request, { params }) {
  const { response } = await requireRole(["admin", "staff"]);

  if (response) return response;

  try {
    await dbConnect();
    const { id } = await params;

    const deletedRecord = await Record.findOneAndDelete({
      studentId: id,
    });

    if (!deletedRecord) {
      return NextResponse.json(
        { success: false, message: "Student profile not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Student record deleted successfully.",
        data: deletedRecord,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error deleting record:", error);

    return NextResponse.json(
      { success: false, error: "Failed to delete student record." },
      { status: 500 },
    );
  }
}