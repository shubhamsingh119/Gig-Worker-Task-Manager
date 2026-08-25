# 📱 Gig Worker Task Management App

A modern, responsive React Native task management mobile application designed for gig workers and freelancers to organize their shifts, client deliverables, daily tasks, and deadlines.

Built for the **WhatBytes Internship Assignment** adhering to Material Design principles, clean architecture, Firebase Authentication, and Cloud Firestore persistence.

---

## ✨ Features Overview

### 🔐 1. User Authentication (Firebase Auth)

- **Sign Up & Registration**: Create new accounts with Email & Password.
- **Log In**: Secure login with Firebase Authentication and persistent session state.
- **Form Validation & Error Feedback**: User-friendly alerts and error prompts for invalid emails, weak passwords, and incorrect credentials.
- **Forgot Password**: Password reset email integration.
- **Instant Demo Mode**: Built-in Quick Demo account login for immediate evaluation without typing credentials.
- **User Profile & Logout**: Account management, display name customization, and secure sign-out.

### 📝 2. Task Management (Full CRUD)

- **Create Tasks**: Add new tasks with `Title`, `Description / Notes`, `Due Date`, `Due Time`, `Priority` (`Low`, `Medium`, `High`), `Category` (`Work`, `Personal`, `Gig Shift`, `Delivery`, `Freelance`, `Study`, `Habit`, `Finance`), customizable pill tags, and optional gig earnings tracking.
- **View Task Details**: Rich detail modal with deadline countdown, status indicator, priority tags, and complete notes.
- **Edit Tasks**: Modify any field of existing tasks in real time.
- **Delete Tasks**: Quick swipe/tap delete with confirmation prompts.
- **Mark Complete / Incomplete**: Interactive circular checkmark toggles matching the design reference.

### 🔍 3. Task Filtering & Sorting

- **Date Grouping**: Organizes tasks automatically into **Overdue**, **Today**, **Tomorrow**, **This week**, and **Upcoming** sections.
- **Earliest-to-Latest Sorting**: All visible tasks are sorted globally by due date and time, regardless of completion status.
- **Filter Modal**: Filter tasks by **Status** (_All, Incomplete/Pending, Completed_), **Priority Level** (_All, High, Medium, Low_), and **Category**.
- **Real-Time Search**: Instant keyword search across task titles, descriptions, and tags.

### 🎨 4. Pixel-Polished Material Design UI

- Replicates the reference screens (curved purple gradient header, rounded surfaces, smooth pill badges, floating action button, and custom bottom navigation bar).
- **Calendar Tab**: Interactive horizontal date picker to inspect scheduled tasks day-by-day.
- **Gig Dashboard / Profile Tab**: Productivity metrics (Total Tasks, Completion Rate %, Pending vs Completed counts, and Total Gig Earnings).

### 💾 5. Data Storage

- **Firebase Authentication**: Email/password authentication with persistent auth state.
- **Cloud Firestore**: Source of truth for authenticated tasks, stored under the signed-in user's UID at `users/{userId}/tasks/{taskId}`.
- **Security Rules**: Firestore rules restrict task access to the authenticated owner.
- **AsyncStorage**: Used by Firebase Auth for authentication persistence and lightweight local state where applicable; it is not the primary authenticated task database.

---

## 🏗️ Project Architecture

```
WhatBytes Assignment/
├── App.tsx                     # Root App entry with SafeArea, Theme & Context Providers
├── app.json                    # Expo project configuration
├── package.json                # Project dependencies and npm scripts
├── tsconfig.json               # TypeScript compiler config
└── src/
    ├── config/
    │   └── firebase.ts         # Firebase Auth & Firestore setup with error mapping
    ├── constants/
    │   └── colors.ts           # Color palette, priority hues & typography tokens
    ├── context/
    │   ├── AuthContext.tsx     # Authentication state & Firebase auth lifecycle
    │   └── TaskContext.tsx     # Task CRUD, Firestore sync, filters & stats
    ├── types/
    │   ├── auth.ts             # User and auth state interfaces
    │   └── task.ts             # Task, Category, Priority, and Filter data models
    ├── components/
    │   ├── CustomButton.tsx    # Reusable styled button with loading state
    │   ├── CustomInput.tsx     # Clean input with uppercase floating labels & eye toggle
    │   ├── TaskCard.tsx        # Task card with checkmark, tags & delete action
    │   ├── SearchHeader.tsx    # Curved purple header with search pill & date
    │   ├── FilterModal.tsx     # Modal to filter by priority, status & category
    │   ├── TaskFormModal.tsx   # Modal for creating & editing tasks
    │   ├── TaskDetailModal.tsx # Full detail modal with notes & action buttons
    │   └── EmptyState.tsx      # Clean visual illustration when no tasks match
    ├── screens/
    │   ├── auth/
    │   │   ├── OnboardingScreen.tsx # Screen 1 matching UI reference
    │   │   ├── LoginScreen.tsx      # Screen 3 matching UI reference
    │   │   └── SignupScreen.tsx     # Screen 2 matching UI reference
    │   └── main/
    │       ├── HomeScreen.tsx       # Screens 4 & 5 matching UI reference
    │       ├── CalendarScreen.tsx   # Calendar view for scheduled gig tasks
    │       └── ProfileScreen.tsx    # Gig worker analytics & logout screen
    ├── navigation/
    │   ├── AppNavigator.tsx    # Root navigation switcher (Auth vs Main)
    │   ├── AuthNavigator.tsx   # Auth stack (Onboarding, Login, Signup)
    │   └── TabNavigator.tsx    # Custom bottom tab bar with central floating '+' button
    └── utils/
        ├── dateUtils.ts        # Date formatting, group categorization & sorting
        └── mockData.ts         # Realistic initial gig worker tasks
```

---

## 🚀 How to Run the App

### Prerequisites

- [Node.js](https://nodejs.org/) (v22.13.x or newer, required by Expo SDK 57)
- [Expo Go](https://expo.dev/go) app installed on your physical iOS/Android device (or an emulator/simulator)

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Development Server

```bash
npm start
```

Or run directly for specific platforms:

- **Web Browser**: `npm run web` (Opens in Chrome / Firefox immediately)
- **Android**: `npm run android`
- **iOS**: `npm run ios`

### 3. Testing on Physical Device

1. Open **Expo Go** on your phone.
2. Scan the QR code displayed in your terminal.

---

## 🔑 Firebase Configuration

The app requires a Firebase project for email/password authentication and authenticated task storage.

To configure it:

1. Create a project at [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Create a **Cloud Firestore Database**.
4. Create a `.env` file in the project root using `.env.example` and add your Firebase web app configuration:

```env
EXPO_PUBLIC_FIREBASE_API_KEY="your-api-key"
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
EXPO_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
EXPO_PUBLIC_FIREBASE_APP_ID="your-app-id"
```

5. Deploy the user-isolation rules from `firestore.rules`:

```bash
firebase login
firebase use YOUR_FIREBASE_PROJECT_ID
firebase deploy --only firestore:rules
```

Firebase web configuration values are public client values. Do not add service-account private keys or passwords to `.env`.
