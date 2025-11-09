import express from 'express';
import {
  generateTodaysRundown,
  getSummariesByDate,
  getCourseSummary,
  markSummaryViewed,
  getSummaryHistory,
  regenerateSummary,
} from '../controllers/summaryController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.post('/generate', generateTodaysRundown);
router.get('/today', getSummariesByDate);
router.get('/history', getSummaryHistory);
router.get('/course/:courseId', getCourseSummary);
router.put('/:summaryId/viewed', markSummaryViewed);
router.post('/:summaryId/regenerate', regenerateSummary);

export default router;

