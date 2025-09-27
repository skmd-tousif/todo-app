import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyClo9a8GuaWD9upim5XNLDzVnzWqH2LYNY",
  authDomain: "todo-app-4a4dc.firebaseapp.com",
  projectId: "todo-app-4a4dc",
  storageBucket: "todo-app-4a4dc.firebasestorage.app",
  messagingSenderId: "751411763077",
  appId: "1:751411763077:web:52c51983ba2d62f9d216ec",
  measurementId: "G-V0FWJQNJZ4"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;