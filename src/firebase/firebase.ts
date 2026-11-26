import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, Auth, User } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if credentials are properly configured from environment
export const isFirebaseConfigured = (): boolean => {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID
  );
};

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

if (isFirebaseConfigured()) {
  try {
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error) {
    console.error('Firebase initialization error:', error);
  }
}

export { app, auth, db };

/**
 * Ensures anonymous authentication for the user to securely interact with Firestore.
 * Waits for existing session to restore on browser refresh, or creates a new one.
 */
export const ensureAuthenticatedUser = async (): Promise<User | null> => {
  if (!auth) return null;

  // 1. If currentUser is already populated
  if (auth.currentUser) return auth.currentUser;

  // 2. Wait for Firebase Auth to finish resolving existing session on page refresh
  const resolvedUser = await new Promise<User | null>((resolve) => {
    const unsubscribe = onAuthStateChanged(
      auth!,
      (user) => {
        unsubscribe();
        resolve(user);
      },
      (error) => {
        console.error('Auth state resolution error:', error);
        unsubscribe();
        resolve(null);
      }
    );

    // Safety timeout in case network blocks
    setTimeout(() => {
      resolve(null);
    }, 2500);
  });

  if (resolvedUser) {
    return resolvedUser;
  }

  // 3. If no existing session was restored, sign in anonymously
  try {
    const userCredential = await signInAnonymously(auth);
    return userCredential.user;
  } catch (error) {
    console.error('Anonymous sign-in error:', error);
    return null;
  }
};
