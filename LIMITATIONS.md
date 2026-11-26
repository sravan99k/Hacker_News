# Limitations & Future Improvements

## 1. Known Limitations

- **Hacker News API Rate & Batching**:
  - The official Hacker News Firebase API does not support bulk item fetching in a single HTTP request. Fetching the top 30 stories requires 1 request for IDs followed by 30 concurrent item requests via `Promise.all`. While TanStack Query caches this effectively, initial feed loads depend on network latency across these parallel requests.
- **Client-Side Story Search**:
  - Story search is intentionally performed in-memory over the currently loaded 30 stories. It does not perform a full-text search against the entire historical Hacker News database (which would require external search engines like Algolia HN Search API).
- **Anonymous Authentication Lifespan**:
  - Anonymous Firebase sessions persist across page refreshes in the same browser, but clearing browser storage or switching browsers generates a new anonymous UID.

## 2. Incomplete Functionality

- All mandatory requirements specified in the take-home prompt are **100% complete**:
  - [x] Fetch top 30 Hacker News stories.
  - [x] Switch between Top, New, and Best feeds.
  - [x] Display title, author, score, relative publication time, and comment count.
  - [x] Open original article and Hacker News discussion links.
  - [x] Search story titles within the fetched feed with clear button and empty states.
  - [x] Add/remove bookmarks with persistence in Firestore.
  - [x] Dedicated bookmarks page.
  - [x] Loading, error, and missing URL states.
  - [x] Responsive layout with dark/light mode toggle.
  - [x] Secure Firestore security rules.

## 3. Improvements Possible with Additional Development Time

1. **Full Comment Tree Visualization**:
   - An expandable drawer or modal to browse and read nested comment trees directly within the app without leaving for `news.ycombinator.com`.
2. **Infinite Scrolling / Pagination**:
   - Paginating through stories beyond the initial 30 (e.g., stories 31–60, 61–90).
3. **Full Algolia Hacker News Search**:
   - Adding an option to toggle between local feed search and global historical HN search using the Algolia HN Search API (`https://hn.algolia.com/api`).
4. **Permanent Account Linking**:
   - Allowing users to link their anonymous session to a Google or GitHub account to sync bookmarks across devices.
