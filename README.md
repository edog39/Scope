# Scope

> **See your day in focus.**

Scope connects to Canvas and gives students an AI-powered Daily Rundown of their classes — summarizing what each course will cover today, pulling from syllabi, modules, and slides.

---

## Features

- **Canvas Integration**: Secure OAuth login with read-only access
- **AI Daily Rundown**: Summarizes today's content from course materials
- **Daily Dashboard**: Morning feed showing today's topics for each class
- **Smart Notifications**: Daily push notifications with class summaries
- **Materials Hub**: Quick access to slides, PDFs, and readings

## Architecture

### Backend (`/backend`)
- Node.js/Express API server
- Canvas REST API integration
- OpenAI API for summarization
- MongoDB/Firebase for data storage
- JWT authentication

### Frontend (`/frontend`)
- Flutter (iOS + Android)
- Material Design UI
- Push notifications
- Canvas OAuth flow

## Project Structure

```
scope/
├── backend/                 # Node.js API server
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── utils/          # Helper functions
│   ├── package.json
│   └── README.md
├── frontend/               # Flutter mobile app
│   ├── lib/
│   │   ├── models/
│   │   ├── screens/
│   │   ├── services/
│   │   ├── widgets/
│   │   └── main.dart
│   ├── pubspec.yaml
│   └── README.md
└── README.md
```

## Setup

### Prerequisites
- Node.js 18+
- Flutter 3.0+
- MongoDB or Firebase account
- Canvas API credentials
- OpenAI API key

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Configure your .env file
npm run dev
```

### Frontend Setup

```bash
cd frontend
flutter pub get
flutter run
```

## Environment Variables

### Backend
```
PORT=3000
MONGODB_URI=your_mongodb_connection_string
CANVAS_CLIENT_ID=your_canvas_client_id
CANVAS_CLIENT_SECRET=your_canvas_client_secret
CANVAS_REDIRECT_URI=http://localhost:3000/auth/canvas/callback
OPENAI_API_KEY=your_openai_api_key
JWT_SECRET=your_jwt_secret
FIREBASE_SERVER_KEY=your_firebase_server_key
```

## MVP Timeline (8-10 weeks)

- **Weeks 1-2**: Canvas integration & authentication
- **Weeks 3-4**: Summarization engine
- **Weeks 5-6**: Frontend dashboard UI
- **Weeks 7-8**: Push notifications & QA
- **Week 9-10**: Beta testing

## Success Metrics

- Daily active users (DAU)
- Morning notification open rate
- Retention after 30 days
- % of students viewing rundowns before class
- User satisfaction (NPS score > 70)

## License

MIT License

## Contributing

Contributions are welcome! Please read our contributing guidelines first.

---

**Built for students**

