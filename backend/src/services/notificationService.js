import cron from 'node-cron';
import User from '../models/User.js';
import Summary from '../models/Summary.js';
import Course from '../models/Course.js';
import { sendPushNotification, sendMulticastNotification } from '../config/firebase.js';
import aiService from './aiService.js';

class NotificationService {
  constructor() {
    this.scheduledJobs = new Map();
  }

  // Initialize daily notification job
  initializeDailyNotifications() {
    // Run every day at 8:00 AM (adjust based on user timezone)
    cron.schedule('0 8 * * *', async () => {
      console.log('Running daily notification job...');
      await this.sendDailyRundownNotifications();
    });

    console.log('Daily notification job scheduled');
  }

  // Send daily rundown notifications to all users
  async sendDailyRundownNotifications() {
    try {
      const users = await User.find({
        'preferences.enableNotifications': true,
        fcmTokens: { $exists: true, $not: { $size: 0 } },
      });

      console.log(`Sending notifications to ${users.length} users`);

      for (const user of users) {
        await this.sendUserDailyRundown(user);
      }
    } catch (error) {
      console.error('Error sending daily notifications:', error);
    }
  }

  // Send daily rundown to a specific user
  async sendUserDailyRundown(user) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Get today's summaries
      const summaries = await Summary.find({
        userId: user._id,
        date: {
          $gte: today,
          $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      }).populate('courseId');

      if (summaries.length === 0) {
        return; // No summaries for today
      }

      // Prepare notification data
      const summaryData = summaries.map((s) => ({
        courseName: s.courseId.name,
        topic: s.topic,
      }));

      const notification = aiService.generateNotificationMessage(summaryData);

      // Get all FCM tokens for the user
      const tokens = user.fcmTokens.map((t) => t.token);

      if (tokens.length === 0) {
        return;
      }

      // Send notification
      await sendMulticastNotification(tokens, {
        title: notification.title,
        body: notification.body,
        data: {
          type: 'daily_rundown',
          summaryCount: summaries.length.toString(),
        },
      });

      console.log(`Sent daily rundown to user ${user.email}`);
    } catch (error) {
      console.error(`Error sending notification to user ${user._id}:`, error);
    }
  }

  // Send immediate notification
  async sendImmediateNotification(userId, notification) {
    try {
      const user = await User.findById(userId);
      
      if (!user || !user.preferences.enableNotifications) {
        return;
      }

      const tokens = user.fcmTokens.map((t) => t.token);

      if (tokens.length === 0) {
        return;
      }

      await sendMulticastNotification(tokens, notification);
      
      console.log(`Sent immediate notification to user ${user.email}`);
    } catch (error) {
      console.error('Error sending immediate notification:', error);
      throw error;
    }
  }

  // Send notification when new course materials are uploaded
  async sendNewMaterialNotification(userId, courseName, materialName) {
    await this.sendImmediateNotification(userId, {
      title: `New in ${courseName}`,
      body: `${materialName} has been uploaded`,
      data: {
        type: 'new_material',
        courseName,
      },
    });
  }

  // Send pre-class reminder
  async sendPreClassReminder(userId, courseName, timeUntilClass) {
    await this.sendImmediateNotification(userId, {
      title: `Class starting soon`,
      body: `${courseName} starts in ${timeUntilClass} minutes`,
      data: {
        type: 'class_reminder',
        courseName,
      },
    });
  }

  // Test notification
  async sendTestNotification(userId) {
    await this.sendImmediateNotification(userId, {
      title: 'Test Notification',
      body: 'Your Scope notifications are working!',
      data: {
        type: 'test',
      },
    });
  }
}

export default new NotificationService();

