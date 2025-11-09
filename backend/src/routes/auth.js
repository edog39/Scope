import express from 'express';
import {
  canvasLogin,
  canvasCallback,
  getCurrentUser,
  updatePreferences,
  registerFcmToken,
  disconnectCanvas,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Canvas OAuth routes
router.get('/canvas/login', canvasLogin);
router.get('/canvas/callback', canvasCallback);
router.post('/canvas/callback', canvasCallback); // Support POST for mobile

// Protected routes
router.get('/me', authenticate, getCurrentUser);
router.put('/preferences', authenticate, updatePreferences);
router.post('/fcm-token', authenticate, registerFcmToken);
router.delete('/disconnect', authenticate, disconnectCanvas);

export default router;

