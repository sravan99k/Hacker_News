# Implementation Details & Architecture

## 1. Application Architecture

The application is structured following modern Clean Architecture and separation of concerns:

- **Presentation Layer (`src/components`, `src/pages`)**:
  - Dumb / presentational components (`StoryCard`, `SearchBar`, `EmptyState`, `StorySkeleton`) receive props and remain agnostic of where the data comes from.
  - Container / smart components (`NewsFeed`, `BookmarksPage`) compose layout and hooks.
  - Strict UI isolation ensures reusability and testability.

- **State & Data Flow Layer (`src/hooks`)**:
  - `useHackerNews`: Uses TanStack Query (`useQuery`) to cache feed results by category (`top`, `new`, `best`) for 3 minutes, eliminating redundant network calls.
  - `useBookmarks`: Employs TanStack Query for bookmark fetching alongside optimistic mutations (`useMutation`) with cache rollback on error (`onMutate` -> `onError`).
  - `ThemeContext`: Provides dark/light mode state synced directly with CSS class variants and system preferences without using `localStorage`.

- **Service Layer (`src/services`)**:
  - `hackerNewsService.ts`: Communicates with official Hacker News Firebase REST endpoints.
  - `bookmarkService.ts`: Pure Firestore read/write operations without `localStorage` or `sessionStorage`.

## 2. Hacker News API Integration

- Hacker News official REST API provides endpoint arrays of IDs (e.g., `/topstories.json`, `/newstories.json`, `/beststories.json`).
- `fetchStoryIds(category)` slices the first 30 IDs.
- `fetchTop30Stories(category)` executes parallel requests via `Promise.all` calling `/v0/item/{id}.json` for each ID.
- Automatically discards any null, deleted, or dead entries.
- Missing URLs: For Ask HN or Show HN posts without external links, the component defaults the article target link to the official Hacker News discussion link (`https://news.ycombinator.com/item?id={id}`).

## 3. Firebase Firestore & Authentication Implementation

- **Structure**: `users/{uid}/bookmarks/{storyId}`
- **Security Rules**: Enforced at the user level:
  ```javascript
  match /users/{userId}/bookmarks/{storyId} {
    allow read, write: if request.auth != null && request.auth.uid == userId;
  }
  ```
- **Anonymous Auth**: `ensureAuthenticatedUser()` signs the browser session in anonymously if no active user session exists. This establishes a unique user UID while eliminating sign-up barriers.
- **Persistence**: All bookmark mutations and queries go straight to Firebase Firestore.

## 4. Key Technical Decisions & Assumptions

1. **Editorial List Layout over Heavy Cards**:
   - Following Linear and Raycast design principles, an editorial list layout offers maximum reading density, clearer typography hierarchy, and effortless scanning over bulky cards.
2. **TanStack Query for Remote State**:
   - Manages caching, background refetching, and optimistic updates. Avoids manual `useEffect` spaghetti and unnecessary global state stores.
3. **In-Memory Search for the 30 Stories**:
   - The requirement calls for searching within the fetched 30 stories. Executing this case-insensitively in memory ensures zero latency and zero wasted API requests.
4. **Vite + Tailwind CSS v4**:
   - Provides instantaneous HMR and minimalist styling without unnecessary CSS baggage.
