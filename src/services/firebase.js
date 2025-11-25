import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAG9aM5DfplqdRt06513pmzI1gttHTfBmA",
  authDomain: "lifeshare-147a7.firebaseapp.com",
  projectId: "lifeshare-147a7",
  storageBucket: "lifeshare-147a7.firebasestorage.app",
  messagingSenderId: "1052727099634",
  appId: "1:1052727099634:web:1375e1dd189d2724f1906b"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;