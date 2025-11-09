# Scope Quick Start Guide

Get Scope up and running in 15 minutes.

## Prerequisites

- Node.js 18+
- Flutter 3.0+
- MongoDB (local or Atlas)
- Canvas LMS developer credentials
- OpenAI API key
- Firebase project

## Step 1: Clone and Setup Backend

```bash
# Clone repository
git clone <your-repo-url>
cd Scope/backend

# Install dependencies
npm install

# Create environment file
cp env.example .env
```

## Step 2: Configure Environment Variables

Edit `backend/.env`:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/scope
CANVAS_CLIENT_ID=your_canvas_client_id
CANVAS_CLIENT_SECRET=your_canvas_client_secret
CANVAS_REDIRECT_URI=http://localhost:3000/api/auth/canvas/callback
CANVAS_BASE_URL=https://canvas.instructure.com
OPENAI_API_KEY=your_openai_api_key
JWT_SECRET=your_random_secret_key
```

## Step 3: Start Backend

```bash
cd backend
npm run dev
```

Backend will run on `http://localhost:3000`

## Step 4: Setup Flutter App

```bash
cd frontend

# Get dependencies
flutter pub get

# Update API endpoint (for Android emulator)
# Edit lib/services/api_service.dart
# Change baseUrl to 'http://10.0.2.2:3000/api' for Android
# Or 'http://localhost:3000/api' for iOS
```

## Step 5: Configure Firebase

1. Download `GoogleService-Info.plist` for iOS
2. Place in `frontend/ios/Runner/`
3. Download `google-services.json` for Android
4. Place in `frontend/android/app/`

## Step 6: Run Mobile App

```bash
# Check available devices
flutter devices

# Run on device/emulator
flutter run
```

## Step 7: Test the Flow

1. Open app
2. Tap "Connect with Canvas"
3. Login with Canvas credentials
4. Allow permissions
5. App redirects to dashboard
6. Tap "Sync courses" from settings
7. Generate today's rundown

## Canvas Developer Key Setup

1. Go to Canvas Admin → Developer Keys
2. Click "+ Developer Key" → "+ API Key"
3. Fill in:
   - **Key Name**: Scope
   - **Redirect URI**: `http://localhost:3000/api/auth/canvas/callback`
   - **Redirect URIs**: Same as above
4. Save and copy Client ID and Secret
5. Turn key "ON"

## OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Create new secret key
3. Copy and add to `.env`

## Firebase Setup

1. Go to Firebase Console
2. Create new project
3. Add iOS and Android apps
4. Download configuration files
5. Enable Cloud Messaging
6. Copy server key to `.env`

## MongoDB Setup

### Local MongoDB

```bash
# macOS (via Homebrew)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Linux (Ubuntu)
sudo apt-get install mongodb
sudo systemctl start mongodb
```

### MongoDB Atlas (Cloud)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Add to `.env` as `MONGODB_URI`

## Troubleshooting

### Backend won't start

- Check MongoDB is running
- Verify all environment variables are set
- Check port 3000 is not in use

### Flutter build fails

```bash
flutter clean
flutter pub get
cd ios && pod install # for iOS
```

### Can't connect to API

- iOS simulator: use `http://localhost:3000/api`
- Android emulator: use `http://10.0.2.2:3000/api`
- Real device: use your computer's IP address

### Canvas OAuth fails

- Verify redirect URI matches exactly
- Check Canvas Developer Key is enabled
- Ensure client ID and secret are correct

## Next Steps

- Read full documentation in README.md
- Review API endpoints in backend/README.md
- Check deployment guide in DEPLOYMENT.md
- Customize UI in Flutter app
- Add more features!

## Quick Commands Reference

```bash
# Backend
cd backend
npm run dev          # Start development server
npm start           # Start production server
npm test            # Run tests

# Frontend
cd frontend
flutter run         # Run app
flutter build ios   # Build iOS app
flutter build apk   # Build Android APK
flutter test        # Run tests

# Docker (entire stack)
docker-compose up -d              # Start all services
docker-compose down               # Stop all services
docker-compose logs -f backend    # View backend logs
docker-compose restart backend    # Restart backend
```

## Support

Need help? Check:
- Main README.md for detailed documentation
- DEPLOYMENT.md for production setup
- GitHub Issues for known problems
- Canvas API documentation
- OpenAI API documentation

Happy coding!

