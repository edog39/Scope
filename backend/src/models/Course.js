import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    canvasCourseId: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    courseCode: {
      type: String,
    },
    enrollmentType: {
      type: String,
      enum: ['student', 'teacher', 'ta', 'observer'],
      default: 'student',
    },
    syllabusBody: {
      type: String,
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastSynced: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for user and canvas course
courseSchema.index({ userId: 1, canvasCourseId: 1 }, { unique: true });
courseSchema.index({ userId: 1, isActive: 1 });

const Course = mongoose.model('Course', courseSchema);

export default Course;

