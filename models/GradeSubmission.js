
const mongoose = require("mongoose");

const gradeSubmissionSchema = new mongoose.Schema(
  {
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },

    subjectId: {
      type: String,
      required: true,
      trim: true,
    },

    courseSection: {
      type: String,
      required: true,
      trim: true,
    },

    term: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: ["PENDING_REVIEW", "APPROVED", "REJECTED"],
      default: "PENDING_REVIEW",
      required: true,
    },

    submittedAt: {
      type: Date,
      default: Date.now,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    rejectionReason: {
      type: String,
      default: null,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    grades: [
      {
        studentId: {
          type: String,
          required: true,
          trim: true,
        },

        score: {
          type: Number,
          required: true,
          min: 0,
          max: 100,
        },

        comments: {
          type: String,
          trim: true,
        },
      },
    ],
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.GradeSubmission ||
  mongoose.model("GradeSubmission", gradeSubmissionSchema);
