# Scope Mobile App

Flutter mobile application for Scope - AI-powered daily rundown for Canvas courses.

## Features

- Canvas OAuth authentication
- Daily course rundowns powered by AI
- Push notifications for morning alerts
- Course material access
- Clean, modern UI with Material Design

## Tech Stack

- **Framework**: Flutter 3.0+
- **State Management**: Provider
- **Networking**: HTTP / Dio
- **Authentication**: Canvas OAuth + JWT
- **Push Notifications**: Firebase Cloud Messaging
- **Storage**: Shared Preferences + Secure Storage

## Prerequisites

- Flutter SDK 3.0 or higher
- Dart SDK 3.0 or higher
- iOS development: Xcode 14+, CocoaPods
- Android development: Android Studio, SDK 21+
- Firebase project with Cloud Messaging enabled

## Installation

### 1. Install Flutter

Follow the official Flutter installation guide:
https://docs.flutter.dev/get-started/install

### 2. Install Dependencies

```bash
cd frontend
flutter pub get
```

### 3. Firebase Setup

#### iOS

1. Download `GoogleService-Info.plist` from Firebase Console
2. Place it in `ios/Runner/`
3. Add to Xcode project

#### Android

1. Download `google-services.json` from Firebase Console
2. Place it in `android/app/`

### 4. Configure API Endpoint

Update the API base URL in `lib/services/api_service.dart`:

```dart
static const String baseUrl = 'https://your-api-url.com/api';
```

For local development:
```dart
static const String baseUrl = 'http://localhost:3000/api';
// or for iOS simulator: 'http://localhost:3000/api'
// or for Android emulator: 'http://10.0.2.2:3000/api'
```

## Running the App

### Development Mode

```bash
# Check connected devices
flutter devices

# Run on specific device
flutter run -d <device-id>

# Run on iOS simulator
flutter run -d ios

# Run on Android emulator
flutter run -d android
```

### Build for Production

#### iOS

```bash
flutter build ios --release
```

Then open `ios/Runner.xcworkspace` in Xcode and archive.

#### Android

```bash
flutter build apk --release
# or for App Bundle
flutter build appbundle --release
```

## Project Structure

```
frontend/
├── lib/
│   ├── models/
│   │   ├── user.dart           # User model
│   │   ├── course.dart         # Course model
│   │   └── summary.dart        # Summary model
│   ├── screens/
│   │   ├── login_screen.dart   # Login with Canvas
│   │   ├── dashboard_screen.dart # Main dashboard
│   │   ├── summary_detail_screen.dart # Summary details
│   │   └── settings_screen.dart # User settings
│   ├── services/
│   │   ├── api_service.dart    # Backend API client
│   │   ├── auth_service.dart   # Authentication
│   │   └── notification_service.dart # Push notifications
│   ├── widgets/
│   │   └── summary_card.dart   # Reusable summary card
│   └── main.dart               # App entry point
├── android/                    # Android configuration
├── ios/                        # iOS configuration
├── pubspec.yaml               # Dependencies
└── README.md
```

## Key Features Implementation

### Authentication

The app uses Canvas OAuth for authentication:
1. User taps "Connect with Canvas"
2. WebView opens Canvas login page
3. After authentication, Canvas redirects with auth code
4. Backend exchanges code for access token
5. JWT token stored securely for API requests

### Daily Rundown

1. App fetches summaries from backend API
2. If none exist, triggers generation via AI
3. Summaries displayed in card format
4. Tap to view detailed information

### Push Notifications

1. FCM token registered on app launch
2. Backend sends daily notifications at scheduled time
3. Foreground: Shows local notification
4. Background/Terminated: Handled by FCM
5. Tap notification to open app

## API Integration

All API calls are handled through `ApiService`:

```dart
final apiService = ApiService();

// Get today's summaries
final summaries = await apiService.getTodaysSummaries();

// Generate new rundown
final generated = await apiService.generateTodaysRundown();

// Sync courses
await apiService.syncCourses();
```

## State Management

The app uses Provider for state management. Future enhancements can integrate Provider for global state.

## Configuration

### iOS

Edit `ios/Runner/Info.plist` for:
- App name
- Bundle identifier
- Permissions (notifications, etc.)

### Android

Edit `android/app/build.gradle` for:
- Application ID
- Version code/name
- Minimum SDK version

Edit `android/app/src/main/AndroidManifest.xml` for:
- App name
- Permissions

## Permissions

### iOS

- Notifications (for daily alerts)
- Internet access (for API calls)

### Android

- `android.permission.INTERNET`
- `android.permission.RECEIVE_BOOT_COMPLETED`
- Post notifications (Android 13+)

## Testing

Run tests:

```bash
flutter test
```

Run integration tests:

```bash
flutter drive --target=test_driver/app.dart
```

## Troubleshooting

### Common Issues

**iOS build fails**
- Run `cd ios && pod install`
- Clean build: `flutter clean && flutter pub get`

**Android build fails**
- Check Android SDK installation
- Verify `google-services.json` is in `android/app/`

**API connection fails**
- Check API base URL
- For emulators, use correct localhost address
- Ensure backend is running

**Notifications not working**
- Verify Firebase configuration
- Check notification permissions
- Test FCM token registration

## Deployment

### iOS App Store

1. Set up App Store Connect
2. Configure signing in Xcode
3. Archive and upload via Xcode
4. Submit for review

### Google Play Store

1. Create app in Play Console
2. Generate signing key
3. Build app bundle: `flutter build appbundle --release`
4. Upload and submit for review

## Security

- Tokens stored in secure storage (Keychain on iOS, Keystore on Android)
- HTTPS only for API communication
- Canvas OAuth for authentication
- No sensitive data in local storage

## Performance

- Lazy loading for lists
- Image caching with `cached_network_image`
- Efficient state management
- Minimal API calls

## Future Enhancements

- Offline mode with local caching
- Widget for iOS/Android home screen
- Dark mode support
- Multiple language support
- Calendar integration
- Voice assistant integration

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.

