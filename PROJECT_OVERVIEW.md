# Scope - Project Overview

## Executive Summary

**Scope** is an AI-powered mobile application that provides college students with daily rundowns of their Canvas LMS courses. It automatically analyzes course content, syllabi, modules, and materials to generate personalized summaries, helping students walk into every class prepared and informed.

**Tagline**: "See your day in focus"

## Problem Statement

Students waste valuable time navigating through Canvas to understand what's happening in each course. Module structures, syllabi formats, and file naming conventions vary by instructor, making it difficult to quickly grasp the day's content.

## Solution

Scope automatically:
- Connects to Canvas via OAuth
- Analyzes course syllabi, modules, and materials
- Generates AI-powered daily summaries
- Delivers morning push notifications
- Provides one-tap access to course materials

## Technical Architecture

### Backend API (Node.js/Express)

**Location**: `/backend`

**Key Technologies**:
- Express.js for RESTful API
- MongoDB for data persistence
- OpenAI GPT-4 for AI summarization
- Canvas REST API for LMS integration
- Firebase Cloud Messaging for notifications
- JWT for authentication

**Core Services**:
1. **Canvas Service**: Integrates with Canvas API to fetch courses, modules, files, and assignments
2. **AI Service**: Uses OpenAI to generate intelligent course summaries
3. **Notification Service**: Manages daily push notifications via Firebase

**Database Models**:
- **User**: Stores user profile, Canvas credentials, FCM tokens, and preferences
- **Course**: Tracks enrolled courses with sync status
- **Summary**: Stores generated daily summaries with metadata

**API Endpoints**:
- Authentication: Canvas OAuth flow, user management
- Courses: Sync, retrieve, and manage courses
- Summaries: Generate and retrieve daily rundowns

### Mobile App (Flutter)

**Location**: `/frontend`

**Key Technologies**:
- Flutter 3.0+ for cross-platform iOS/Android
- Provider for state management
- HTTP/Dio for API communication
- Firebase for push notifications
- WebView for OAuth flow

**Key Screens**:
1. **Login**: Canvas OAuth authentication
2. **Dashboard**: Daily rundown feed with course summaries
3. **Summary Detail**: Expanded view with key takeaways and materials
4. **Settings**: User preferences and account management

**Key Features**:
- Secure token storage (iOS Keychain/Android Keystore)
- Pull-to-refresh for latest summaries
- Push notification handling
- Material Design UI with modern aesthetics

## Key Features

### MVP (Implemented)

1. **Canvas Integration**
   - OAuth 2.0 authentication
   - Read-only access to courses, modules, and files
   - Automatic course synchronization

2. **AI Daily Rundown**
   - GPT-4 powered summarization
   - Topic identification from modules and syllabi
   - Key takeaways extraction
   - Reading range detection

3. **Daily Dashboard**
   - Morning feed showing all classes
   - Course-specific summaries
   - Material links
   - Confidence indicators

4. **Smart Notifications**
   - Scheduled daily push notifications
   - Customizable notification time
   - Background notification handling

5. **Materials Hub**
   - Quick links to Canvas materials
   - File previews
   - Assignment tracking

### Future Enhancements

1. **Additional LMS Support**
   - Blackboard integration
   - Google Classroom integration
   - D2L/Brightspace integration

2. **Advanced Features**
   - Voice assistant ("What's my Scope today?")
   - AI quiz generator based on content
   - Calendar integration (Google/Apple)
   - Group study mode
   - Widget support (iOS/Android)

3. **Premium Tier**
   - Advanced summaries with deeper analysis
   - Tomorrow preview mode
   - File downloads
   - Priority support

## System Flow

### 1. User Onboarding
```
User opens app → Login screen → Canvas OAuth → Token exchange → Dashboard
```

### 2. Course Synchronization
```
Dashboard → Sync courses → Fetch from Canvas → Store in DB → Display courses
```

### 3. Daily Rundown Generation
```
Generate request → For each course:
  - Fetch today's module/content
  - Analyze syllabus for date matching
  - Get recent files and assignments
  - Pass to AI for summarization
  - Store summary in DB
  - Return to user
```

### 4. Push Notifications
```
Daily cron (8:00 AM) → For each user:
  - Check notification preferences
  - Get today's summaries
  - Generate notification message
  - Send via FCM to all devices
```

## Security & Privacy

### Authentication
- Canvas OAuth 2.0 (no password storage)
- JWT tokens for API authentication
- Secure token storage on mobile devices

### Data Access
- Read-only Canvas access
- No access to grades or submissions
- User can disconnect and delete data anytime

### Encryption
- HTTPS/TLS for all communications
- Encrypted tokens at rest
- Environment variables for secrets

### Compliance
- FERPA compliant (educational records)
- GDPR ready (data deletion on request)
- Transparent data usage

## Deployment Architecture

### Production Setup

```
┌─────────────┐
│   Users     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  CDN/Nginx  │ (HTTPS/SSL)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Backend   │ (Node.js/Express)
│   API       │ (Load Balanced)
└──────┬──────┘
       │
       ├──────────┬────────────┐
       ▼          ▼            ▼
┌──────────┐ ┌────────┐ ┌──────────┐
│ MongoDB  │ │ OpenAI │ │ Firebase │
│ Database │ │  API   │ │   FCM    │
└──────────┘ └────────┘ └──────────┘
       │
       ▼
┌─────────────┐
│   Canvas    │
│   LMS API   │
└─────────────┘
```

### Hosting Options

1. **Backend**:
   - Docker Container (recommended)
   - Heroku
   - AWS Elastic Beanstalk
   - DigitalOcean App Platform
   - Google Cloud Run

2. **Database**:
   - MongoDB Atlas (managed)
   - Self-hosted MongoDB
   - AWS DocumentDB

3. **Mobile Apps**:
   - iOS App Store
   - Google Play Store

## Development Workflow

### Local Development

1. Backend: `cd backend && npm run dev`
2. Frontend: `cd frontend && flutter run`
3. MongoDB: Local instance or Atlas

### Testing

- Backend: Jest unit tests
- Frontend: Flutter widget tests
- Integration: API endpoint testing
- Manual: Device testing (iOS/Android)

### CI/CD Pipeline (Recommended)

```
Git Push → GitHub Actions →
  - Run tests
  - Build Docker image
  - Deploy to staging
  - Run integration tests
  - Deploy to production (manual approval)
```

## Monitoring & Analytics

### Backend Monitoring
- Error tracking: Sentry
- Performance: New Relic
- Uptime: Pingdom
- Logs: LogRocket

### Mobile Analytics
- User analytics: Firebase Analytics
- Crash reporting: Firebase Crashlytics
- User feedback: In-app feedback form

### Key Metrics
- Daily active users (DAU)
- Notification open rate
- Summary generation success rate
- API response times
- Error rates
- User retention (30-day)

## Success Metrics (KPIs)

1. **User Engagement**
   - DAU/MAU ratio > 40%
   - Average session time > 3 minutes
   - Daily notification open rate > 50%

2. **Product Quality**
   - Crash-free rate > 99%
   - API response time < 500ms (p95)
   - Summary generation success > 95%

3. **User Satisfaction**
   - App Store rating > 4.5 stars
   - NPS score > 70
   - 30-day retention > 60%

## Cost Estimation (Monthly)

### MVP Scale (1,000 active users)

- **Hosting**: $50-100 (DigitalOcean/Heroku)
- **MongoDB Atlas**: $0-25 (free tier → M10)
- **OpenAI API**: $200-500 (GPT-4 usage)
- **Firebase**: $0-25 (free tier)
- **Domain/SSL**: $10
- **Total**: ~$260-660/month

### Growth Scale (10,000 active users)

- **Hosting**: $200-400
- **MongoDB Atlas**: $100-200
- **OpenAI API**: $2,000-4,000
- **Firebase**: $50-100
- **CDN**: $50
- **Monitoring**: $50
- **Total**: ~$2,450-4,800/month

## Team & Roles

### Recommended Team Structure

- **Backend Engineer**: API development, Canvas integration
- **Mobile Engineer**: Flutter development, UI/UX
- **AI/ML Engineer**: Prompt engineering, summarization optimization
- **Designer**: UI/UX design, branding
- **Product Manager**: Feature prioritization, user research
- **QA Engineer**: Testing, quality assurance

### For MVP (Minimum)

- 1 Full-stack developer (Backend + Flutter)
- 1 Designer (part-time)

## Timeline

### MVP (8-10 weeks) - COMPLETED

- ✅ Week 1-2: Canvas integration & authentication
- ✅ Week 3-4: AI summarization engine
- ✅ Week 5-6: Flutter UI development
- ✅ Week 7-8: Push notifications & QA
- ✅ Week 9-10: Beta testing

### Post-MVP (12 weeks)

- Week 11-12: Beta testing & bug fixes
- Week 13-14: App Store submission & approval
- Week 15-16: Launch & marketing
- Week 17-20: User feedback & iterations
- Week 21-22: Additional LMS integrations

## Business Model

### Freemium

**Free Tier**:
- Basic daily rundowns
- Up to 5 courses
- Standard notifications

**Pro Tier** ($4.99/month or $39.99/year):
- Advanced AI summaries
- Unlimited courses
- Tomorrow preview mode
- Priority support
- Custom notification times
- Study recommendations

### B2B/Campus Licensing

- Institutional licenses
- Campus-wide deployment
- Custom branding
- Analytics dashboard for administrators
- Priority support

## Competitive Advantage

1. **AI-First Approach**: GPT-4 powered intelligent summarization
2. **LMS Native**: Deep Canvas integration (vs generic calendar apps)
3. **Student-Focused**: Designed specifically for academic workflows
4. **Mobile-First**: Native iOS/Android apps
5. **Privacy-Conscious**: Read-only access, user data control

## Risk Assessment

### Technical Risks

- **Canvas API changes**: Mitigate with versioning and monitoring
- **OpenAI API costs**: Implement caching and optimize prompts
- **Scaling issues**: Use horizontal scaling and caching

### Business Risks

- **User adoption**: Focus on university partnerships
- **Competition**: Differentiate with superior AI and UX
- **Monetization**: Validate premium features with users

### Regulatory Risks

- **FERPA compliance**: Ensure proper data handling
- **Privacy concerns**: Clear privacy policy and data controls
- **University policies**: Work with institutions for approval

## Next Steps

1. **Beta Testing**: Recruit 50-100 student beta testers
2. **User Feedback**: Iterate based on real usage data
3. **App Store Submission**: Prepare for iOS and Android
4. **Marketing**: Social media, university partnerships
5. **Funding**: Consider angel/seed funding for growth

## Resources

- [Setup Guide](QUICKSTART.md)
- [API Documentation](backend/README.md)
- [Mobile App Guide](frontend/README.md)
- [Deployment Guide](DEPLOYMENT.md)
- [Contributing Guidelines](CONTRIBUTING.md)

## Contact

For questions, feedback, or collaboration:
- GitHub Issues
- Email: support@scopeapp.com (placeholder)
- Website: www.scopeapp.com (placeholder)

---

**Built for students, by developers who care about education.**

