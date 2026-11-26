import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  getDoc,
  serverTimestamp,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db, ensureAuthenticatedUser } from '../firebase/firebase';
import { BookmarkItem, HNStory } from '../types/story';

export const bookmarkService = {
  /**
   * Save a story directly to Firebase Firestore: users/{uid}/bookmarks/{storyId}
   */
  async addBookmark(story: HNStory): Promise<BookmarkItem> {
    if (!db) {
      throw new Error('Firestore is not initialized. Check your Firebase credentials.');
    }

    const user = await ensureAuthenticatedUser();
    if (!user) {
      throw new Error('Failed to authenticate user for Firestore operations.');
    }

    const bookmarkData: BookmarkItem = {
      id: story.id.toString(),
      storyId: story.id,
      title: story.title,
      url: story.url || null,
      by: story.by,
      score: story.score,
      time: story.time,
      descendants: story.descendants || 0,
      savedAt: Date.now(),
    };

    const docRef = doc(db, 'users', user.uid, 'bookmarks', story.id.toString());
    await setDoc(docRef, {
      ...bookmarkData,
      savedAt: serverTimestamp(),
    });

    return bookmarkData;
  },

  /**
   * Remove a story directly from Firebase Firestore
   */
  async removeBookmark(storyId: number): Promise<void> {
    if (!db) {
      throw new Error('Firestore is not initialized.');
    }

    const user = await ensureAuthenticatedUser();
    if (!user) {
      throw new Error('User not authenticated.');
    }

    const docRef = doc(db, 'users', user.uid, 'bookmarks', storyId.toString());
    await deleteDoc(docRef);
  },

  /**
   * Fetch all saved bookmarks directly from Firebase Firestore
   */
  async getBookmarks(): Promise<BookmarkItem[]> {
    if (!db) {
      return [];
    }

    const user = await ensureAuthenticatedUser();
    if (!user) {
      return [];
    }

    const colRef = collection(db, 'users', user.uid, 'bookmarks');
    const q = query(colRef, orderBy('savedAt', 'desc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      let savedAt = Date.now();
      if (data.savedAt instanceof Timestamp) {
        savedAt = data.savedAt.toMillis();
      } else if (typeof data.savedAt === 'number') {
        savedAt = data.savedAt;
      }

      return {
        id: docSnap.id,
        storyId: data.storyId || Number(docSnap.id),
        title: data.title || '',
        url: data.url || null,
        by: data.by || 'unknown',
        score: data.score || 0,
        time: data.time || 0,
        descendants: data.descendants || 0,
        savedAt,
      };
    });
  },

  /**
   * Check if a specific story is bookmarked in Firestore
   */
  async isBookmarked(storyId: number): Promise<boolean> {
    if (!db) return false;

    const user = await ensureAuthenticatedUser();
    if (!user) return false;

    const docRef = doc(db, 'users', user.uid, 'bookmarks', storyId.toString());
    const docSnap = await getDoc(docRef);
    return docSnap.exists();
  },
};
