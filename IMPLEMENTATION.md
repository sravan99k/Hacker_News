# Implementation Details & Architecture

## 1. Problem Statement & Objectives

The engineering take-home assignment requires solving core reading and persistence challenges for a Hacker News aggregation dashboard:

1. **Allow users to bookmark stories**: Users must be able to save interesting stories directly from the live feed for reading later.
2. **Allow users to remove bookmarks**: Users must be able to unbookmark any previously saved story with instant feedback.
3. **Dedicated bookmarks page**: A focused route (`/bookmarks`) dedicated to reviewing and searching saved stories with all their original metadata intact.
4. **Bookmarks remain available after refreshing**: Saved items must not be transient; they must persist reliably across page reloads, browser restarts, and subsequent sessions without losing state.
5. **Zero client storage leaks**: No dependency on `localStorage` or `sessionStorage` for data persistence, relying strictly on Firebase Firestore with secure user scoping.

---

## 2. Technical Solution & Data Flow

### A. Pure Firebase Firestore Architecture
- **Collection Pattern**: `users/{userId}/bookmarks/{storyId}`
  - Each bookmark document contains:
    ```typescript
    {
      storyId: number,
      title: string,
      url: string | null,
      by: string,
      score: number,
      time: number,
      descendants: number,
      savedAt: Timestamp
    }
    ```
- **Security & User Isolation**:
  - We use Firebase Anonymous Authentication (`signInAnonymously`).
  - Strict Firestore Security Rules guarantee that each user can only read and write to their own path:
    ```javascript
    match /users/{userId}/bookmarks/{storyId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    ```
  - This prevents cross-user data leakage without requiring complex registration/login forms.

### B. Session Resolution Across Page Refresh
To satisfy the requirement that **bookmarks persist after refreshing**:
- On initial page load or browser refresh, Firebase Auth restores the user's session asynchronously.
- In `ensureAuthenticatedUser()`, we use `onAuthStateChanged` to wait for Firebase to resolve the existing user session rather than prematurely spawning a new anonymous user:
  ```typescript
  const resolvedUser = await new Promise<User | null>((resolve) => {
    const unsubscribe = onAuthStateChanged(auth!, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
  ```
- This ensures the user's **UID remains constant across page refreshes**, and all bookmarks saved under that UID are fetched seamlessly from Firestore.

### C. Optimistic UI Updates & Toast Feedback
- Built with **TanStack Query** (`useMutation` + `onMutate`):
  - When the user clicks the bookmark button, the UI updates **instantaneously** before the network request finishes.
  - A subtle toast notification (*"Saved to bookmarks"* / *"Removed from bookmarks"*) provides immediate user feedback.
  - If the Firestore network call fails, the cache automatically rolls back to the previous state (`onError`).

---

## 3. Main Application Architecture

The application is structured following Clean Architecture principles:

- **Presentation Layer (`src/components`, `src/pages`)**:
  - Pure presentational components (`StoryCard`, `SearchBar`, `EmptyState`, `StorySkeleton`).
  - Smart page controllers (`NewsFeed`, `BookmarksPage`, `NotFoundPage`).
- **State Layer (`src/hooks`)**:
  - `useHackerNews`: Caches 30 stories with a 3-minute stale time.
  - `useBookmarks`: Manages Firestore query caching and optimistic mutations.
  - `ThemeContext`: Pure in-memory dark/light mode context respecting OS media preferences.
- **Service Layer (`src/services`)**:
  - `hackerNewsService.ts`: Direct calls to the official Hacker News API (`/v0/topstories.json`, etc.).
  - `bookmarkService.ts`: Pure Firestore CRUD (`setDoc`, `deleteDoc`, `getDocs`, `getDoc`).

---

## 4. Key Technical Decisions & Assumptions

1. **Editorial List Layout over Heavy Cards**:
   - Following Linear and Raycast design principles, an editorial list layout offers maximum reading density, clearer typography hierarchy, and effortless scanning over bulky cards.
2. **TanStack Query for Remote State**:
   - Manages caching, background refetching, and optimistic updates. Avoids manual `useEffect` spaghetti and unnecessary global state stores.
3. **In-Memory Search for the 30 Stories**:
   - The requirement calls for searching within the fetched 30 stories. Executing this case-insensitively in memory ensures zero latency and zero wasted API requests.
4. **Vite + Tailwind CSS v4**:
   - Instant HMR and modern styling with `@custom-variant dark (&:where(.dark, .dark *));`.
5. **Zero `localStorage` for Data**:
   - 100% adherence to pure database persistence requirements.
