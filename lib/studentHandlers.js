import Student from "../models/Student.js";
import {
  clientSafeValidationError,
  validateStudent,
} from "../middleware/validateStudent.js";
import { dbConnect } from "./db.js";
import { readBody } from "./requestBody.js";

function failure(status, message) {
  return Response.json({ success: false, message }, { status });
}

function buildStudentQuery(searchParams) {
  const query = {};
  const status = (searchParams.get("status") || "active").trim().toLowerCase();
  const studentId = (searchParams.get("studentId") || "").trim();
  const name = (searchParams.get("name") || "").trim();
  const q = (searchParams.get("q") || "").trim();

  if (status !== "all") {
    if (status !== "active" && status !== "archived") {
      return { error: "Status filter must be active, archived, or all." };
    }
    query.status = status;
  }

  if (studentId) {
    query.studentId = new RegExp(
      `^${studentId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
      "i",
    );
  }

  const orFilters = [];
  if (name) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    orFilters.push(
      { firstName: new RegExp(escaped, "i") },
      { lastName: new RegExp(escaped, "i") },
    );
  }

  if (q) {
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(escaped, "i");
    orFilters.push(
      { studentId: pattern },
      { firstName: pattern },
      { lastName: pattern },
      { email: pattern },
    );
  }

  if (orFilters.length) {
    query.$or = orFilters;
  }

  return { query };
}

export function createStudentHandlers(authorize, assignedStudentFilter) {
  return {
    async list(request) {
      try {
        const auth = await authorize(["admin", "staff", "teacher"]);
        if (auth.response) return auth.response;
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const built = buildStudentQuery(searchParams);
        if (built.error) return failure(400, built.error);

        if (auth.user.role === "teacher") {
          built.query.$and = [await assignedStudentFilter(auth.user)];
        }

        const students = await Student.find(built.query).sort({
          lastName: 1,
          firstName: 1,
        });

        return Response.json({
          success: true,
          count: students.length,
          data: students,
          canManage: auth.user.role === "admin",
          canCreate: auth.user.role === "admin" || auth.user.role === "staff",
        });
      } catch (error) {
        console.error("Unable to list students:", error.name);
        return failure(500, "Unable to list students.");
      }
    },

    async create(request) {
      try {
        const auth = await authorize(["admin", "staff"]);
        if (auth.response) return auth.response;
        const input = await readBody(request);
        if (input.error) return failure(400, input.error);
        const validated = validateStudent(input.body);
        if (validated.error) return failure(400, validated.error);
        await dbConnect();
        const student = await Student.create(validated.data);
        return Response.json(
          {
            success: true,
            message: "Student profile created successfully.",
            data: student,
          },
          { status: 201 },
        );
      } catch (error) {
        if (error.code === 11000) {
          return failure(400, clientSafeValidationError(error));
        }
        console.error("Unable to create student:", error.name);
        return failure(500, clientSafeValidationError(error));
      }
    },

    async get(request, context) {
      try {
        const auth = await authorize(["admin", "staff", "teacher"]);
        if (auth.response) return auth.response;
        await dbConnect();
        const { id } = await context.params;
        const query =
          auth.user.role === "teacher"
            ? { $and: [await assignedStudentFilter(auth.user), { studentId: id }] }
            : { studentId: id };
        const student = await Student.findOne(query);
        if (!student) return failure(404, "Student profile not found.");
        return Response.json({
          success: true,
          data: student,
          canManage: auth.user.role === "admin",
          canViewHistory: auth.user.role !== "teacher",
        });
      } catch (error) {
        console.error("Unable to fetch student:", error.name);
        return failure(500, "Unable to fetch student.");
      }
    },

    async update(request, context) {
      try {
        const auth = await authorize(["admin"]);
        if (auth.response) return auth.response;
        const input = await readBody(request);
        if (input.error) return failure(400, input.error);
        const validated = validateStudent(input.body, { partial: true });
        if (validated.error) return failure(400, validated.error);
        await dbConnect();
        const { id } = await context.params;
        const student = await Student.findOneAndUpdate(
          { studentId: id },
          validated.data,
          { new: true, runValidators: true },
        );
        if (!student) return failure(404, "Student profile not found.");
        return Response.json({
          success: true,
          message: "Student profile updated successfully.",
          data: student,
        });
      } catch (error) {
        console.error("Unable to update student:", error.name);
        return failure(400, clientSafeValidationError(error));
      }
    },

    async archive(request, context) {
      try {
        const auth = await authorize(["admin"]);
        if (auth.response) return auth.response;
        await dbConnect();
        const { id } = await context.params;
        const student = await Student.findOneAndUpdate(
          { studentId: id, status: "active" },
          { status: "archived" },
          { new: true },
        );
        if (!student) {
          const existing = await Student.findOne({ studentId: id });
          if (!existing) return failure(404, "Student profile not found.");
          return Response.json({
            success: true,
            message: "Student profile is already removed from normal use.",
            data: existing,
          });
        }
        return Response.json({
          success: true,
          message: "Student profile removed from normal use.",
          data: student,
        });
      } catch (error) {
        console.error("Unable to archive student:", error.name);
        return failure(500, "Unable to remove student profile.");
      }
    },
  };
}
