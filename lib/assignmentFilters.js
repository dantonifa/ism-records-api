import TeachingAssignment from "../models/TeachingAssignment.js";

export async function assignedStudentFilter(user) {
  if (!user.teacherId) return { _id: { $in: [] } };
  const assignments = await TeachingAssignment.find({ teacherId: user.teacherId }).lean();
  const studentIds = [
    ...new Set(
      assignments.flatMap((assignment) =>
        Array.isArray(assignment.studentIds) ? assignment.studentIds : [],
      ),
    ),
  ];
  if (!studentIds.length) return { _id: { $in: [] } };
  return { status: "active", studentId: { $in: studentIds } };
}

export async function assignedRecordFilter(user) {
  if (!user.teacherId) return { _id: { $in: [] } };
  const assignments = await TeachingAssignment.find({ teacherId: user.teacherId }).lean();
  return {
    $or: assignments.map(({ subjectId, courseSection, year, studentIds }) => ({
      course: new RegExp(`^${subjectId.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
      seccion: courseSection,
      year,
      studentId: { $in: studentIds },
    })),
  };
}
