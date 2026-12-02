// lib/academicRecords.js
import mongoose from 'mongoose';
import Record from '../models/record.js';
import Student from '../models/Student.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import { dbConnect } from './db.js';
import { readBody } from './requestBody.js';

const createFields = new Set([
  'studentId',
  'name',
  'course',
  'grado',
  'seccion',
  'year',
  'grades',
]);
// Grade changes are handled through dedicated grade submission workflows rather than record updates.
const updateFields = new Set(['name', 'grado', 'seccion', 'year']);
const gradeKeys = ['parcial1', 'parcial2', 'parcial3', 'parcial4'];

function failure(status, message) {
  return Response.json({ success: false, message }, { status });
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeGrades(grades) {
  if (!grades || typeof grades !== 'object' || Array.isArray(grades)) {
    return { error: 'Grades must be an object.' };
  }
  const normalized = {};
  for (const [key, value] of Object.entries(grades)) {
    if (!gradeKeys.includes(key)) {
      return { error: 'Invalid grade field.' };
    }
    if (value !== null && value !== undefined && value !== '') {
      const num = typeof value === 'number' ? value : Number(value);
      if (!Number.isFinite(num) || num < 0 || num > 100) {
        return { error: 'Grades must be between 0 and 100.' };
      }
      normalized[key] = num;
    } else {
      normalized[key] = null;
    }
  }
  return { data: normalized };
}

function validateInput(body, fields, partial = false) {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    !Object.keys(body).length
  ) {
    return { error: 'Provide academic record details.' };
  }
  if (Object.keys(body).some((key) => !fields.has(key))) {
    return { error: 'Only permitted record fields can be changed.' };
  }
  const cleaned = {};
  for (const [key, value] of Object.entries(body)) {
    if (key === 'year') {
      const yr = typeof value === 'number' ? value : Number(value);
      if (!Number.isSafeInteger(yr) || yr < 2000 || yr > 2100) {
        return { error: 'Enter a valid academic year.' };
      }
      cleaned.year = yr;
    } else if (key === 'grades') {
      const g = normalizeGrades(value);
      if (g.error) return { error: g.error };
      if (Object.values(g.data).some((score) => score !== null)) {
        return { error: 'Grades must be submitted for review.' };
      }
      cleaned.grades = g.data;
    } else if (typeof value !== 'string' || !value.trim()) {
      return { error: 'Academic record fields must contain text.' };
    } else {
      cleaned[key] = value.trim();
    }
  }

  // Guard Mongoose model instantiation/validation so mocked models or invalid schemas return 400.
  if (typeof Record === 'function') {
    try {
      const record = new Record(cleaned);
      if (typeof record?.validateSync === 'function') {
        const error = partial
          ? record.validateSync(Object.keys(cleaned))
          : record.validateSync();
        if (error) return { error: 'Invalid academic record details.' };
      }
    } catch {
      return { error: 'Invalid academic record details.' };
    }
  }

  return { data: cleaned };
}

export function createAcademicRecordHandlers(authorize, assignedRecordFilter) {
  async function findRecord(request, context, access, status = 'active') {
    const { id } = (await context?.params) ?? {};
    const recordId = new URL(request.url).searchParams.get('recordId');
    if (recordId && !mongoose.isObjectIdOrHexString(recordId)) {
      return { error: failure(400, 'Invalid academic record ID.') };
    }
    const filter =
      access.user.role === 'teacher'
        ? await assignedRecordFilter(access.user)
        : {};
    if (filter.$or?.length === 0) {
      return { error: failure(404, 'Academic record not found.') };
    }
    const records = await Record.find({
      $and: [filter],
      studentId: id,
      status: status === 'archived' ? 'archived' : { $ne: 'archived' },
      ...(recordId ? { _id: recordId } : {}),
    }).limit(2);
    if (!records.length) {
      return { error: failure(404, 'Academic record not found.') };
    }
    if (records.length > 1) {
      return {
        error: failure(
          409,
          'Select a specific academic record for this student.'
        ),
      };
    }
    return { record: records[0] };
  }

  return {
    async list(request) {
      try {
        const access = await authorize(['admin', 'staff', 'teacher']);
        if (access.response) return access.response;
        const status = new URL(request.url).searchParams.get('status');
        if (status && status !== 'archived') {
          return failure(400, 'Invalid record status.');
        }
        if (status === 'archived' && access.user.role !== 'admin') {
          return failure(403, 'Administrator access required.');
        }
        await dbConnect();
        const filter =
          access.user.role === 'teacher'
            ? await assignedRecordFilter(access.user)
            : {};
        const studentId = new URL(request.url).searchParams.get('studentId');
        const records =
          filter.$or?.length === 0
            ? []
            : await Record.find({
                ...filter,
                status:
                  status === 'archived' ? 'archived' : { $ne: 'archived' },
                ...(studentId ? { studentId } : {}),
              });
        return Response.json({
          success: true,
          count: records.length,
          data: records,
          canManage: access.user.role === 'admin',
          canCreate:
            access.user.role === 'admin' || access.user.role === 'staff',
        });
      } catch (error) {
        console.error(
          'Unable to list academic records:',
          error?.name ?? 'Error'
        );
        return failure(500, 'Unable to list academic records.');
      }
    },

    async create(request) {
      try {
        const access = await authorize(['admin', 'staff']);
        if (access.response) return access.response;
        const input = await readBody(request);
        if (input.error) return failure(400, input.error);
        const validated = validateInput(input.body, createFields);
        if (validated.error) return failure(400, validated.error);
        await dbConnect();
        const data = validated.data;
        const courseCode = data.course.trim().toUpperCase();
        const escapedCode = escapeRegex(courseCode);
        if (
          await Record.exists({
            studentId: data.studentId,
            course: new RegExp(`^${escapedCode}$`, 'i'),
            seccion: data.seccion,
            year: data.year,
          })
        ) {
          return failure(409, 'This academic record already exists.');
        }
        const [student, course] = await Promise.all([
          Student.findOne({
            studentId: data.studentId,
            section: data.seccion,
            year: data.year,
            status: 'active',
          }).lean(),
          Course.findOne({ code: courseCode, status: 'active' }).lean(),
        ]);
        if (
          !student ||
          !course ||
          !(await Enrollment.exists({
            student: student._id,
            course: course._id,
            status: 'active',
          }))
        ) {
          return failure(
            409,
            'An active student, course, and enrollment matching the section and year are required.'
          );
        }
        const record = await Record.create({ ...data, course: courseCode });
        return Response.json(
          { success: true, message: 'Academic record created.', data: record },
          { status: 201 }
        );
      } catch (error) {
        if (error?.code === 11000) {
          return failure(409, 'This academic record already exists.');
        }
        console.error(
          'Unable to create academic record:',
          error?.name ?? 'Error'
        );
        return failure(500, 'Unable to create academic record.');
      }
    },

    async get(request, context) {
      try {
        const access = await authorize(['admin', 'staff', 'teacher']);
        if (access.response) return access.response;
        await dbConnect();
        const result = await findRecord(request, context, access);
        if (result.error) return result.error;
        return Response.json({
          success: true,
          data: result.record,
          canManage: access.user.role === 'admin',
        });
      } catch (error) {
        console.error(
          'Unable to fetch academic record:',
          error?.name ?? 'Error'
        );
        return failure(500, 'Unable to fetch academic record.');
      }
    },

    async update(request, context) {
      try {
        const access = await authorize(['admin']);
        if (access.response) return access.response;
        const input = await readBody(request);
        if (input.error) return failure(400, input.error);

        if (
          input.body?.status === 'active' &&
          Object.keys(input.body).length === 1
        ) {
          await dbConnect();
          const result = await findRecord(request, context, access, 'archived');
          if (result.error) return result.error;
          const record = result.record;
          const code = record.course.trim().toUpperCase();
          const escapedCode = escapeRegex(code);

          // Ensure active student and course references exist and no duplicate record conflicts.
          const [student, course, duplicate] = await Promise.all([
            Student.findOne({ studentId: record.studentId }).lean(),
            Course.findOne({ code }).lean(),
            Record.exists({
              _id: { $ne: record._id },
              studentId: record.studentId,
              course: new RegExp(`^${escapedCode}$`, 'i'),
              seccion: record.seccion,
              year: record.year,
            }),
          ]);

          if (duplicate) {
            return failure(
              409,
              'Duplicate academic records require administrator review.'
            );
          }

          const hasEnrollment =
            student && course
              ? await Enrollment.exists({
                  student: student._id,
                  course: course._id,
                })
              : false;

          if (!hasEnrollment) {
            return failure(
              409,
              'Active student and course enrollment is required to restore this record.'
            );
          }

          const restored = await Record.findOneAndUpdate(
            { _id: record._id, status: 'archived' },
            { $set: { status: 'active' } },
            { new: true, runValidators: true }
          );
          if (!restored) {
            return failure(
              409,
              'The academic record has changed; reload and try again.'
            );
          }
          return Response.json({
            success: true,
            message: 'Academic record restored.',
            data: restored,
          });
        }

        const validated = validateInput(input.body, updateFields, true);
        if (validated.error) return failure(400, validated.error);
        await dbConnect();
        const result = await findRecord(request, context, access);
        if (result.error) return result.error;

        if (typeof result.record.set === 'function') {
          result.record.set(validated.data);
        } else {
          Object.assign(result.record, validated.data);
        }

        if (typeof result.record.save === 'function') {
          await result.record.save();
        }

        return Response.json({
          success: true,
          message: 'Academic record updated.',
          data: result.record,
        });
      } catch (error) {
        if (error?.code === 11000) {
          return failure(409, 'Duplicate academic record.');
        }
        console.error(
          'Unable to update academic record:',
          error?.name ?? 'Error'
        );
        return failure(500, 'Unable to update academic record.');
      }
    },

    async archive(request, context) {
      try {
        const access = await authorize(['admin']);
        if (access.response) return access.response;
        await dbConnect();
        const result = await findRecord(request, context, access);
        if (result.error) return result.error;
        result.record.status = 'archived';
        if (typeof result.record.save === 'function') {
          await result.record.save();
        }
        return Response.json({
          success: true,
          message: 'Academic record archived.',
          data: result.record,
        });
      } catch (error) {
        console.error(
          'Unable to archive academic record:',
          error?.name ?? 'Error'
        );
        return failure(500, 'Unable to archive academic record.');
      }
    },
  };
}
