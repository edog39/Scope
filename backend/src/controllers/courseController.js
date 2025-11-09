import Course from '../models/Course.js';
import User from '../models/User.js';
import CanvasService from '../services/canvasService.js';

// Sync courses from Canvas
export const syncCourses = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const canvasService = new CanvasService(user.canvasAccessToken, user.canvasBaseUrl);
    const canvasCourses = await canvasService.getCourses();

    const syncedCourses = [];

    for (const canvasCourse of canvasCourses) {
      let course = await Course.findOne({
        userId: user._id,
        canvasCourseId: canvasCourse.id.toString(),
      });

      if (course) {
        // Update existing course
        course.name = canvasCourse.name;
        course.courseCode = canvasCourse.course_code;
        course.syllabusBody = canvasCourse.syllabus_body;
        course.startDate = canvasCourse.start_at;
        course.endDate = canvasCourse.end_at;
        course.lastSynced = new Date();
        await course.save();
      } else {
        // Create new course
        course = new Course({
          userId: user._id,
          canvasCourseId: canvasCourse.id.toString(),
          name: canvasCourse.name,
          courseCode: canvasCourse.course_code,
          syllabusBody: canvasCourse.syllabus_body,
          startDate: canvasCourse.start_at,
          endDate: canvasCourse.end_at,
          enrollmentType: 'student',
          isActive: true,
        });
        await course.save();
      }

      syncedCourses.push(course);
    }

    res.json({
      success: true,
      courses: syncedCourses,
      count: syncedCourses.length,
    });
  } catch (error) {
    console.error('Sync courses error:', error);
    res.status(500).json({ error: 'Failed to sync courses' });
  }
};

// Get all user courses
export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({
      userId: req.userId,
      isActive: true,
    }).sort({ name: 1 });

    res.json({ courses });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Failed to get courses' });
  }
};

// Get specific course
export const getCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findOne({
      _id: courseId,
      userId: req.userId,
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ course });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Failed to get course' });
  }
};

// Get course materials from Canvas
export const getCourseMaterials = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findOne({
      _id: courseId,
      userId: req.userId,
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const user = await User.findById(req.userId);
    const canvasService = new CanvasService(user.canvasAccessToken, user.canvasBaseUrl);

    // Fetch materials in parallel
    const [modules, files, assignments, pages] = await Promise.all([
      canvasService.getModules(course.canvasCourseId),
      canvasService.getFiles(course.canvasCourseId),
      canvasService.getAssignments(course.canvasCourseId),
      canvasService.getPages(course.canvasCourseId),
    ]);

    res.json({
      modules,
      files,
      assignments,
      pages,
    });
  } catch (error) {
    console.error('Get course materials error:', error);
    res.status(500).json({ error: 'Failed to get course materials' });
  }
};

// Get today's content for a course
export const getTodaysContent = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findOne({
      _id: courseId,
      userId: req.userId,
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const user = await User.findById(req.userId);
    const canvasService = new CanvasService(user.canvasAccessToken, user.canvasBaseUrl);

    const todaysContent = await canvasService.findTodaysContent(course.canvasCourseId);

    res.json(todaysContent);
  } catch (error) {
    console.error('Get today\'s content error:', error);
    res.status(500).json({ error: 'Failed to get today\'s content' });
  }
};

// Deactivate course
export const deactivateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findOne({
      _id: courseId,
      userId: req.userId,
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    course.isActive = false;
    await course.save();

    res.json({ success: true, message: 'Course deactivated' });
  } catch (error) {
    console.error('Deactivate course error:', error);
    res.status(500).json({ error: 'Failed to deactivate course' });
  }
};

