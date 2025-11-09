# Scope Deployment Guide

This guide covers deployment options for the Scope application (backend API and mobile apps).

## Table of Contents

1. [Backend Deployment](#backend-deployment)
2. [Mobile App Deployment](#mobile-app-deployment)
3. [Production Checklist](#production-checklist)

## Backend Deployment

### Option 1: Docker Deployment (Recommended)

#### Prerequisites

- Docker and Docker Compose installed
- Domain name (optional but recommended)
- SSL certificate (via Let's Encrypt)

#### Steps

1. Clone the repository:

```bash
git clone <repository-url>
cd Scope
```

2. Create production `.env` file:

```bash
cp backend/env.example .env
```

3. Configure environment variables in `.env`:

```env
MONGO_PASSWORD=secure_password_here
CANVAS_CLIENT_ID=your_canvas_client_id
CANVAS_CLIENT_SECRET=your_canvas_client_secret
CANVAS_REDIRECT_URI=https://yourdomain.com/api/auth/canvas/callback
OPENAI_API_KEY=your_openai_api_key
JWT_SECRET=your_secure_jwt_secret
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY="your_firebase_private_key"
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_SERVER_KEY=your_firebase_server_key
```

4. Start services:

```bash
docker-compose up -d
```

5. Check logs:

```bash
docker-compose logs -f backend
```

6. Access API at `http://localhost:3000`

#### Production Setup with Nginx

1. Install Nginx:

```bash
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx
```

2. Create Nginx configuration (`/etc/nginx/sites-available/scope`):

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

3. Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/scope /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

4. Install SSL certificate:

```bash
sudo certbot --nginx -d yourdomain.com
```

### Option 2: Heroku Deployment

1. Install Heroku CLI:

```bash
curl https://cli-assets.heroku.com/install.sh | sh
```

2. Login to Heroku:

```bash
heroku login
```

3. Create new app:

```bash
cd backend
heroku create scope-api
```

4. Add MongoDB add-on:

```bash
heroku addons:create mongolab:sandbox
```

5. Set environment variables:

```bash
heroku config:set CANVAS_CLIENT_ID=your_value
heroku config:set CANVAS_CLIENT_SECRET=your_value
heroku config:set OPENAI_API_KEY=your_value
heroku config:set JWT_SECRET=your_value
# ... set all other variables
```

6. Deploy:

```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

### Option 3: AWS Elastic Beanstalk

1. Install EB CLI:

```bash
pip install awsebcli
```

2. Initialize:

```bash
cd backend
eb init -p node.js scope-api
```

3. Create environment:

```bash
eb create scope-production
```

4. Set environment variables:

```bash
eb setenv CANVAS_CLIENT_ID=your_value CANVAS_CLIENT_SECRET=your_value OPENAI_API_KEY=your_value
```

5. Deploy:

```bash
eb deploy
```

### Option 4: DigitalOcean App Platform

1. Push code to GitHub
2. Create new app on DigitalOcean App Platform
3. Connect GitHub repository
4. Select `backend` as source directory
5. Configure environment variables in the dashboard
6. Deploy

## Mobile App Deployment

### iOS App Store

#### Prerequisites

- Apple Developer Account ($99/year)
- Mac with Xcode installed
- App Store Connect access

#### Steps

1. **Configure App Signing**

   - Open `ios/Runner.xcworkspace` in Xcode
   - Select Runner target
   - Go to Signing & Capabilities
   - Select your development team
   - Configure bundle identifier

2. **Update App Information**

   Edit `ios/Runner/Info.plist`:
   ```xml
   <key>CFBundleDisplayName</key>
   <string>Scope</string>
   <key>CFBundleIdentifier</key>
   <string>com.yourcompany.scope</string>
   ```

3. **Build Archive**

   ```bash
   cd frontend
   flutter build ios --release
   ```

4. **Archive in Xcode**

   - Open `ios/Runner.xcworkspace`
   - Product → Archive
   - Wait for archive to complete

5. **Upload to App Store Connect**

   - Window → Organizer
   - Select archive
   - Click "Distribute App"
   - Follow prompts to upload

6. **Submit for Review**

   - Go to App Store Connect
   - Complete app metadata
   - Add screenshots (use Flutter DevTools or real device)
   - Submit for review

### Google Play Store

#### Prerequisites

- Google Play Developer Account ($25 one-time)
- Android Studio installed

#### Steps

1. **Generate Signing Key**

   ```bash
   keytool -genkey -v -keystore ~/scope-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias scope
   ```

2. **Configure Signing**

   Create `android/key.properties`:
   ```properties
   storePassword=your_store_password
   keyPassword=your_key_password
   keyAlias=scope
   storeFile=/path/to/scope-release-key.jks
   ```

3. **Update `android/app/build.gradle`**

   ```gradle
   def keystoreProperties = new Properties()
   def keystorePropertiesFile = rootProject.file('key.properties')
   if (keystorePropertiesFile.exists()) {
       keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
   }

   android {
       ...
       signingConfigs {
           release {
               keyAlias keystoreProperties['keyAlias']
               keyPassword keystoreProperties['keyPassword']
               storeFile keystoreProperties['storeFile'] ? file(keystoreProperties['storeFile']) : null
               storePassword keystoreProperties['storePassword']
           }
       }
       buildTypes {
           release {
               signingConfig signingConfigs.release
           }
       }
   }
   ```

4. **Build App Bundle**

   ```bash
   cd frontend
   flutter build appbundle --release
   ```

5. **Upload to Play Console**

   - Go to Google Play Console
   - Create new app
   - Complete app information
   - Upload app bundle from `build/app/outputs/bundle/release/`
   - Add screenshots and descriptions
   - Submit for review

## Production Checklist

### Backend

- [ ] All environment variables configured
- [ ] MongoDB connection secured
- [ ] SSL certificate installed
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Logging configured
- [ ] Backup strategy implemented
- [ ] Monitoring set up (e.g., Sentry, New Relic)
- [ ] Canvas OAuth credentials verified
- [ ] OpenAI API key valid and funded
- [ ] Firebase credentials configured

### Mobile Apps

- [ ] API endpoint updated to production URL
- [ ] Firebase configuration files added
- [ ] App signing configured
- [ ] App icons and splash screens set
- [ ] Privacy policy URL added
- [ ] Terms of service URL added
- [ ] Push notifications tested
- [ ] Deep linking configured (if needed)
- [ ] Analytics set up (e.g., Firebase Analytics)
- [ ] Crash reporting enabled
- [ ] App metadata complete (descriptions, screenshots)

### Security

- [ ] All secrets stored securely
- [ ] HTTPS enforced
- [ ] JWT expiration configured
- [ ] Rate limiting active
- [ ] Input validation implemented
- [ ] SQL injection protection (N/A - using MongoDB)
- [ ] XSS protection enabled
- [ ] CSRF protection (if needed)

### Testing

- [ ] API endpoints tested
- [ ] Mobile app tested on iOS devices
- [ ] Mobile app tested on Android devices
- [ ] Canvas OAuth flow tested
- [ ] Push notifications tested
- [ ] Error handling verified
- [ ] Load testing completed
- [ ] Security audit performed

### Documentation

- [ ] API documentation complete
- [ ] Setup instructions clear
- [ ] Troubleshooting guide available
- [ ] Contributing guidelines (if open source)
- [ ] License file present

## Monitoring and Maintenance

### Recommended Tools

- **Error Tracking**: Sentry
- **Performance Monitoring**: New Relic or Datadog
- **Uptime Monitoring**: Pingdom or UptimeRobot
- **Analytics**: Firebase Analytics or Mixpanel
- **Logging**: LogRocket or Papertrail

### Backup Strategy

1. **Database Backups**

   ```bash
   # Automated MongoDB backup
   mongodump --uri="mongodb://user:pass@localhost:27017/scope" --out=/backup/$(date +%Y%m%d)
   ```

2. **Schedule backups with cron**

   ```bash
   0 2 * * * /path/to/backup-script.sh
   ```

### Updates

- Monitor dependencies for security updates
- Test updates in staging environment
- Schedule maintenance windows for major updates
- Keep OpenAI API version up to date
- Monitor Canvas API changes

## Scaling

### Horizontal Scaling

- Use load balancer (e.g., AWS ELB, DigitalOcean Load Balancer)
- Deploy multiple backend instances
- Use MongoDB replica set
- Implement Redis for session storage

### Vertical Scaling

- Upgrade server resources
- Optimize database queries
- Implement caching strategy
- Use CDN for static assets

## Support

For deployment issues:
1. Check logs: `docker-compose logs -f`
2. Verify environment variables
3. Test API endpoints with Postman
4. Review firewall and security group settings
5. Check SSL certificate validity

## License

MIT

