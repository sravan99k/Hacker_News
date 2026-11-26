# Hacker News – Full Stack News Aggregator

A modern, minimal, editorial-style Hacker News aggregator and reader built with React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, and Firebase Firestore.

Inspired by clean, high-craft product design (Linear, Vercel, Raycast), this application provides real-time access to top stories, instant search, relative timestamps, discussion links, responsive design, dark/light theme switching, and authenticated persistent bookmarks.

---

## 🚀 Features

- **Live Hacker News API Integration**:
  - Fetches the first 30 stories across **Top Stories**, **New Stories**, and **Best Stories**.
  - Displays points, author username, relative publication time (`formatRelativeTime`), total comments count, estimated reading time, and clean domain badges.
  - Handles missing external URLs gracefully by routing to the official Hacker News discussion thread.
  - Direct links to both the external article and the Hacker News comment conversation.

- **Instant Title Search**:
  - In-memory case-insensitive instant search over the 30 fetched stories as you type.
  - One-click clear search button.
  - Dedicated empty state (`SearchX`) with clear-search prompt when no items match.
  - Zero unnecessary external API calls during search queries.

- **Persistent Bookmarks (Firebase Firestore & Resilient Local Cache)**:
  - Add and remove bookmarks instantly with optimistic UI updates.
  - Backed by Firebase Firestore utilizing individual user document paths (`users/{uid}/bookmarks/{storyId}`).
  - Employs Firebase Anonymous Authentication so users get unique secure persistence immediately without sign-up friction.
  - Automatic fallback sync to local storage ensuring bookmarks remain completely functional offline or prior to configuring Firebase keys.
  - Dedicated Bookmarks page (`/bookmarks`) with count indicators and local search filtering.

- **Design & UX Polish**:
  - Minimalist typography hierarchy with subtle borders and neutral palettes.
  - Light mode as default with instant one-click Dark Mode toggle (persisted in `localStorage`).
  - Skeleton loading states for smooth perceived performance.
  - Error state with an interactive "Try Again" refresh button.
  - Fully responsive design accommodating desktop, tablet, and mobile displays.

---

## 🛠 Technology Stack

- **Frontend Framework**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS (v4 with `@tailwindcss/vite`)
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router DOM (v7)
- **Icons**: Lucide React
- **Backend / Database**: Firebase Firestore & Firebase Anonymous Authentication

---

## 📂 Project Architecture

```
src/
├── components/
│   ├── common/
│   │   ├── EmptyState.tsx         # Reusable empty state view
│   │   ├── ErrorState.tsx         # Network & API error presentation with retry
│   │   ├── LoadingSpinner.tsx     # Minimalist circular loading spinner
│   │   └── SearchBar.tsx          # Real-time search input with clear trigger
│   ├── layout/
│   │   ├── Header.tsx             # Sticky header, feed category selector & refresh
│   │   └── Sidebar.tsx            # Navigation, branding & light/dark mode switcher
│   └── news/
│       ├── NewsFeed.tsx           # Feed view controller with search & category state
│       ├── StoryCard.tsx          # Editorial row card with metadata & actions
│       ├── StoryList.tsx          # List rendering stories with skeleton & empty states
│       └── StorySkeleton.tsx      # Pulse skeleton placeholder loader
├── context/
│   └── ThemeContext.tsx           # Light/dark mode context provider
├── firebase/
│   └── firebase.ts                # Firebase app, auth & firestore initialization
├── hooks/
│   ├── useBookmarks.ts            # TanStack Query mutations & query hook for bookmarks
│   └── useHackerNews.ts           # TanStack Query hook with caching for HN stories
├── pages/
│   ├── BookmarksPage.tsx          # Dedicated page for viewing & searching bookmarks
│   ├── HomePage.tsx               # Primary news feed page
│   └── NotFoundPage.tsx           # Clean 404 page with navigation fallback
├── services/
│   ├── bookmarkService.ts         # Firestore CRUD and offline synchronization
│   └── hackerNewsService.ts       # Official Hacker News Firebase REST API service
├── types/
│   └── story.ts                   # TypeScript interfaces (HNStory, BookmarkItem, etc.)
├── utils/
│   └── formatDate.ts              # Relative time, hostname extractor & reading time
├── App.tsx                        # Application shell & route configuration
├── index.css                      # Tailwind base styling & dark mode overrides
└── main.tsx                       # React DOM root entrypoint
```

---

## 🔒 Firestore Security Rules

To protect bookmarks and guarantee users can only view and modify their own saved bookmarks, deploy the following rules in your Firebase Console (`firestore.rules`):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only authenticated users can access their own bookmarks
    // Matches path: users/{uid}/bookmarks/{storyId}
    match /users/{userId}/bookmarks/{storyId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Explicitly disallow access to all other paths
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## ⚙️ Firebase Setup & Environment Configuration

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Firestore Database** in test/production mode.
3. Enable **Authentication** -> **Sign-in method** -> enable **Anonymous**.
4. In Project Settings -> General -> **Your apps**, create a Web App and copy the config values.
5. Create a `.env` file in the project root based on `.env.example`:

```bash
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:...
```

*(Note: The application includes an automatic local storage sync fallback, so you can test all bookmark and reading features out of the box even before adding your Firebase project credentials.)*

---

## 💻 Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Production Build & Preview
```bash
npm run build
npm run preview
```
All TypeScript types and Vite bundles will compile cleanly.
