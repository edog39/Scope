# Scope Backend API

Node.js/Express API server for Scope - AI-powered daily rundown for Canvas courses.

## Features

- Canvas OAuth authentication
- Course synchronization
- AI-powered content summarization
- Push notifications via Firebase
- RESTful API architecture
- MongoDB data persistence

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT + Canvas OAuth
- **AI**: OpenAI GPT-4
- **Notifications**: Firebase Cloud Messaging

## Installation

### Prerequisites

- Node.js 18 or higher
- MongoDB instance (local or cloud)
- Canvas LMS Developer Key
- OpenAI API Key
- Firebase project with Cloud Messaging enabled

### Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

```bash
cp env.example .env
```

Edit `.env` with your credentials:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/scope
CANVAS_CLIENT_ID=your_canvas_client_id
CANVAS_CLIENT_SECRET=your_canvas_client_secret
CANVAS_REDIRECT_URI=http://localhost:3000/api/auth/canvas/callback
OPENAI_API_KEY=your_openai_api_key
JWT_SECRET=your_jwt_secret
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
```

3. Start the development server:

```bash
npm run dev
```

## API Endpoints

### Authentication

**POST** `/api/auth/canvas/login`
- Initiates Canvas OAuth flow

**GET/POST** `/api/auth/canvas/callback`
- Handles Canvas OAuth callback

**GET** `/api/auth/me`
- Get current user (requires auth)

**PUT** `/api/auth/preferences`
- Update user preferences (requires auth)

**POST** `/api/auth/fcm-token`
- Register FCM token for notifications (requires auth)

**DELETE** `/api/auth/disconnect`
- Disconnect Canvas and delete data (requires auth)

### Courses

**POST** `/api/courses/sync`
- Sync courses from Canvas (requires auth)

**GET** `/api/courses`
- Get all user courses (requires auth)

**GET** `/api/courses/:courseId`
- Get specific course (requires auth)

**GET** `/api/courses/:courseId/materials`
- Get course materials (requires auth)

**GET** `/api/courses/:courseId/today`
- Get today's content for course (requires auth)

**DELETE** `/api/courses/:courseId`
- Deactivate course (requires auth)

### Summaries

**POST** `/api/summaries/generate`
- Generate today's rundown for all courses (requires auth)

**GET** `/api/summaries/today`
- Get today's summaries (requires auth)

**GET** `/api/summaries/history`
- Get summary history (requires auth)

**GET** `/api/summaries/course/:courseId`
- Get summary for specific course (requires auth)

**PUT** `/api/summaries/:summaryId/viewed`
- Mark summary as viewed (requires auth)

**POST** `/api/summaries/:summaryId/regenerate`
- Regenerate specific summary (requires auth)

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js        # MongoDB connection
│   │   └── firebase.js        # Firebase initialization
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   ├── courseController.js # Course management
│   │   └── summaryController.js # Summary generation
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   ├── models/
│   │   ├── User.js            # User model
│   │   ├── Course.js          # Course model
│   │   └── Summary.js         # Summary model
│   ├── routes/
│   │   ├── auth.js            # Auth routes
│   │   ├── courses.js         # Course routes
│   │   └── summaries.js       # Summary routes
│   ├── services/
│   │   ├── canvasService.js   # Canvas API integration
│   │   ├── aiService.js       # OpenAI integration
│   │   └── notificationService.js # Push notifications
│   └── index.js               # Main application file
├── package.json
└── README.md
```

## Development

### Running in Development Mode

```bash
npm run dev
```

This uses nodemon to auto-reload on file changes.

### Running in Production Mode

```bash
npm start
```

## Canvas LMS Setup

1. Go to your Canvas instance Admin settings
2. Navigate to Developer Keys
3. Create a new API key with:
   - **Redirect URI**: `http://localhost:3000/api/auth/canvas/callback`
   - **Scopes**: Read-only access to courses, modules, files

## OpenAI Setup

1. Create an OpenAI account
2. Generate an API key from the dashboard
3. Add to `.env` file

## Firebase Setup

1. Create a Firebase project
2. Enable Cloud Messaging
3. Generate a service account key
4. Add credentials to `.env` file

## Security Features

- JWT-based authentication
- Helmet.js security headers
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Environment variable validation

## Scheduled Tasks

- **Daily Notifications**: Runs at 8:00 AM daily to send rundown notifications
- Customize schedule in `src/services/notificationService.js`

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error message"
}
```

HTTP status codes:
- `200`: Success
- `400`: Bad request
- `401`: Unauthorized
- `404`: Not found
- `500`: Server error

## Testing

Run tests (when implemented):

```bash
npm test
```

## Deployment

### Environment Variables

Ensure all production environment variables are set.

### Database

Use a production MongoDB instance (e.g., MongoDB Atlas).

### Hosting Options

- AWS Elastic Beanstalk
- Heroku
- DigitalOcean App Platform
- Google Cloud Run

## License

MIT

