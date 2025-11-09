import express from 'express';
import {
  syncCourses,
  getCourses,
  getCourse,
  getCourseMaterials,
  getTodaysContent,
  deactivateCourse,
} from '../controllers/courseController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.post('/sync', syncCourses);
router.get('/', getCourses);
router.get('/:courseId', getCourse);
router.get('/:courseId/materials', getCourseMaterials);
router.get('/:courseId/today', getTodaysContent);
router.delete('/:courseId', deactivateCourse);

export default router;

