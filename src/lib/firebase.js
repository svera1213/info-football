import { initializeApp } from 'firebase/app'
import {
  initializeFirestore,
  persistentLocalCache,
  memoryLocalCache,
  connectFirestoreEmulator,
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)

// Use memoryLocalCache with the emulator — persistentLocalCache is incompatible with connectFirestoreEmulator
const useEmulator = import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS !== 'true'

export const db = initializeFirestore(app, {
  localCache: useEmulator ? memoryLocalCache() : persistentLocalCache(),
})

if (useEmulator) {
  connectFirestoreEmulator(db, 'localhost', 8080)
}
