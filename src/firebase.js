import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBAVzDXlwXUrLbLmYyx1KZ6Ld-di03zKI4",
  authDomain: "auraxwear-5eace.firebaseapp.com",
  projectId: "auraxwear-5eace",
  storageBucket: "auraxwear-5eace.appspot.com",
  messagingSenderId: "939955407273",
  appId: "1:939955407273:web:a47f39a1ee8b073d0b5cb8"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;