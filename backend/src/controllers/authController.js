import axios from 'axios';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import CanvasService from '../services/canvasService.js';

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// Canvas OAuth - Start authentication
export const canvasLogin = async (req, res) => {
  try {
    const { canvasBaseUrl } = req.query;
    const baseUrl = canvasBaseUrl || process.env.CANVAS_BASE_URL;

    const authUrl = `${baseUrl}/login/oauth2/auth?client_id=${
      process.env.CANVAS_CLIENT_ID
    }&response_type=code&redirect_uri=${encodeURIComponent(
      process.env.CANVAS_REDIRECT_URI
    )}&scope=&state=${generateRandomState()}`;

    res.json({ authUrl });
  } catch (error) {
    console.error('Canvas login error:', error);
    res.status(500).json({ error: 'Failed to initiate Canvas login' });
  }
};

// Canvas OAuth - Handle callback
export const canvasCallback = async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'Authorization code not provided' });
    }

    // Exchange code for access token
    const tokenResponse = await axios.post(
      `${process.env.CANVAS_BASE_URL}/login/oauth2/token`,
      {
        grant_type: 'authorization_code',
        client_id: process.env.CANVAS_CLIENT_ID,
        client_secret: process.env.CANVAS_CLIENT_SECRET,
        redirect_uri: process.env.CANVAS_REDIRECT_URI,
        code,
      }
    );

    const { access_token, refresh_token, expires_in } = tokenResponse.data;

    // Get user info from Canvas
    const canvasService = new CanvasService(access_token, process.env.CANVAS_BASE_URL);
    const canvasUser = await canvasService.getCurrentUser();

    // Find or create user
    let user = await User.findOne({ canvasId: canvasUser.id.toString() });

    if (user) {
      // Update existing user
      user.canvasAccessToken = access_token;
      user.canvasRefreshToken = refresh_token;
      user.canvasTokenExpiry = new Date(Date.now() + expires_in * 1000);
      user.lastLogin = new Date();
      await user.save();
    } else {
      // Create new user
      user = new User({
        canvasId: canvasUser.id.toString(),
        name: canvasUser.name,
        email: canvasUser.primary_email || canvasUser.email,
        avatar: canvasUser.avatar_url,
        canvasAccessToken: access_token,
        canvasRefreshToken: refresh_token,
        canvasTokenExpiry: new Date(Date.now() + expires_in * 1000),
        canvasBaseUrl: process.env.CANVAS_BASE_URL,
      });
      await user.save();
    }

    // Generate JWT
    const token = generateToken(user._id);

    // Return success with token
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error('Canvas callback error:', error);
    res.status(500).json({ error: 'Failed to complete Canvas authentication' });
  }
};

// Get current user
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-canvasAccessToken -canvasRefreshToken');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
};

// Update user preferences
export const updatePreferences = async (req, res) => {
  try {
    const { notificationTime, enableNotifications, timezone } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (notificationTime !== undefined) {
      user.preferences.notificationTime = notificationTime;
    }
    if (enableNotifications !== undefined) {
      user.preferences.enableNotifications = enableNotifications;
    }
    if (timezone !== undefined) {
      user.preferences.timezone = timezone;
    }

    await user.save();

    res.json({ 
      success: true, 
      preferences: user.preferences 
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
};

// Register FCM token
export const registerFcmToken = async (req, res) => {
  try {
    const { token, device } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'FCM token is required' });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.addFcmToken(token, device || 'unknown');

    res.json({ success: true, message: 'FCM token registered' });
  } catch (error) {
    console.error('Register FCM token error:', error);
    res.status(500).json({ error: 'Failed to register FCM token' });
  }
};

// Disconnect Canvas
export const disconnectCanvas = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Delete user and all associated data
    await User.findByIdAndDelete(req.userId);

    res.json({ success: true, message: 'Canvas disconnected and data deleted' });
  } catch (error) {
    console.error('Disconnect Canvas error:', error);
    res.status(500).json({ error: 'Failed to disconnect Canvas' });
  }
};

// Helper function to generate random state
function generateRandomState() {
  return Math.random().toString(36).substring(7);
}

