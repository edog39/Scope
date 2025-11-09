import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    canvasId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    avatar: {
      type: String,
    },
    canvasAccessToken: {
      type: String,
      required: true,
    },
    canvasRefreshToken: {
      type: String,
    },
    canvasTokenExpiry: {
      type: Date,
    },
    canvasBaseUrl: {
      type: String,
      default: 'https://canvas.instructure.com',
    },
    fcmTokens: [
      {
        token: String,
        device: String,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    preferences: {
      notificationTime: {
        type: String,
        default: '08:00',
      },
      enableNotifications: {
        type: Boolean,
        default: true,
      },
      timezone: {
        type: String,
        default: 'America/Los_Angeles',
      },
    },
    lastLogin: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
userSchema.index({ canvasId: 1 });
userSchema.index({ email: 1 });

// Method to add FCM token
userSchema.methods.addFcmToken = function (token, device) {
  const existingToken = this.fcmTokens.find((t) => t.token === token);
  if (!existingToken) {
    this.fcmTokens.push({ token, device });
  }
  return this.save();
};

// Method to remove FCM token
userSchema.methods.removeFcmToken = function (token) {
  this.fcmTokens = this.fcmTokens.filter((t) => t.token !== token);
  return this.save();
};

// Check if Canvas token is expired
userSchema.methods.isCanvasTokenExpired = function () {
  if (!this.canvasTokenExpiry) return false;
  return new Date() >= this.canvasTokenExpiry;
};

const User = mongoose.model('User', userSchema);

export default User;

