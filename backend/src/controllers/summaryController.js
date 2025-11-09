import Summary from '../models/Summary.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import CanvasService from '../services/canvasService.js';
import aiService from '../services/aiService.js';

// Generate today's rundown for all courses
export const generateTodaysRundown = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const courses = await Course.find({
      userId: req.userId,
      isActive: true,
    });

    const user = await User.findById(req.userId);
    const canvasService = new CanvasService(user.canvasAccessToken, user.canvasBaseUrl);

    const summaries = [];

    for (const course of courses) {
      // Check if summary already exists for today
      let summary = await Summary.findOne({
        userId: req.userId,
        courseId: course._id,
        date: {
          $gte: today,
          $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      });

      if (!summary) {
        // Generate new summary
        const todaysContent = await canvasService.findTodaysContent(course.canvasCourseId);
        
        if (todaysContent) {
          const aiSummary = await aiService.generateDailySummary({
            courseName: course.name,
            ...todaysContent,
          });

          // Create summary
          summary = new Summary({
            userId: req.userId,
            courseId: course._id,
            date: today,
            topic: aiSummary.topic,
            keyTakeaways: aiSummary.keyTakeaways,
            summary: aiSummary.summary,
            confidence: aiSummary.confidence,
            materials: [],
            generatedBy: 'ai',
          });

          // Add materials
          if (todaysContent.items) {
            summary.materials = todaysContent.items.map((item) => ({
              type: 'module',
              name: item.title,
              url: item.html_url,
              canvasId: item.id?.toString(),
            }));
          }

          // Add module info
          if (todaysContent.module) {
            summary.moduleInfo = {
              moduleName: todaysContent.module.name,
              moduleId: todaysContent.module.id?.toString(),
            };
          }

          // Add reading range
          if (aiSummary.readingRange) {
            summary.readingRange = {
              source: aiSummary.readingRange,
            };
          }

          await summary.save();
        }
      }

      if (summary) {
        summaries.push(summary);
      }
    }

    // Populate course data
    const populatedSummaries = await Summary.find({
      _id: { $in: summaries.map((s) => s._id) },
    }).populate('courseId');

    res.json({
      success: true,
      summaries: populatedSummaries,
      date: today,
    });
  } catch (error) {
    console.error('Generate today\'s rundown error:', error);
    res.status(500).json({ error: 'Failed to generate today\'s rundown' });
  }
};

// Get summaries for a specific date
export const getSummariesByDate = async (req, res) => {
  try {
    const { date } = req.query;

    let targetDate = new Date();
    if (date) {
      targetDate = new Date(date);
    }
    targetDate.setHours(0, 0, 0, 0);

    const summaries = await Summary.find({
      userId: req.userId,
      date: {
        $gte: targetDate,
        $lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000),
      },
    }).populate('courseId').sort({ createdAt: 1 });

    res.json({ summaries, date: targetDate });
  } catch (error) {
    console.error('Get summaries by date error:', error);
    res.status(500).json({ error: 'Failed to get summaries' });
  }
};

// Get summary for specific course
export const getCourseSummary = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { date } = req.query;

    let targetDate = new Date();
    if (date) {
      targetDate = new Date(date);
    }
    targetDate.setHours(0, 0, 0, 0);

    const summary = await Summary.findOne({
      userId: req.userId,
      courseId,
      date: {
        $gte: targetDate,
        $lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000),
      },
    }).populate('courseId');

    if (!summary) {
      return res.status(404).json({ error: 'Summary not found' });
    }

    res.json({ summary });
  } catch (error) {
    console.error('Get course summary error:', error);
    res.status(500).json({ error: 'Failed to get course summary' });
  }
};

// Mark summary as viewed
export const markSummaryViewed = async (req, res) => {
  try {
    const { summaryId } = req.params;

    const summary = await Summary.findOne({
      _id: summaryId,
      userId: req.userId,
    });

    if (!summary) {
      return res.status(404).json({ error: 'Summary not found' });
    }

    await summary.markAsViewed();

    res.json({ success: true, summary });
  } catch (error) {
    console.error('Mark summary viewed error:', error);
    res.status(500).json({ error: 'Failed to mark summary as viewed' });
  }
};

// Get summary history
export const getSummaryHistory = async (req, res) => {
  try {
    const { limit = 30, skip = 0 } = req.query;

    const summaries = await Summary.find({
      userId: req.userId,
    })
      .populate('courseId')
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Summary.countDocuments({ userId: req.userId });

    res.json({
      summaries,
      total,
      limit: parseInt(limit),
      skip: parseInt(skip),
    });
  } catch (error) {
    console.error('Get summary history error:', error);
    res.status(500).json({ error: 'Failed to get summary history' });
  }
};

// Regenerate summary
export const regenerateSummary = async (req, res) => {
  try {
    const { summaryId } = req.params;

    const summary = await Summary.findOne({
      _id: summaryId,
      userId: req.userId,
    }).populate('courseId');

    if (!summary) {
      return res.status(404).json({ error: 'Summary not found' });
    }

    const user = await User.findById(req.userId);
    const canvasService = new CanvasService(user.canvasAccessToken, user.canvasBaseUrl);

    const todaysContent = await canvasService.findTodaysContent(
      summary.courseId.canvasCourseId
    );

    if (todaysContent) {
      const aiSummary = await aiService.generateDailySummary({
        courseName: summary.courseId.name,
        ...todaysContent,
      });

      summary.topic = aiSummary.topic;
      summary.keyTakeaways = aiSummary.keyTakeaways;
      summary.summary = aiSummary.summary;
      summary.confidence = aiSummary.confidence;

      await summary.save();
    }

    res.json({ success: true, summary });
  } catch (error) {
    console.error('Regenerate summary error:', error);
    res.status(500).json({ error: 'Failed to regenerate summary' });
  }
};

