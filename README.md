# ScanMatch AI - Mobile App

A native mobile app for iOS and Android that helps job seekers optimize their resumes against applicant tracking systems (ATS).

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **Mobile**: Capacitor (wraps React app as native iOS/Android)
- **Styling**: Tailwind CSS

## Project Structure

```
├── src/                    # React source code
│   ├── components/         # Reusable components
│   ├── pages/              # Screen components
│   │   ├── Dashboard.tsx   # Kanban board for job tracking
│   │   ├── Workspace.tsx   # Resume scanner
│   │   └── Report.tsx      # ATS match score analysis
│   └── lib/                # Utilities and Supabase client
├── ios/                    # iOS native project (Xcode)
├── android/                # Android native project (Android Studio)
└── dist/                   # Production web build
```

## Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## Mobile Deployment

### iOS

1. Open the iOS project in Xcode:
   ```bash
   npm run cap:open:ios
   ```

2. In Xcode:
   - Select your development team
   - Configure signing & capabilities
   - Set app icons and launch screen
   - Build and run on simulator or device
   - Archive for App Store submission

### Android

1. Open the Android project in Android Studio:
   ```bash
   npm run cap:open:android
   ```

2. In Android Studio:
   - Configure app icons in `res/mipmap-*`
   - Update `android/app/build.gradle` for versioning
   - Build APK/AAB for distribution
   - Submit to Google Play Store

## Available Scripts

```bash
npm run dev           # Start development server
npm run build         # Build for production
npm run cap:sync      # Build & sync to all platforms
npm run cap:ios       # Build & sync to iOS
npm run cap:android   # Build & sync to Android
npm run cap:open:ios  # Open Xcode project
npm run cap:open:android # Open Android Studio project
```

## Features

- **Dashboard**: Kanban board tracking job applications (To Apply, Applied, Interview)
- **Scanner**: Paste job descriptions and resumes for ATS analysis
- **Report**: Circular progress wheel with match score, keyword analysis
- **AI Suggestions**: Generate bullet point suggestions for missing keywords
- **Cover Letter Generator**: AI-powered cover letter creation

## Environment Variables

The app uses Supabase backend. Environment variables are pre-configured:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Requirements for Native Builds

- **iOS**: macOS with Xcode 14+, Apple Developer account
- **Android**: Android Studio with Android SDK, Google Play Developer account
