import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
    required: true,
  },
  subjectId: {
    type: String,
    required: true,
    trim: true,
  },
  gradeLevel: {
    type: String,
    required: true,
    trim: true,
    maxlength: 40,
  },
  courseSection: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20,
  },
  year: {
    type: Number,
    required: true,
  },
  studentIds: [
    {
      type: String,
      required: true,
      trim: true,
    },
  ],
});

assignmentSchema.index(
  {
    teacherId: 1,
    subjectId: 1,
    gradeLevel: 1,
    courseSection: 1,
    year: 1,
  },
  { unique: true }
);

export default mongoose.models.TeachingAssignment ||
  mongoose.model('TeachingAssignment', assignmentSchema);