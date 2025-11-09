import mongoose from 'mongoose';

const summarySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    topic: {
      type: String,
    },
    keyTakeaways: [
      {
        type: String,
      },
    ],
    summary: {
      type: String,
      required: true,
    },
    materials: [
      {
        type: {
          type: String,
          enum: ['file', 'module', 'page', 'assignment'],
        },
        name: String,
        url: String,
        canvasId: String,
      },
    ],
    moduleInfo: {
      moduleName: String,
      moduleId: String,
      position: Number,
    },
    readingRange: {
      start: String,
      end: String,
      source: String,
    },
    generatedBy: {
      type: String,
      enum: ['ai', 'manual', 'syllabus'],
      default: 'ai',
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.8,
    },
    viewed: {
      type: Boolean,
      default: false,
    },
    viewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient querying
summarySchema.index({ userId: 1, date: -1 });
summarySchema.index({ userId: 1, courseId: 1, date: -1 });
summarySchema.index({ date: 1 });

// Mark summary as viewed
summarySchema.methods.markAsViewed = function () {
  this.viewed = true;
  this.viewedAt = new Date();
  return this.save();
};

const Summary = mongoose.model('Summary', summarySchema);

export default Summary;

